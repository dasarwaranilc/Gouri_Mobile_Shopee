const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const os = require('node:os');
const crypto = require('node:crypto');
const http = require('node:http');
const { DatabaseSync } = require('node:sqlite');

const ROOT = __dirname;
const DATA_DIRECTORY = path.resolve(process.env.GMS_DATA_DIR || path.join(ROOT, 'Data'));
const DATABASE_PATH = path.join(DATA_DIRECTORY, 'Gouri-Mobile-Shop.sqlite');
const CATALOGUE_PATH = path.join(ROOT, 'Inventory', 'All_Mobile_List.xlsx');
const HOST = process.env.GMS_HOST || '0.0.0.0';
const PORT = Number(process.env.GMS_PORT || 4173);
const MAX_BODY_BYTES = 8 * 1024 * 1024;
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const sessions = new Map();
const loginFailures = new Map();

function promptSecret(label) {
  return new Promise((resolve, reject) => {
    const input = process.stdin;
    if (!input.isTTY || typeof input.setRawMode !== 'function') {
      reject(new Error('Set GMS_DB_PASSWORD to a password of at least 6 characters before starting the server.'));
      return;
    }

    let value = '';
    process.stdout.write(label);
    input.setRawMode(true);
    input.resume();
    const finish = (error) => {
      input.removeListener('data', onData);
      input.setRawMode(false);
      input.pause();
      process.stdout.write('\n');
      if (error) reject(error);
      else resolve(value);
    };
    const onData = buffer => {
      for (const character of buffer.toString()) {
        if (character === '\u0003') return finish(new Error('Server startup cancelled.'));
        if (character === '\r' || character === '\n') return finish();
        if (character === '\u007f' || character === '\b') {
          value = value.slice(0, -1);
          continue;
        }
        if (character >= ' ') {
          value += character;
          process.stdout.write('*');
        }
      }
    };
    input.on('data', onData);
  });
}

async function getServerPassword() {
  if (process.env.GMS_DB_PASSWORD) {
    if (process.env.GMS_DB_PASSWORD.length < 6) throw new Error('GMS_DB_PASSWORD must be at least 6 characters.');
    return process.env.GMS_DB_PASSWORD;
  }
  const first = await promptSecret('Set the shared shop password (6+ characters): ');
  const confirm = await promptSecret('Confirm the shared shop password: ');
  if (first.length < 6) throw new Error('The shared shop password must be at least 6 characters.');
  if (first !== confirm) throw new Error('The shared shop passwords did not match.');
  return first;
}

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc & 1) ? (0xedb88320 ^ (crc >>> 1)) : (crc >>> 1);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function readZip(filePath) {
  const bytes = fs.readFileSync(filePath);
  let endOffset = -1;
  for (let index = bytes.length - 22; index >= Math.max(0, bytes.length - 65558); index--) {
    if (bytes.readUInt32LE(index) === 0x06054b50) {
      endOffset = index;
      break;
    }
  }
  if (endOffset < 0) throw new Error('The Excel catalogue is not a readable XLSX workbook.');

  const entryCount = bytes.readUInt16LE(endOffset + 10);
  let offset = bytes.readUInt32LE(endOffset + 16);
  const entries = new Map();
  for (let index = 0; index < entryCount; index++) {
    if (bytes.readUInt32LE(offset) !== 0x02014b50) throw new Error('The Excel catalogue ZIP directory is invalid.');
    const method = bytes.readUInt16LE(offset + 10);
    const compressedSize = bytes.readUInt32LE(offset + 20);
    const nameLength = bytes.readUInt16LE(offset + 28);
    const extraLength = bytes.readUInt16LE(offset + 30);
    const commentLength = bytes.readUInt16LE(offset + 32);
    const localOffset = bytes.readUInt32LE(offset + 42);
    const name = bytes.toString('utf8', offset + 46, offset + 46 + nameLength);
    if (bytes.readUInt32LE(localOffset) !== 0x04034b50) throw new Error(`Invalid Excel catalogue entry: ${name}`);
    const dataStart = localOffset + 30 + bytes.readUInt16LE(localOffset + 26) + bytes.readUInt16LE(localOffset + 28);
    const compressed = bytes.subarray(dataStart, dataStart + compressedSize);
    const content = method === 0 ? compressed : method === 8 ? zlib.inflateRawSync(compressed) : null;
    if (!content) throw new Error(`Unsupported compression in Excel catalogue entry: ${name}`);
    entries.set(name, content.toString('utf8'));
    offset += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

function decodeXml(value) {
  return value.replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#([0-9]+);/g, (_, decimal) => String.fromCodePoint(Number(decimal)))
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'").replace(/&amp;/g, '&');
}

function xmlText(fragment) {
  return [...fragment.matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map(match => decodeXml(match[1])).join('');
}

function xmlAttribute(tag, name) {
  const match = tag.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`));
  return match ? decodeXml(match[1]) : '';
}

function columnIndex(reference) {
  const label = reference.match(/^[A-Z]+/i)?.[0]?.toUpperCase();
  if (!label) throw new Error('The Excel catalogue contains a cell without a column reference.');
  let index = 0;
  for (const character of label) index = index * 26 + character.charCodeAt(0) - 64;
  return index - 1;
}

function readSheetRows(entries, sheetName) {
  const workbook = entries.get('xl/workbook.xml');
  const relations = entries.get('xl/_rels/workbook.xml.rels');
  if (!workbook || !relations) throw new Error('The Excel catalogue is missing its workbook index.');
  const targets = new Map();
  for (const match of relations.matchAll(/<Relationship\b[^>]*>/g)) {
    targets.set(xmlAttribute(match[0], 'Id'), xmlAttribute(match[0], 'Target'));
  }
  const sheetTag = [...workbook.matchAll(/<sheet\b[^>]*>/g)].map(match => match[0])
    .find(tag => xmlAttribute(tag, 'name') === sheetName);
  if (!sheetTag) throw new Error(`The Excel catalogue does not contain a "${sheetName}" sheet.`);
  const relationId = xmlAttribute(sheetTag, 'r:id');
  const target = targets.get(relationId);
  if (!target) throw new Error(`The Excel catalogue link for "${sheetName}" is invalid.`);
  const sheetPath = path.posix.normalize(target.startsWith('/') ? target.slice(1) : path.posix.join('xl', target));
  const xml = entries.get(sheetPath);
  if (!xml) throw new Error(`The Excel catalogue sheet "${sheetName}" could not be read.`);

  const sharedStrings = [];
  const sharedXml = entries.get('xl/sharedStrings.xml');
  if (sharedXml) {
    for (const match of sharedXml.matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g)) sharedStrings.push(xmlText(match[1]));
  }
  return [...xml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)].map(rowMatch => {
    const row = [];
    for (const cellMatch of rowMatch[1].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const attributes = cellMatch[1];
      const reference = xmlAttribute(attributes, 'r');
      const type = xmlAttribute(attributes, 't');
      const body = cellMatch[2] || '';
      let value = '';
      if (type === 'inlineStr') value = xmlText(body);
      else if (type === 's') value = sharedStrings[Number(body.match(/<v>([\s\S]*?)<\/v>/)?.[1]) || 0] || '';
      else value = decodeXml(body.match(/<v>([\s\S]*?)<\/v>/)?.[1] || '');
      row[columnIndex(reference)] = value;
    }
    return row;
  });
}

function normalizeCatalogue(rows) {
  if (!rows.length) throw new Error('The Mobiles sheet is missing its header row.');
  const normalize = value => String(value || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  const headers = rows[0].map(normalize);
  const columns = { brand: headers.indexOf('brand'), model: headers.indexOf('model'), ram: headers.indexOf('ram'), rom: headers.indexOf('rom'), network: headers.indexOf('network') };
  const missing = ['brand', 'model', 'ram', 'rom'].filter(key => columns[key] < 0);
  if (missing.length) throw new Error(`The Mobiles sheet needs these columns: ${missing.join(', ')}.`);
  const unique = new Map();
  for (const [index, row] of rows.slice(1).entries()) {
    const get = key => columns[key] < 0 ? '' : String(row[columns[key]] || '').trim();
    const entry = { brand: get('brand'), model: get('model'), ram: get('ram'), rom: get('rom'), network: get('network') };
    if (!entry.brand && !entry.model && !entry.ram && !entry.rom) continue;
    if (!entry.brand || !entry.model) throw new Error(`Complete Brand and Model on catalogue row ${index + 2}.`);
    if (Boolean(entry.ram) !== Boolean(entry.rom)) throw new Error(`Complete both RAM and ROM, or leave both blank, on catalogue row ${index + 2}.`);
    if (/^\d+(?:\.\d+)?$/.test(entry.ram)) entry.ram += 'GB';
    if (/^\d+(?:\.\d+)?$/.test(entry.rom)) entry.rom += 'GB';
    const key = [entry.brand, entry.model, entry.ram, entry.rom].map(value => value.toLowerCase()).join('|');
    if (!unique.has(key)) unique.set(key, entry);
  }
  return [...unique.values()];
}

function escapeXml(value) {
  return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&apos;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
}

function excelColumn(index) {
  let label = '';
  while (index > 0) {
    const remainder = (index - 1) % 26;
    label = String.fromCharCode(65 + remainder) + label;
    index = Math.floor((index - 1) / 26);
  }
  return label;
}

function worksheetXml(rows) {
  const body = rows.map((row, rowIndex) => `<row r="${rowIndex + 1}">${row.map((value, column) => {
    const reference = excelColumn(column + 1) + (rowIndex + 1);
    if (typeof value === 'number' && Number.isFinite(value)) return `<c r="${reference}"><v>${value}</v></c>`;
    return `<c r="${reference}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(value)}</t></is></c>`;
  }).join('')}</row>`).join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${body}</sheetData></worksheet>`;
}

function zipStored(files) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;
  const u16 = (buffer, position, value) => buffer.writeUInt16LE(value, position);
  const u32 = (buffer, position, value) => buffer.writeUInt32LE(value >>> 0, position);
  for (const file of files) {
    const name = Buffer.from(file.name, 'utf8');
    const body = Buffer.from(file.content, 'utf8');
    const checksum = crc32(body);
    const local = Buffer.alloc(30 + name.length);
    u32(local, 0, 0x04034b50); u16(local, 4, 20); u16(local, 6, 0); u16(local, 8, 0);
    u16(local, 10, 0); u16(local, 12, 0); u32(local, 14, checksum);
    u32(local, 18, body.length); u32(local, 22, body.length); u16(local, 26, name.length); u16(local, 28, 0);
    name.copy(local, 30); localParts.push(local, body);
    const central = Buffer.alloc(46 + name.length);
    u32(central, 0, 0x02014b50); u16(central, 4, 20); u16(central, 6, 20); u16(central, 8, 0);
    u16(central, 10, 0); u16(central, 12, 0); u16(central, 14, 0); u32(central, 16, checksum);
    u32(central, 20, body.length); u32(central, 24, body.length); u16(central, 28, name.length);
    u16(central, 30, 0); u16(central, 32, 0); u16(central, 34, 0); u16(central, 36, 0);
    u32(central, 38, 0); u32(central, 42, offset); name.copy(central, 46); centralParts.push(central);
    offset += local.length + body.length;
  }
  const centralSize = centralParts.reduce((total, part) => total + part.length, 0);
  const end = Buffer.alloc(22);
  u32(end, 0, 0x06054b50); u16(end, 4, 0); u16(end, 6, 0); u16(end, 8, files.length);
  u16(end, 10, files.length); u32(end, 12, centralSize); u32(end, 16, offset); u16(end, 20, 0);
  return Buffer.concat([...localParts, ...centralParts, end]);
}

function catalogueWorkbook(entries) {
  const sheets = [{ name: 'Mobiles', rows: [['Brand', 'Model', 'RAM', 'ROM', 'Network'], ...entries.map(item => [item.brand, item.model, item.ram, item.rom, item.network || ''])] }];
  const xmlFiles = [
    { name: '[Content_Types].xml', content: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>' },
    { name: '_rels/.rels', content: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
    { name: 'xl/workbook.xml', content: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Mobiles" sheetId="1" r:id="rId1"/></sheets></workbook>' },
    { name: 'xl/_rels/workbook.xml.rels', content: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>' },
    { name: 'xl/worksheets/sheet1.xml', content: worksheetXml(sheets[0].rows) }
  ];
  return zipStored(xmlFiles);
}

function readCatalogue() {
  if (!fs.existsSync(CATALOGUE_PATH)) {
    fs.mkdirSync(path.dirname(CATALOGUE_PATH), { recursive: true });
    fs.writeFileSync(CATALOGUE_PATH, catalogueWorkbook([]), { flag: 'wx' });
  }
  return normalizeCatalogue(readSheetRows(readZip(CATALOGUE_PATH), 'Mobiles'));
}

function writeCatalogue(entries) {
  const normalized = normalizeCatalogue([['Brand', 'Model', 'RAM', 'ROM', 'Network'], ...entries.map(item => [item.brand, item.model, item.ram, item.rom, item.network || ''])]);
  const temporaryPath = `${CATALOGUE_PATH}.${process.pid}.tmp`;
  fs.writeFileSync(temporaryPath, catalogueWorkbook(normalized), { flag: 'wx' });
  try {
    fs.renameSync(temporaryPath, CATALOGUE_PATH);
  } catch (error) {
    try { fs.unlinkSync(temporaryPath); } catch {}
    throw error;
  }
  return normalized;
}

function validDatabaseState(value) {
  return value && Array.isArray(value.stock) && Array.isArray(value.accessories)
    && Array.isArray(value.bills) && Array.isArray(value.cash) && Array.isArray(value.catalogue);
}

function sendJson(response, status, value, headers = {}) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  response.end(JSON.stringify(value));
}

function readJsonBody(request) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    request.on('data', chunk => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('Request body is too large.'), { status: 413 }));
        request.destroy();
        return;
      }
      chunks.push(chunk);
    });
    request.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
      catch { reject(Object.assign(new Error('Request body must be valid JSON.'), { status: 400 })); }
    });
    request.on('error', reject);
  });
}

function cookieValue(request, name) {
  const cookies = String(request.headers.cookie || '').split(';');
  const entry = cookies.map(value => value.trim()).find(value => value.startsWith(`${name}=`));
  return entry ? entry.slice(name.length + 1) : '';
}

function isAuthenticated(request) {
  const token = cookieValue(request, 'gms_session');
  const session = sessions.get(token);
  if (!session) return false;
  if (session.expiresAt <= Date.now()) {
    sessions.delete(token);
    return false;
  }
  session.expiresAt = Date.now() + SESSION_TTL_MS;
  return true;
}

function checkSameOrigin(request) {
  const origin = request.headers.origin;
  if (!origin) return;
  const originHost = new URL(origin).host;
  if (originHost !== request.headers.host) throw Object.assign(new Error('Cross-origin request rejected.'), { status: 403 });
}

function writeAppState(state, expectedRevision) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const current = db.prepare('SELECT revision FROM app_state WHERE id = 1').get();
    if (!current || Number(current.revision) !== expectedRevision) {
      db.exec('ROLLBACK');
      return { conflict: true, revision: current ? Number(current.revision) : 0 };
    }
    const nextRevision = expectedRevision + 1;
    db.prepare('UPDATE app_state SET data_json = ?, revision = ? WHERE id = 1').run(JSON.stringify(state), nextRevision);
    db.exec('COMMIT');
    return { conflict: false, revision: nextRevision };
  } catch (error) {
    try { db.exec('ROLLBACK'); } catch {}
    throw error;
  }
}

function contentType(filePath) {
  const extension = path.extname(filePath).toLowerCase();
  return ({ '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.ico': 'image/x-icon' })[extension] || 'application/octet-stream';
}

function serveStatic(request, response, pathname) {
  if (pathname === '/') {
    response.writeHead(302, { Location: '/App/index.html', 'Cache-Control': 'no-store' });
    response.end();
    return;
  }
  let decoded;
  try { decoded = decodeURIComponent(pathname); }
  catch { sendJson(response, 400, { error: 'Invalid URL path.' }); return; }
  if (!(decoded.startsWith('/App/') || decoded === '/index.html')) {
    sendJson(response, 404, { error: 'Page not found.' });
    return;
  }
  const filePath = path.resolve(ROOT, `.${decoded}`);
  if (!filePath.startsWith(`${ROOT}${path.sep}`) || !fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    sendJson(response, 404, { error: 'Page not found.' });
    return;
  }
  response.writeHead(200, { 'Content-Type': contentType(filePath), 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  fs.createReadStream(filePath).pipe(response);
}

async function route(request, response, passwordDigest) {
  const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
  const pathname = url.pathname;
  if (pathname === '/api/health' && request.method === 'GET') {
    sendJson(response, 200, { ok: true, storage: 'sqlite' });
    return;
  }
  if (pathname === '/api/login' && request.method === 'POST') {
    checkSameOrigin(request);
    const client = request.socket.remoteAddress || 'unknown';
    const failure = loginFailures.get(client);
    if (failure && failure.until > Date.now()) {
      sendJson(response, 429, { error: 'Too many login attempts. Try again in one minute.' });
      return;
    }
    const body = await readJsonBody(request);
    const candidate = crypto.createHash('sha256').update(String(body.password || '')).digest();
    if (!crypto.timingSafeEqual(candidate, passwordDigest)) {
      const attempts = failure && failure.until <= Date.now() ? 1 : (failure?.attempts || 0) + 1;
      loginFailures.set(client, { attempts, until: attempts >= 5 ? Date.now() + 60_000 : 0 });
      sendJson(response, 401, { error: 'Incorrect shared shop password.' });
      return;
    }
    loginFailures.delete(client);
    const token = crypto.randomBytes(32).toString('base64url');
    sessions.set(token, { expiresAt: Date.now() + SESSION_TTL_MS });
    sendJson(response, 200, { authenticated: true }, { 'Set-Cookie': `gms_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_TTL_MS / 1000}` });
    return;
  }
  if (pathname.startsWith('/api/')) {
    if (!isAuthenticated(request)) {
      sendJson(response, 401, { error: 'Login required.' });
      return;
    }
    if (request.method === 'POST' || request.method === 'PUT' || request.method === 'DELETE') checkSameOrigin(request);

    if (pathname === '/api/session' && request.method === 'GET') {
      sendJson(response, 200, { authenticated: true });
      return;
    }
    if (pathname === '/api/logout' && request.method === 'POST') {
      const token = cookieValue(request, 'gms_session');
      sessions.delete(token);
      sendJson(response, 200, { authenticated: false }, { 'Set-Cookie': 'gms_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0' });
      return;
    }
    if (pathname === '/api/data' && request.method === 'GET') {
      const row = db.prepare('SELECT data_json, revision FROM app_state WHERE id = 1').get();
      sendJson(response, 200, { data: JSON.parse(row.data_json), revision: Number(row.revision) });
      return;
    }
    if (pathname === '/api/data' && request.method === 'PUT') {
      const body = await readJsonBody(request);
      if (!validDatabaseState(body.data) || !Number.isInteger(body.revision) || body.revision < 1) {
        sendJson(response, 400, { error: 'Database data or revision is invalid.' });
        return;
      }
      const result = writeAppState(body.data, body.revision);
      if (result.conflict) {
        sendJson(response, 409, { error: 'The database changed on another device. Refresh before saving again.', revision: result.revision });
        return;
      }
      sendJson(response, 200, { revision: result.revision });
      return;
    }
    if (pathname === '/api/catalogue' && request.method === 'GET') {
      sendJson(response, 200, { entries: readCatalogue() });
      return;
    }
    if (pathname === '/api/catalogue' && request.method === 'PUT') {
      const body = await readJsonBody(request);
      if (!Array.isArray(body.entries)) {
        sendJson(response, 400, { error: 'Catalogue entries must be an array.' });
        return;
      }
      const entries = writeCatalogue(body.entries);
      sendJson(response, 200, { entries });
      return;
    }
    sendJson(response, 404, { error: 'API endpoint not found.' });
    return;
  }
  serveStatic(request, response, pathname);
}

let db;
async function main() {
  const password = await getServerPassword();
  const passwordDigest = crypto.createHash('sha256').update(password).digest();
  fs.mkdirSync(DATA_DIRECTORY, { recursive: true });
  db = new DatabaseSync(DATABASE_PATH);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA busy_timeout = 5000;');
  db.exec('CREATE TABLE IF NOT EXISTS app_state (id INTEGER PRIMARY KEY CHECK (id = 1), data_json TEXT NOT NULL, revision INTEGER NOT NULL)');
  if (!db.prepare('SELECT id FROM app_state WHERE id = 1').get()) {
    const initialData = { stock: [], accessories: [], bills: [], cash: [], catalogue: readCatalogue(), openingBalance: 0 };
    db.prepare('INSERT INTO app_state (id, data_json, revision) VALUES (1, ?, 1)').run(JSON.stringify(initialData));
  }
  const server = http.createServer((request, response) => {
    route(request, response, passwordDigest).catch(error => {
      if (response.headersSent || response.destroyed) return;
      const status = Number(error.status) || 500;
      if (status >= 500) console.error(error);
      sendJson(response, status, { error: status >= 500 ? 'The server could not complete the request.' : error.message });
    });
  });
  server.listen(PORT, HOST, () => {
    console.log(`Gouri Mobile Shopee SQLite server is running on port ${PORT}.`);
    console.log(`Database: ${DATABASE_PATH}`);
    console.log(`Open on this PC: http://localhost:${PORT}/`);
    for (const addresses of Object.values(os.networkInterfaces())) {
      for (const address of addresses || []) {
        if (address.family === 'IPv4' && !address.internal) console.log(`Open on this network: http://${address.address}:${PORT}/`);
      }
    }
    console.log('Use the shared password you entered when starting the server.');
    console.log('Keep this server running while other shop PCs are connected.');
  });
  process.on('SIGINT', () => { server.close(() => { db.close(); process.exit(0); }); });
  process.on('SIGTERM', () => { server.close(() => { db.close(); process.exit(0); }); });
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});

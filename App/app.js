const API_BASE_URL='https://gouri-mobile-shopee.onrender.com';
const API_TOKEN_STORAGE_KEY='gouri-mobile-shop-api-token';
const pageDefinitions = [
  {id:'dashboard',file:'index.html',label:'Dashboard',mobile:'Home',icon:'⌂'},
  {id:'billing',file:'billing.html',label:'Billing',mobile:'Billing',icon:'▤'},
  {id:'inventory',file:'stock.html',label:'Mobile stock',mobile:'Stock',icon:'▦'},
  {id:'accessories',file:'accessories.html',label:'Accessories',mobile:'Accessories',icon:'◇'},
  {id:'cashbook',file:'cash.html',label:'Daily cash',mobile:'Cash',icon:'₹'},
  {id:'reports',file:'reports.html',label:'Reports',mobile:'Reports',icon:'▥'}
];
const currentPage = document.body.dataset.page || 'dashboard';
const currentPageDefinition = pageDefinitions.find(page=>page.id===currentPage);
const pageSection = document.getElementById(`page-${currentPage}`);
if(!currentPageDefinition||!pageSection) throw new Error(`The ${currentPage} page is missing its matching page section.`);
pageSection.classList.add('active');
const SHOP_NAME='Gouri Mobile Shopee';
const SHOP_ADDRESS='Mukramabad, TQ. Mukhed, Dist. Nanded';
const SHOP_PROPRIETOR='Nikheel Ravindra Koyalkonde';
const SHOP_PHONE='9527393222';
const SHOP_NAME_MR='गौरी मोबाईल शॉपी';
const SHOP_ADDRESS_MR='मुक्रमाबाद, ता. मुखेड, जि. नांदेड';
const SHOP_PROPRIETOR_MR='निखील रवींद्र कोयलकोंडे';
const LANGUAGE_STORAGE_KEY='gouri-mobile-shop-language';
const translations={
  [SHOP_NAME]:SHOP_NAME_MR,
  'Select page language':'पृष्ठाची भाषा निवडा',
  'Dashboard':'डॅशबोर्ड','Home':'मुख्यपृष्ठ','Billing':'बिलिंग','Mobile stock':'मोबाईल साठा','Stock':'साठा','Accessories':'अॅक्सेसरीज','Daily cash':'दैनंदिन रोख','Cash':'रोख','Reports':'अहवाल',
  'Store management':'दुकान व्यवस्थापन','WORKSPACE':'कार्यस्थान','INSIGHTS':'आढावा','PostgreSQL database':'PostgreSQL डेटाबेस',
  'PostgreSQL database not connected':'PostgreSQL डेटाबेस जोडलेला नाही','Refresh database':'डेटाबेस रीफ्रेश करा','Connecting to PostgreSQL database...':'PostgreSQL डेटाबेसशी जोडत आहे...','PostgreSQL database ready':'PostgreSQL डेटाबेस तयार आहे','PostgreSQL login required':'PostgreSQL लॉगिन आवश्यक आहे','PostgreSQL database save failed':'PostgreSQL डेटाबेस जतन करण्यात अयशस्वी','Saving PostgreSQL database...':'PostgreSQL डेटाबेस जतन होत आहे...',
  'Log in to the PostgreSQL database before making changes.':'बदल करण्यापूर्वी PostgreSQL डेटाबेसमध्ये लॉग इन करा.','The database changed on another device. Refresh before saving again.':'दुसऱ्या डिव्हाइसवर डेटाबेस बदलला. पुन्हा जतन करण्यापूर्वी रीफ्रेश करा.','Could not connect to the PostgreSQL database:':'PostgreSQL डेटाबेसशी जोडता आले नाही:',
  'Track every phone by model and IMEI. Model choices are stored in the PostgreSQL catalogue.':'प्रत्येक मोबाईलचे मॉडेल आणि IMEI नुसार व्यवस्थापन करा. मॉडेल पर्याय PostgreSQL कॅटलॉगमध्ये जतन केले जातात.',
  '↻ Reload model list':'↻ मॉडेल यादी पुन्हा लोड करा',
  'This model will be added to the PostgreSQL mobile catalogue.':'हे मॉडेल PostgreSQL मोबाईल कॅटलॉगमध्ये जोडले जाईल.',
  'Mobile catalogue not loaded':'मोबाईल कॅटलॉग लोड केलेला नाही','Mobile catalogue ready':'मोबाईल कॅटलॉग तयार आहे',
  'Model added to database catalogue.':'मॉडेल डेटाबेस कॅटलॉगमध्ये जोडले.',
  'Good day, Shop Admin 👋':'नमस्कार, Shop Admin 👋','Here’s what’s happening at your shop today.':'आज तुमच्या दुकानातील घडामोडी.',
  '＋ Create bill':'＋ बिल तयार करा','Today’s sales':'आजची विक्री','Phones in stock':'साठ्यातील मोबाईल','Cash in hand':'हातातील रोख',
  'Opening balance + today’s entries':'प्रारंभिक शिल्लक + आजच्या नोंदी','Stock value':'साठ्याचे मूल्य','At purchase cost':'खरेदी किमतीनुसार',
  'Recent bills':'अलीकडील बिले',  'Quick actions':'जलद कृती','New bill':'नवीन बिल','Bill a customer':'ग्राहकाचे बिल करा',
  'Add phone':'मोबाईल जोडा','Update stock':'साठा अद्ययावत करा','Cash entry':'रोख नोंद','Record in/out':'जमा/खर्च नोंदवा','Stock report':'साठा अहवाल','View inventory':'साठा पहा',
  'Today’s cash summary':'आजचा रोख सारांश','Cashbook →':'रोख वही →','Opening balance':'प्रारंभिक शिल्लक','Cash received today':'आज प्राप्त रोख','Cash paid today':'आज दिलेला रोख',
  'Track every phone by model and IMEI. Fetch Oppo, Vivo, Infinix, Motorola, Nokia, Realme and Redmi choices from the mobile catalogue.':'प्रत्येक मोबाईलचे मॉडेल आणि IMEI नुसार व्यवस्थापन करा. Oppo, Vivo, Infinix, Motorola, Nokia, Realme आणि Redmi मॉडेलची माहिती कॅटलॉगमधून आणा.',
  '＋ Add model':'＋ मॉडेल जोडा','＋ Add mobile':'＋ मोबाईल जोडा','Inventory':'साठा',
  'Search model, brand or IMEI…':'मॉडेल, ब्रँड किंवा IMEI शोधा…','⇧ Import CSV':'⇧ CSV आयात करा','⇩ Download Excel':'⇩ Excel डाउनलोड करा','Mobile':'मोबाईल','RAM / ROM':'RAM / ROM',
  'IMEI / Serial':'IMEI / अनुक्रमांक','Added':'जोडले','Cost':'खर्च','Selling price':'विक्री किंमत','Remove':'काढून टाका','No mobile stock found.':'साठ्यात मोबाईल आढळले नाहीत.',
  'Billing':'बिलिंग','Create customer bills and share a copy by WhatsApp, email or print.':'ग्राहकाचे बिल तयार करा आणि WhatsApp, ईमेल किंवा प्रिंटद्वारे प्रत पाठवा.',
  'All bills':'सर्व बिले','Search bill or customer…':'बिल किंवा ग्राहक शोधा…','Bill no.':'बिल क्र.','Customer':'ग्राहक','Date':'दिनांक','Amount':'रक्कम',
  'Items':'वस्तू','Payment':'पेमेंट','Total':'एकूण','Bill copy':'बिलाची प्रत','View':'पहा','View / share':'पहा / शेअर करा',
  'No bills yet. Create your first bill to get started.':'अजून बिले नाहीत. सुरुवात करण्यासाठी पहिले बिल तयार करा.',
  'No bills found. Use “Create bill” to bill a customer.':'बिले आढळली नाहीत. ग्राहकाचे बिल करण्यासाठी “बिल तयार करा” निवडा.',
  'Daily cash':'दैनंदिन रोख','Record cash received and paid out to keep your daily balance up to date.':'दैनंदिन शिल्लक अद्ययावत ठेवण्यासाठी जमा आणि खर्चाची नोंद करा.',
  '＋ Add cash entry':'＋ रोख नोंद जोडा','Starting cash for today':'आजची सुरुवातीची रोख शिल्लक','Cash entries + cash bills':'रोख नोंदी + रोख बिले',
  'Expenses and supplier payments':'खर्च आणि पुरवठादारांची देयके','Cash entries':'रोख नोंदी','Set opening balance':'प्रारंभिक शिल्लक ठरवा',
  'Cash in':'रोख जमा','Cash out':'रोख खर्च','Particulars':'तपशील','Type':'प्रकार','Payment mode':'पेमेंट पद्धत',
  'No cash entries yet. Add an entry to start tracking daily cash.':'अजून रोख नोंदी नाहीत. दैनंदिन रोख नोंदवण्यासाठी नोंद जोडा.',
  'A clear view of your current mobile stock and sales.':'सध्याचा मोबाईल साठा आणि विक्रीचा स्पष्ट आढावा.','⇩ Download Excel copy':'⇩ Excel प्रत डाउनलोड करा',
  'Stock by model':'मॉडेलनुसार साठा','Recent sales':'अलीकडील विक्री','Phones available':'उपलब्ध मोबाईल','Inventory purchase value':'साठ्याची खरेदी किंमत',
  'Potential selling value':'संभाव्य विक्री मूल्य','Models in stock':'साठ्यातील मॉडेल','Bills generated':'तयार केलेली बिले','All-time billed sales':'एकूण बिल विक्री',
  'Brand & model':'ब्रँड आणि मॉडेल','Units':'नग','Stock cost':'साठ्याची किंमत','Potential sales':'संभाव्य विक्री','Margin':'नफा',
  'Stock is empty. Add a phone to see the stock report.':'साठा रिकामा आहे. अहवाल पाहण्यासाठी मोबाईल जोडा.','No sales recorded yet.':'अजून विक्रीची नोंद नाही.',
  'Add model to mobile catalogue':'मोबाईल कॅटलॉगमध्ये मॉडेल जोडा','Brand *':'ब्रँड *','Select brand':'ब्रँड निवडा','Model *':'मॉडेल *','RAM *':'RAM *','Select RAM':'RAM निवडा','ROM / Storage *':'ROM / स्टोरेज *','Select ROM / Storage':'ROM / स्टोरेज निवडा',
  'e.g. Galaxy A55':'उदा. Galaxy A55','e.g. 8GB':'उदा. 8GB','e.g. 256GB':'उदा. 256GB','Add to catalogue':'कॅटलॉगमध्ये जोडा','Cancel':'रद्द करा',
  'Only Oppo, Vivo, Infinix, Motorola, Nokia, Realme and Redmi are included when loading model choices. This model will be stored in the PostgreSQL catalogue.':'मॉडेल निवडीसाठी फक्त Oppo, Vivo, Infinix, Motorola, Nokia, Realme आणि Redmi समाविष्ट आहेत. हे मॉडेल PostgreSQL कॅटलॉगमध्ये जतन होईल.',
  'This brand, model, RAM and ROM combination is already listed.':'हा ब्रँड, मॉडेल, RAM आणि ROM पर्याय आधीच नोंदलेला आहे.',
  'Model added to mobile catalogue.':'मोबाईल कॅटलॉगमध्ये मॉडेल जोडले.',
  'Add mobile to stock':'साठ्यात मोबाईल जोडा','Brand':'ब्रँड','Model':'मॉडेल','RAM':'RAM','ROM / Storage':'ROM / स्टोरेज',
  'Vendor Name':'विक्रेत्याचे नाव','Vendor / supplier name':'विक्रेता / पुरवठादाराचे नाव',
  'e.g. Samsung':'उदा. Samsung','e.g. Galaxy S24':'उदा. Galaxy S24','e.g. 8GB / 256GB · Black':'उदा. 8GB / 256GB · काळा',
  'Colour':'रंग','IMEI / serial number *':'IMEI / अनुक्रमांक *','Unique device identifier':'उपकरणाचा अद्वितीय क्रमांक',
  'Date added':'जोडल्याची तारीख','Purchase cost (₹) *':'खरेदी किंमत (₹) *','Selling price (₹) *':'विक्री किंमत (₹) *',
  'Each phone is tracked by IMEI and removed after billing. Model and RAM/ROM choices are loaded from the database catalogue.':'प्रत्येक मोबाईलचा IMEI नुसार मागोवा घेतला जातो आणि बिल केल्यावर तो साठ्यातून कमी होतो. मॉडेल व RAM/ROM पर्याय डेटाबेस कॅटलॉगमधून येतात.',
  'Add to stock':'साठ्यात जोडा','Mobile added to stock.':'मोबाईल साठ्यात जोडला.','A phone with this IMEI is already in stock.':'या IMEI चा मोबाईल आधीच साठ्यात आहे.',
  'Remove':'काढून टाका','Phone removed from stock.':'मोबाईल साठ्यातून काढला.','Add a phone to stock before creating a bill.':'बिल तयार करण्यापूर्वी साठ्यात मोबाईल जोडा.',
  'Create customer bill':'ग्राहकाचे बिल तयार करा','Customer name *':'ग्राहकाचे नाव *','Customer full name':'ग्राहकाचे पूर्ण नाव','Bill date *':'बिलाची तारीख *',
  'Customer village *':'ग्राहकाचे गाव *','Village name':'गावाचे नाव','Download All Reports (Excel)':'सर्व अहवाल Excel मध्ये डाउनलोड करा','Reports Excel file downloaded.':'अहवाल Excel फाइल डाउनलोड केली.',
  'Customer address':'ग्राहकाचा पत्ता','Street, area, city, PIN code':'रस्ता, परिसर, शहर, पिन कोड',
  'Phone / WhatsApp number':'फोन / WhatsApp क्रमांक','Email address':'ईमेल पत्ता','customer@example.com':'customer@example.com','Payment method':'पेमेंट पद्धत',
  'UPI':'UPI','Card':'कार्ड','Bank transfer':'बँक हस्तांतरण','Other':'इतर','Select mobile':'मोबाईल निवडा','One bill per phone · IMEI appears on the bill':'प्रत्येक मोबाईलसाठी एक बिल · बिलावर IMEI दिसेल',
  'Mobile / IMEI':'मोबाईल / IMEI','Price (₹)':'किंमत (₹)','Discount (₹)':'सूट (₹)','Additional discount (₹)':'अतिरिक्त सूट (₹)',
  'Notes (optional)':'शेरा (ऐच्छिक)','Warranty / payment note':'वॉरंटी / पेमेंट शेरा','Items subtotal':'वस्तूंची उपएकूण रक्कम','Discount':'सूट',
  'Grand total':'एकूण रक्कम','Billing removes the selected phones from available stock. Please verify the IMEI before saving.':'बिल केल्यावर निवडलेले मोबाईल साठ्यातून काढले जातील. जतन करण्यापूर्वी IMEI तपासा.',
  'Save bill & update stock':'बिल जतन करा आणि साठा अद्ययावत करा','Select a phone…':'मोबाईल निवडा…','IMEI:':'IMEI:',
  'Select at least one phone for the bill.':'बिलासाठी किमान एक मोबाईल निवडा.','Select each phone only once.':'प्रत्येक मोबाईल एकदाच निवडा.',
  'Item discount cannot exceed its price.':'वस्तूवरील सूट तिच्या किमतीपेक्षा जास्त असू शकत नाही.','Total discount cannot exceed the subtotal.':'एकूण सूट उपएकूण रकमेपेक्षा जास्त असू शकत नाही.',
  'Enter a customer name.':'ग्राहकाचे नाव टाका.','Enter a valid phone number (10–15 digits).':'योग्य फोन क्रमांक टाका (10–15 अंक).',
  'Enter a customer village.':'ग्राहकाचे गाव टाका.',
  'Enter valid non-negative prices and discounts.':'किंमत आणि सूट योग्य शून्य किंवा त्यापेक्षा जास्त रक्कमेत टाका.',
  'The selected phone is no longer available. Refresh the bill and try again.':'निवडलेला मोबाईल आता उपलब्ध नाही. बिल पुन्हा उघडून प्रयत्न करा.',
  'TAX INVOICE / SALES BILL':'कर पावती / विक्री बिल','Bill to':'बिल ग्राहकासाठी','Village:':'गाव:','Phone:':'फोन:','Email:':'ईमेल:','Price':'किंमत','Amount':'रक्कम',
  'Subtotal':'उपएकूण','Total paid':'एकूण भरले','Note:':'शेरा:','Address:':'पत्ता:','Prop.':'मालक:','Mobile No:':'मोबाईल क्र.:',
  'Thank you for shopping with Gouri Mobile Shopee!':`${SHOP_NAME_MR} मधून खरेदी केल्याबद्दल धन्यवाद!`,
  'Bill copy ·':'बिलाची प्रत ·','Close':'बंद करा','⎙ Print':'⎙ प्रिंट','📄 Share PDF':'📄 PDF शेअर करा','⇩ Download PDF':'⇩ PDF डाउनलोड करा',
  'Bill PDF downloaded.':'बिलाची PDF डाउनलोड केली.',
  'This device cannot share PDF files. The bill PDF was downloaded instead.':'या डिव्हाइसवर PDF शेअर करता येत नाही. त्याऐवजी बिलाची PDF डाउनलोड केली.',
  'Add daily cash entry':'दैनंदिन रोख नोंद जोडा','Entry type *':'नोंदीचा प्रकार *','Cash received (in)':'रोख जमा','Cash paid (out)':'रोख खर्च',
  'Amount (₹) *':'रक्कम (₹) *','Date *':'दिनांक *','Particulars *':'तपशील *',
  'e.g. Shop rent, accessories sale, supplier payment':'उदा. दुकानभाडे, अॅक्सेसरी विक्री, पुरवठादाराचे पेमेंट',
  'Save entry':'नोंद जतन करा','Cash entry recorded.':'रोख नोंद जतन केली.',
  'Set opening cash balance':'प्रारंभिक रोख शिल्लक ठरवा','Opening balance for today (₹)':'आजची प्रारंभिक शिल्लक (₹)',
  'This value is used as the starting cash balance in today’s cash summary.':'आजच्या रोख सारांशात ही रक्कम सुरुवातीची शिल्लक म्हणून वापरली जाईल.',
  'Save balance':'शिल्लक जतन करा','Opening balance updated.':'प्रारंभिक शिल्लक अद्ययावत केली.',
  'Could not save the selected CSV file.':'निवडलेली CSV फाइल जतन करता आली नाही.','CSV needs a header row and at least one phone.':'CSV मध्ये शीर्षक ओळ आणि किमान एक मोबाईल आवश्यक आहे.',
  'Could not read the selected CSV file.':'निवडलेली CSV फाइल वाचता आली नाही.','Could not import CSV.':'CSV आयात करता आली नाही.',
  'No configurations found for Oppo, Vivo, Infinix, Motorola, Nokia, Realme, Redmi.':'निवडलेल्या ब्रँडसाठी मॉडेलची माहिती सापडली नाही.',
  'CSV Import':'CSV आयात','Name':'नाव','Select brand':'ब्रँड निवडा',
  'No phone':'फोन नाही','Total paid':'एकूण भरले','View all →':'सर्व पहा →',
  'CSV needs a header row and at least one phone.':'CSV मध्ये शीर्षक ओळ आणि किमान एक मोबाईल आवश्यक आहे.',
  'Invalid data on CSV row':'CSV ओळीत अवैध माहिती आहे.',
  'Duplicate IMEI in import':'आयात करताना डुप्लिकेट IMEI आढळला',
  'The Excel backup database sheet is empty or incomplete.':'Excel बॅकअपमधील डेटाबेस शीट रिकामी किंवा अपूर्ण आहे.',
  'Could not save the language preference':'भाषेची पसंती जतन करता आली नाही',
  'Select at least one phone for the bill.':'बिलासाठी किमान एक मोबाईल निवडा.',
  'Select each phone only once.':'प्रत्येक मोबाईल एकदाच निवडा.',
  'Item discount cannot exceed its price.':'वस्तूवरील सूट तिच्या किमतीपेक्षा जास्त असू शकत नाही.',
  'Total discount cannot exceed the subtotal.':'एकूण सूट उपएकूण रकमेपेक्षा जास्त असू शकत नाही.',
  'Could not read the selected CSV file.':'निवडलेली CSV फाइल वाचता आली नाही.',
  'Bill copy':'बिलाची प्रत','Payment mode':'पेमेंट पद्धत','Print':'प्रिंट','Email':'ईमेल',
  'Date:':'दिनांक:', 'Payment:':'पेमेंट:',
  '⇧ Import legacy Excel backup':'⇧ जुना Excel बॅकअप आयात करा',
  'The PostgreSQL server runs on one shop PC. Other PCs on the same local network connect using the address shown by the server.':'PostgreSQL सर्व्हर दुकानाच्या एका PC वर चालतो. त्याच स्थानिक नेटवर्कवरील इतर PC सर्व्हरने दाखवलेल्या पत्त्यावरून जोडतात.',
  'Bill saved and stock updated.':'बिल जतन झाले आणि साठा अद्ययावत झाला.',
  'Import legacy Excel backup':'जुना Excel बॅकअप आयात करा',
  'No catalogue entries yet. Add mobile models using Add model.':'कॅटलॉगमध्ये नोंदी नाहीत. मॉडेल जोडा वापरून मॉडेल जोडा.',
  'Loaded':'लोड झाले'
};
let currentLanguage='en';
try { currentLanguage=localStorage.getItem(LANGUAGE_STORAGE_KEY)==='mr'?'mr':'en'; }
catch(error) { console.warn('Could not read the saved language preference:',error); }
function translateText(value) {
  if(currentLanguage!=='mr') return value;
  const text=String(value),trimmed=text.trim();
  if(!trimmed) return text;
  let translated=translations[trimmed];
  if(!translated) {
    let match=trimmed.match(/^([0-9०-९,]+) bills? created today$/);
    if(match) translated=`आज ${match[1]} बिले तयार झाली`;
    else if((match=trimmed.match(/^Across ([0-9०-९,]+) models$/))) translated=`एकूण ${match[1]} मॉडेल`;
    else if((match=trimmed.match(/^Inventory · ([0-9०-९,]+) phones?$/))) translated=`साठा · ${match[1]} मोबाईल`;
    else if(/^No configurations found for /.test(trimmed)) translated='निवडलेल्या ब्रँडसाठी मॉडेलची माहिती सापडली नाही.';
    else if((match=trimmed.match(/^Could not load mobile catalogue: (.+)$/))) translated=`मोबाईल कॅटलॉग लोड करता आला नाही: ${match[1]}`;
    else if((match=trimmed.match(/^Could not create or share bill PDF: (.+)$/))) translated=`बिलाची PDF तयार किंवा शेअर करता आली नाही: ${match[1]}`;
    else if((match=trimmed.match(/^Could not save model to the PostgreSQL catalogue: (.+)$/))) translated=`PostgreSQL कॅटलॉगमध्ये मॉडेल जतन करता आले नाही: ${match[1]}`;
    else if((match=trimmed.match(/^The mobile catalogue rollback failed: (.+)$/))) translated=`मोबाईल कॅटलॉग रोलबॅक अयशस्वी: ${match[1]}`;
    else if((match=trimmed.match(/^Could not save the language preference: (.+)$/))) translated=`भाषेची पसंती जतन करता आली नाही: ${match[1]}`;
    else if((match=trimmed.match(/^Choose one of these catalogue brands: (.+)\.$/))) translated=`कॅटलॉगसाठी यापैकी एक ब्रँड निवडा: ${match[1]}.`;
    else if((match=trimmed.match(/^Bill copy · (.+)$/))) translated=`बिलाची प्रत · ${match[1]}`;
    else if((match=trimmed.match(/^Date: (.+)$/))) translated=`दिनांक: ${match[1]}`;
    else if((match=trimmed.match(/^Payment: (.+)$/))) translated=`पेमेंट: ${translateText(match[1])}`;
    else if((match=trimmed.match(/^Phone: (.+)$/))) translated=`फोन: ${match[1]}`;
    else if((match=trimmed.match(/^Email: (.+)$/))) translated=`ईमेल: ${match[1]}`;
    else if((match=trimmed.match(/^Address: (.+)$/))) translated=`पत्ता: ${match[1]}`;
    else if((match=trimmed.match(/^Prop\. (.+)$/))) translated=`मालक: ${match[1]}`;
    else if((match=trimmed.match(/^Mobile No: (.+)$/))) translated=`मोबाईल क्र.: ${match[1]}`;
    else if((match=trimmed.match(/^As of (.+)$/))) translated=`दिनांक ${match[1]}`;
    else if((match=trimmed.match(/^Invalid data on CSV row (\d+)\.$/))) translated=`CSV मधील ${match[1]} व्या ओळीत अवैध माहिती आहे.`;
    else if((match=trimmed.match(/^Remove (.+) from stock\?$/))) translated=`${match[1]} साठ्यातून काढायचा का?`;
  }
  if(!translated) return text;
  const leading=text.match(/^\s*/)[0],trailing=text.match(/\s*$/)[0];
  return `${leading}${translated}${trailing}`;
}
function localizedShopIdentity() {
  return currentLanguage==='mr'
    ? {name:SHOP_NAME_MR,address:SHOP_ADDRESS_MR,proprietor:SHOP_PROPRIETOR_MR,addressLabel:'पत्ता:',proprietorLabel:'मालक:',phoneLabel:'मोबाईल क्र.:',phone:SHOP_PHONE}
    : {name:SHOP_NAME,address:SHOP_ADDRESS,proprietor:SHOP_PROPRIETOR,addressLabel:'Address:',proprietorLabel:'Prop.',phoneLabel:'Mobile No:',phone:SHOP_PHONE};
}
function translatePage(root=document.body) {
  document.documentElement.lang=currentLanguage==='mr'?'mr':'en';
  document.title=`${translateText(SHOP_NAME)} | ${translateText(currentPageDefinition.label)}`;
  const toggle=document.getElementById('languageToggle');
  if(toggle) toggle.checked=currentLanguage==='mr';
  if(currentLanguage!=='mr') return;
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  let node;
  while((node=walker.nextNode())) node.nodeValue=translateText(node.nodeValue);
  if(root.querySelectorAll) root.querySelectorAll('[placeholder],[title],[aria-label]').forEach(element=>{
    ['placeholder','title','aria-label'].forEach(attribute=>{
      if(element.hasAttribute(attribute)) element.setAttribute(attribute,translateText(element.getAttribute(attribute)));
    });
  });
}
const pageNavLinks = (pages,labelKey) => pages.map(page=>`<a class="nav-item${page.id===currentPage?' active':''}" data-page="${page.id}" href="${page.file}"><span class="nav-icon">${page.icon}</span>${page[labelKey]}</a>`).join('');
const appLayout = document.createElement('div');
appLayout.className='shell';
appLayout.innerHTML=`
  <aside class="sidebar">
    <div class="brand"><div class="brand-mark">G</div><div><div class="brand-name">${SHOP_NAME}</div><div class="brand-sub">Store management</div></div></div>
    <div class="nav-label">WORKSPACE</div>
    ${pageNavLinks(pageDefinitions.slice(0,5),'label')}
    <div class="nav-label" style="margin-top:24px">INSIGHTS</div>
    ${pageNavLinks(pageDefinitions.slice(5),'label')}
    <div class="sidebar-bottom">
      <div class="help-card"><strong>PostgreSQL database</strong><span>The PostgreSQL server runs on one shop PC. Other PCs on the same local network connect using the address shown by the server.</span></div>
      <div style="padding:18px 10px 0;color:#a0a6b5;font-size:10px">${currentLanguage==='mr'?SHOP_NAME_MR+' · PostgreSQL डेटाबेस':SHOP_NAME+' · POSTGRESQL DATABASE'}</div>
    </div>
  </aside>
  <main class="main">
    <header class="topbar">
      <div class="crumb">${SHOP_NAME} <b>/ <span id="crumbPage">${currentPageDefinition.label}</span></b></div>
      <div class="top-actions"><span class="database-status" id="databaseStatus">PostgreSQL database not connected</span><button class="btn small" id="databaseButton" onclick="syncPostgresDatabase()">Refresh database</button><button class="btn small" id="databaseLogout" onclick="logoutDatabase()" hidden>Log out</button><label class="language-switch" title="Select page language"><span>EN</span><input id="languageToggle" type="checkbox" aria-label="Select page language"><span class="language-slider" aria-hidden="true"></span><span>मराठी</span></label><div class="today" id="todayText"></div><div class="user-chip"><div class="avatar">GS</div><div><div class="user-name">Shop Admin</div><div class="user-role">Administrator</div></div></div></div>
    </header>
    <div class="content" id="pageContentHost"></div>
    <nav class="mobile-nav">${pageNavLinks(pageDefinitions,'mobile')}</nav>
  </main>
  <div class="database-login" id="databaseLogin" hidden>
    <form class="database-login-card" onsubmit="loginDatabase(event)">
      <div class="brand-mark">G</div><h2>Connect to shop database</h2>
      <p>Enter the shared password set on the PostgreSQL server PC.</p>
      <label for="databasePassword">Shared shop password</label>
      <input id="databasePassword" type="password" autocomplete="current-password" required>
      <div id="databaseLoginError" class="database-login-error" role="status"></div>
      <button class="btn primary" type="submit">Connect</button>
    </form>
  </div>`;
document.body.insertBefore(appLayout,pageSection);
appLayout.querySelector('#pageContentHost').appendChild(pageSection);
appLayout.querySelector('#languageToggle').checked=currentLanguage==='mr';
appLayout.querySelector('#languageToggle').addEventListener('change',event=>{
  const nextLanguage=event.target.checked?'mr':'en';
  try { localStorage.setItem(LANGUAGE_STORAGE_KEY,nextLanguage); }
  catch(error) {
    event.target.checked=currentLanguage==='mr';
    showToast(`Could not save the language preference: ${error.message}`);
    return;
  }
  currentLanguage=nextLanguage;
  window.location.reload();
});
    const todayISO = () => {
      const now=new Date();
      return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
    };
    const initialData = { stock: [], accessories: [], bills: [], cash: [], catalogue: [], openingBalance: 0 };
    let data=JSON.parse(JSON.stringify(initialData));
    data.stock = Array.isArray(data.stock) ? data.stock : [];
    data.accessories = Array.isArray(data.accessories) ? data.accessories : [];
    data.bills = Array.isArray(data.bills) ? data.bills : [];
    data.cash = Array.isArray(data.cash) ? data.cash : [];
    data.openingBalance = Number(data.openingBalance) || 0;
    function nextBillNumber(date) {
      const dateParts=String(date||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if(!dateParts) throw new Error('Could not generate a bill number for this date.');
      const prefix=`${dateParts[1].slice(-2)}${dateParts[2]}`;
      const sequence=data.bills.reduce((highest,bill)=>{
        const match=String(bill.id||'').match(/^(\d{4})-(\d{3})$/);
        return match&&match[1]===prefix?Math.max(highest,Number(match[2])):highest;
      },0);
      if(sequence>=999) throw new Error(`Bill number limit reached for ${prefix}.`);
      return `${prefix}-${String(sequence+1).padStart(3,'0')}`;
    }
    const catalogueBrands = ['Oppo','Vivo','Infinix','Motorola','Nokia','Realme','Redmi'];
    const catalogueRamOptions = ['2GB','4GB','6GB','8GB','16GB','32GB'];
    const catalogueRomOptions = ['64GB','128GB','256GB','512GB'];
    const catalogueBrandKeys = new Set(catalogueBrands.map(brand=>brand.toLowerCase()));
    const isSupportedCatalogueBrand = brand => catalogueBrandKeys.has(String(brand||'').trim().toLowerCase());
    let allMobileCatalogue = [];
    let mobileCatalogue = [];
    let databaseReady = false;
    let databaseRevision = 0;
    let databaseWriteQueue = Promise.resolve();
    let apiToken = sessionStorage.getItem(API_TOKEN_STORAGE_KEY) || '';
    function catalogueKey(item) {
      return [item.brand,item.model,item.ram,item.rom].map(value=>String(value||'').trim().toLowerCase()).join('|');
    }
    function refreshMobileCatalogue(customEntries=data.catalogue) {
      const unique=new Map();
      [...customEntries].forEach(item=>{
        const key=catalogueKey(item);
        if(!unique.has(key)) unique.set(key,item);
      });
      allMobileCatalogue=[...unique.values()];
      mobileCatalogue=allMobileCatalogue.filter(item=>isSupportedCatalogueBrand(item.brand));
    }
    refreshMobileCatalogue();
    const formatLocale=()=>currentLanguage==='mr'?'mr-IN':'en-IN';
    const money = n => '₹' + Number(n || 0).toLocaleString(formatLocale(), { maximumFractionDigits: 2 });
    const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
    function save() {
      if(!databaseReady) { showToast('Log in to the PostgreSQL database before making changes.');return Promise.resolve(false); }
      const snapshot=JSON.parse(JSON.stringify(data));
      const bills=snapshot.bills;
      delete snapshot.bills;
      databaseWriteQueue=databaseWriteQueue.then(()=>{
        updateDatabaseStatus('Saving PostgreSQL database...');
        return apiRequest('/api/data',{method:'PUT',body:JSON.stringify({data:snapshot,bills,revision:databaseRevision})});
      }).then(result=>{
        databaseRevision=result.revision;
        updateDatabaseStatus('PostgreSQL database ready');
        return true;
      }).catch(error=>{
        if(error.status===409) {
          databaseReady=false;
          updateDatabaseStatus('PostgreSQL login required');
          showToast('The database changed on another device. Refresh before saving again.');
        } else if(error.status===401) {
          databaseReady=false;
          databaseRevision=0;
          updateDatabaseStatus('PostgreSQL login required');
          showDatabaseLogin(error.message);
        } else {
          updateDatabaseStatus('PostgreSQL database save failed');
          showToast(`Could not save to the PostgreSQL database: ${error.message}`);
        }
        return false;
      });
      return databaseWriteQueue;
    }
    const dateLabel = value => value ? new Date(value + (value.length === 10 ? 'T12:00:00' : '')).toLocaleDateString(formatLocale(),{day:'2-digit',month:'short',year:'numeric'}) : '—';
    const todayBills = () => data.bills.filter(b => b.date === todayISO());
    const todayCash = () => data.cash.filter(c => c.date === todayISO());
    const cashBillTotal = bills => bills.reduce((sum,b) => sum + (b.paymentMode === 'Cash' ? Number(b.total) : 0), 0);
    function showToast(message) {
      const el = document.getElementById('toast'); el.textContent = translateText(message); el.classList.add('show');
      clearTimeout(showToast.timer); showToast.timer = setTimeout(() => el.classList.remove('show'), 2600);
    }
    function requireDatabase() {
      if(databaseReady) return true;
      showDatabaseLogin();
      return false;
    }
    function showSaveResult(message) {
      showToast(message);
    }
    function navigate(page) {
      const target=pageDefinitions.find(item=>item.id===page);
      if(!target) throw new Error(`Unknown app page: ${page}.`);
      window.location.href=target.file;
    }
    function renderAll() {
      if(currentPage==='dashboard') renderDashboard();
      else if(currentPage==='inventory') renderInventory();
      else if(currentPage==='accessories') renderAccessoryInventory();
      else if(currentPage==='billing') renderBills();
      else if(currentPage==='cashbook') renderCashbook();
      else if(currentPage==='reports') renderReports();
      translatePage();
    }
    function renderDashboard() {
      const sales = todayBills().reduce((s,b) => s + Number(b.total), 0);
      const stockValue = data.stock.reduce((s,p) => s + Number(p.cost), 0);
      const cashEntries = todayCash();
      const received = cashEntries.filter(e=>e.type==='in').reduce((s,e)=>s+Number(e.amount),0) + cashBillTotal(todayBills());
      const paid = cashEntries.filter(e=>e.type==='out').reduce((s,e)=>s+Number(e.amount),0);
      document.getElementById('statSales').textContent = money(sales);
      document.getElementById('statBills').textContent = `${todayBills().length.toLocaleString(formatLocale())} bill${todayBills().length===1?'':'s'} created today`;
      document.getElementById('statStock').textContent = data.stock.length.toLocaleString(formatLocale());
      document.getElementById('statModels').textContent = `Across ${new Set(data.stock.map(p=>p.model)).size.toLocaleString(formatLocale())} models`;
      document.getElementById('statCash').textContent = money(data.openingBalance + received - paid);
      document.getElementById('statValue').textContent = money(stockValue);
      const recent = [...data.bills].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,5);
      document.getElementById('recentBills').innerHTML = recent.length ? `<table><thead><tr><th>Bill no.</th><th>Customer</th><th>Date</th><th>Amount</th><th></th></tr></thead><tbody>${recent.map(b=>`<tr><td><strong>${escapeHTML(b.id)}</strong></td><td>${escapeHTML(b.customer.name)}</td><td>${dateLabel(b.date)}</td><td><strong>${money(b.total)}</strong></td><td><button class="btn small" onclick="viewBill('${b.id}')">View</button></td></tr>`).join('')}</tbody></table>` : '<div class="empty">No bills yet. Create your first bill to get started.</div>';
      document.getElementById('cashSummary').innerHTML = `<div class="cash-summary"><span>Opening balance</span><strong>${money(data.openingBalance)}</strong></div><div class="cash-summary"><span>Cash received today</span><strong style="color:var(--green)">+ ${money(received)}</strong></div><div class="cash-summary"><span>Cash paid today</span><strong style="color:var(--red)">− ${money(paid)}</strong></div><div class="cash-summary"><span>Cash in hand</span><strong>${money(data.openingBalance+received-paid)}</strong></div>`;
    }
    function renderInventory() {
      const q = (document.getElementById('stockSearch')?.value || '').trim().toLowerCase();
      const items = data.stock.filter(p=>[p.brand,p.model,p.ram,p.rom,p.color,p.vendorName,p.imei].join(' ').toLowerCase().includes(q));
      const container = document.getElementById('inventoryTable'); if (!container) return;
      document.getElementById('stockCountTitle').textContent = `Inventory · ${data.stock.length.toLocaleString(formatLocale())} phone${data.stock.length===1?'':'s'}`;
      container.innerHTML = items.length ? `<table><thead><tr><th>Mobile</th><th>RAM / ROM</th><th>Vendor Name</th><th>IMEI / Serial</th><th>Added</th><th>Cost</th><th>Selling price</th><th></th></tr></thead><tbody>${items.map(p=>`<tr><td><strong>${escapeHTML(p.brand)} ${escapeHTML(p.model)}</strong><div style="font-size:10px;color:var(--muted);margin-top:4px">${escapeHTML(p.color||'')}</div></td><td>${escapeHTML([p.ram,p.rom].filter(Boolean).join(' / ')||'—')}</td><td>${escapeHTML(p.vendorName||'—')}</td><td>${escapeHTML(p.imei)}</td><td>${dateLabel(p.date)}</td><td>${money(p.cost)}</td><td><strong>${money(p.price)}</strong></td><td><button class="btn small danger" onclick="removeStock('${p.id}')">Remove</button></td></tr>`).join('')}</tbody></table>` : '<div class="empty">No mobile stock found.</div>';
      translatePage(container);
    }
    function renderAccessoryCategoryCatalogue() {
      const container=document.getElementById('accessoryCategoryList');
      if(!container||container.dataset.ready==='true') return;
      container.innerHTML=accessoryCategories.map(category=>`<details class="category-group"><summary><span>${escapeHTML(category.name)}</span><span class="category-count">${category.subcategories.length} product groups</span></summary><div class="category-subcategories">${category.subcategories.map(subcategory=>`<div class="category-subcategory"><button class="category-filter-link" onclick="selectAccessorySubcategory('${escapeHTML(category.name)}','${escapeHTML(subcategory.name)}')">${escapeHTML(subcategory.name)}</button><span class="category-product-types">${subcategory.types.map(escapeHTML).join(' · ')}</span></div>`).join('')}</div></details>`).join('');
      container.dataset.ready='true';
    }
    function getAccessoryStatus(item) {
      if(item.status==='Discontinued') return 'Discontinued';
      if(Number(item.quantity)<=0) return 'Out of Stock';
      if(Number(item.quantity)<=Number(item.minimumStock)) return 'Low stock';
      return 'Active';
    }
    function renderAccessoryInventory() {
      const container=document.getElementById('accessoryTable');
      if(!container) return;
      renderAccessoryCategoryCatalogue();
      const categoryFilter=document.getElementById('accessoryCategoryFilter');
      const currentCategory=categoryFilter.value;
      categoryFilter.innerHTML='<option value="">All categories</option>'+accessoryCategories.map(category=>`<option value="${escapeHTML(category.name)}">${escapeHTML(category.name)}</option>`).join('');
      categoryFilter.value=currentCategory;
      const query=(document.getElementById('accessorySearch').value||'').trim().toLowerCase();
      const onlyLow=container.dataset.lowStock==='true';
      const products=data.accessories.filter(item=>{
        const searchable=[item.category,item.subcategory,item.productType,item.brand,item.name,item.compatibleModel,item.variant,item.sku,item.barcode,item.supplier,item.location].join(' ').toLowerCase();
        return (!query||searchable.includes(query))&&(!categoryFilter.value||item.category===categoryFilter.value)&&(!onlyLow||Number(item.quantity)<=Number(item.minimumStock));
      }).sort((a,b)=>String(a.category).localeCompare(String(b.category))||String(a.name).localeCompare(String(b.name)));
      const lowCount=data.accessories.filter(item=>Number(item.quantity)<=Number(item.minimumStock)).length;
      const stockUnits=data.accessories.reduce((total,item)=>total+Number(item.quantity||0),0);
      const stockValue=data.accessories.reduce((total,item)=>total+Number(item.quantity||0)*Number(item.cost||0),0);
      document.getElementById('accessoryStats').innerHTML=`<div class="stat-card"><div class="stat-top">Products<span class="stat-icon">▣</span></div><div class="stat-value">${data.accessories.length.toLocaleString(formatLocale())}</div><div class="stat-note">Distinct accessory SKUs</div></div><div class="stat-card"><div class="stat-top">Units in stock<span class="stat-icon green">▤</span></div><div class="stat-value">${stockUnits.toLocaleString(formatLocale())}</div><div class="stat-note">Accessories available</div></div><div class="stat-card"><div class="stat-top">Low / out of stock<span class="stat-icon orange">!</span></div><div class="stat-value">${lowCount.toLocaleString(formatLocale())}</div><div class="stat-note">At or below reorder level</div></div><div class="stat-card"><div class="stat-top">Purchase value<span class="stat-icon blue">₹</span></div><div class="stat-value">${money(stockValue)}</div><div class="stat-note">Current quantity at cost</div></div>`;
      document.getElementById('accessoryCountTitle').textContent=`Accessory inventory · ${products.length.toLocaleString(formatLocale())} shown / ${data.accessories.length.toLocaleString(formatLocale())} products`;
      container.innerHTML=products.length?`<table><thead><tr><th>Product</th><th>Category</th><th>Compatible model</th><th>SKU / Barcode</th><th>Stock</th><th>Price</th><th>GST</th><th>Status</th><th></th></tr></thead><tbody>${products.map(item=>{
        const status=getAccessoryStatus(item),statusClass=status==='Low stock'?'orange':status==='Out of Stock'?'gray':status==='Discontinued'?'gray':'green';
        return `<tr><td class="accessory-product-name"><strong>${escapeHTML([item.brand,item.name].filter(Boolean).join(' ')||item.name)}</strong><div class="category-product-types">${escapeHTML([item.subcategory,item.productType,item.variant].filter(Boolean).join(' · '))}</div></td><td>${escapeHTML(item.category)}<div class="category-product-types">${escapeHTML(item.subcategory)}</div></td><td>${escapeHTML(item.compatibleModel||'—')}</td><td>${escapeHTML(item.sku)}<div class="category-product-types">${escapeHTML(item.barcode||'')}</div></td><td><strong class="${Number(item.quantity)<=Number(item.minimumStock)?'accessory-stock-warning':''}">${Number(item.quantity).toLocaleString(formatLocale())}</strong><div class="category-product-types">Reorder at ${Number(item.minimumStock).toLocaleString(formatLocale())}</div></td><td><strong>${money(item.price)}</strong><div class="category-product-types">Cost ${money(item.cost)}</div></td><td>${Number(item.gstRate||0)}%</td><td><span class="badge ${statusClass} accessory-status">${status}</span></td><td><button class="btn small" onclick="openAccessoryModal('${escapeHTML(item.id)}')">Edit</button></td></tr>`;
      }).join('')}</tbody></table>`:'<div class="empty">No accessory products match these filters. Add a product to get started.</div>';
      translatePage(document.getElementById('accessoryStats'));
      translatePage(container);
    }
    function selectAccessorySubcategory(category,subcategory) {
      document.getElementById('accessoryCategoryFilter').value=category;
      document.getElementById('accessorySearch').value=subcategory;
      document.getElementById('accessoryTable').dataset.lowStock='false';
      renderAccessoryInventory();
      document.getElementById('accessoryTable').scrollIntoView({behavior:'smooth',block:'start'});
    }
    function setAccessoryLowStockFilter() {
      const container=document.getElementById('accessoryTable');
      container.dataset.lowStock=container.dataset.lowStock==='true'?'false':'true';
      renderAccessoryInventory();
    }
    function clearAccessoryFilters() {
      document.getElementById('accessorySearch').value='';
      document.getElementById('accessoryCategoryFilter').value='';
      document.getElementById('accessoryTable').dataset.lowStock='false';
      renderAccessoryInventory();
    }
    function accessorySubcategory(categoryName) {
      return accessoryCategories.find(category=>category.name===categoryName)?.subcategories||[];
    }
    function updateAccessorySubcategories(selected='') {
      const category=document.getElementById('accessoryCategory').value;
      const subcategorySelect=document.getElementById('accessorySubcategory');
      const subcategories=accessorySubcategory(category);
      subcategorySelect.innerHTML='<option value="" disabled>Select subcategory</option>'+subcategories.map(item=>`<option value="${escapeHTML(item.name)}">${escapeHTML(item.name)}</option>`).join('');
      if(selected&&subcategories.some(item=>item.name===selected)) subcategorySelect.value=selected;
      updateAccessoryProductTypes();
    }
    function updateAccessoryProductTypes(selected='') {
      const category=document.getElementById('accessoryCategory').value;
      const subcategory=document.getElementById('accessorySubcategory').value;
      const types=accessorySubcategory(category).find(item=>item.name===subcategory)?.types||[];
      const typeSelect=document.getElementById('accessoryProductType');
      typeSelect.innerHTML='<option value="" disabled>Select product type</option>'+types.map(type=>`<option value="${escapeHTML(type)}">${escapeHTML(type)}</option>`).join('');
      if(selected&&types.includes(selected)) typeSelect.value=selected;
    }
    function openAccessoryModal(productId='') {
      if(!requireDatabase()) return;
      const existing=data.accessories.find(item=>item.id===productId);
      const categories=accessoryCategories.map(category=>`<option value="${escapeHTML(category.name)}"${existing?.category===category.name?' selected':''}>${escapeHTML(category.name)}</option>`).join('');
      const form=`<form id="accessoryForm" class="form-grid" onsubmit="saveAccessory(event,'${escapeHTML(productId)}')">
        <div class="field"><label>Category *</label><select name="category" id="accessoryCategory" required onchange="updateAccessorySubcategories()"><option value="" disabled${existing?'':' selected'}>Select category</option>${categories}</select></div>
        <div class="field"><label>Subcategory *</label><select name="subcategory" id="accessorySubcategory" required onchange="updateAccessoryProductTypes()"><option value="" disabled selected>Select subcategory</option></select></div>
        <div class="field"><label>Product type *</label><select name="productType" id="accessoryProductType" required><option value="" disabled selected>Select product type</option></select></div>
        <div class="field"><label>Brand</label><input name="brand" maxlength="80" value="${escapeHTML(existing?.brand||'')}" placeholder="e.g. Ambrane"></div>
        <div class="field"><label>Product name *</label><input name="name" required maxlength="120" value="${escapeHTML(existing?.name||'')}" placeholder="Product name"></div>
        <div class="field"><label>Compatible mobile model</label><input name="compatibleModel" maxlength="120" value="${escapeHTML(existing?.compatibleModel||'')}" placeholder="e.g. OPPO A5 Pro"></div>
        <div class="field"><label>Variant / colour / size</label><input name="variant" maxlength="100" value="${escapeHTML(existing?.variant||'')}" placeholder="e.g. Black, 20,000mAh, 22.5W"></div>
        <div class="field"><label>SKU *</label><input name="sku" required maxlength="64" value="${escapeHTML(existing?.sku||'')}" placeholder="Unique stock code"></div>
        <div class="field"><label>Barcode</label><input name="barcode" maxlength="64" value="${escapeHTML(existing?.barcode||'')}" placeholder="Scan or enter barcode"></div>
        <div class="field"><label>Purchase price (₹) *</label><input name="cost" type="number" min="0" step="0.01" required value="${existing?.cost??''}" placeholder="0.00"></div>
        <div class="field"><label>MRP (₹)</label><input name="mrp" type="number" min="0" step="0.01" value="${existing?.mrp??''}" placeholder="0.00"></div>
        <div class="field"><label>Selling price (₹) *</label><input name="price" type="number" min="0" step="0.01" required value="${existing?.price??''}" placeholder="0.00"></div>
        <div class="field"><label>GST rate (%)</label><input name="gstRate" type="number" min="0" max="100" step="0.01" value="${existing?.gstRate??0}"></div>
        <div class="field"><label>Opening stock</label><input value="${existing?.openingStock??0}" readonly><div class="hint">Opening quantity when this product was first added.</div></div>
        <div class="field"><label>Current stock *</label><input name="quantity" type="number" min="0" step="1" required value="${existing?.quantity??0}"></div>
        <div class="field"><label>Minimum stock *</label><input name="minimumStock" type="number" min="0" step="1" required value="${existing?.minimumStock??0}"></div>
        <div class="field"><label>Supplier</label><input name="supplier" maxlength="120" value="${escapeHTML(existing?.supplier||'')}"></div>
        <div class="field"><label>Warranty (months)</label><input name="warrantyMonths" type="number" min="0" step="1" value="${existing?.warrantyMonths??0}"></div>
        <div class="field"><label>Stock location</label><input name="location" maxlength="80" value="${escapeHTML(existing?.location||'')}" placeholder="Shelf / rack"></div>
        <div class="field"><label>Product status</label><select name="status"><option${existing?.status==='Discontinued'?'':' selected'}>Active</option><option${existing?.status==='Discontinued'?' selected':''}>Discontinued</option></select></div>
        ${existing?`<div class="field full"><div class="hint">Product ID: ${escapeHTML(existing.id)} · Added ${dateLabel(existing.dateAdded)}</div></div>`:''}
      </form>`;
      openModal(existing?'Edit accessory product':'Add accessory product',form,`<button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="document.getElementById('accessoryForm').requestSubmit()">${existing?'Save changes':'Add product'}</button>`,true);
      updateAccessorySubcategories(existing?.subcategory||'');
      updateAccessoryProductTypes(existing?.productType||'');
    }
    async function saveAccessory(event,productId) {
      event.preventDefault();
      if(!requireDatabase()) return;
      const values=Object.fromEntries(new FormData(event.target).entries());
      const subcategory=accessorySubcategory(values.category).find(item=>item.name===values.subcategory);
      if(!subcategory||!subcategory.types.includes(values.productType)) { showToast('Choose a valid category, subcategory and product type.');return; }
      const name=String(values.name||'').trim(),sku=String(values.sku||'').trim();
      if(!name||!sku) { showToast('Product name and SKU are required.');return; }
      const cost=Number(values.cost),mrp=Number(values.mrp||0),price=Number(values.price),gstRate=Number(values.gstRate||0);
      const quantity=Number(values.quantity),minimumStock=Number(values.minimumStock),warrantyMonths=Number(values.warrantyMonths||0);
      if([cost,mrp,price,gstRate,quantity,minimumStock,warrantyMonths].some(value=>!Number.isFinite(value)||value<0)||![quantity,minimumStock,warrantyMonths].every(Number.isInteger)||gstRate>100) {
        showToast('Enter valid non-negative prices, tax rate and stock quantities.');return;
      }
      if(mrp&&price>mrp) { showToast('Selling price cannot exceed MRP.');return; }
      const barcode=String(values.barcode||'').trim();
      const duplicateSku=data.accessories.some(item=>item.id!==productId&&String(item.sku||'').toLowerCase()===sku.toLowerCase());
      const duplicateBarcode=barcode&&data.accessories.some(item=>item.id!==productId&&item.barcode&&item.barcode.toLowerCase()===barcode.toLowerCase());
      if(duplicateSku) { showToast('This SKU is already in use.');return; }
      if(duplicateBarcode) { showToast('This barcode is already assigned to another product.');return; }
      const existing=data.accessories.find(item=>item.id===productId);
      const product={
        id:existing?.id||`acc-${Date.now()}`,
        category:values.category,subcategory:values.subcategory,productType:values.productType,
        brand:String(values.brand||'').trim(),name,compatibleModel:String(values.compatibleModel||'').trim(),variant:String(values.variant||'').trim(),
        sku,barcode,cost,mrp,price,gstRate,openingStock:existing?Number(existing.openingStock):quantity,quantity,minimumStock,
        supplier:String(values.supplier||'').trim(),warrantyMonths,location:String(values.location||'').trim(),status:values.status==='Discontinued'?'Discontinued':'Active',
        dateAdded:existing?.dateAdded||todayISO()
      };
      const previous=JSON.parse(JSON.stringify(data));
      if(existing) data.accessories=data.accessories.map(item=>item.id===productId?product:item);
      else data.accessories.push(product);
      if(!await save()) { data=previous;renderAll();return; }
      closeModal();
      renderAccessoryInventory();
      showToast(existing?'Accessory product updated.':'Accessory product added to stock.');
    }
    function renderBills() {
      const q = (document.getElementById('billSearch')?.value || '').trim().toLowerCase();
      const bills = [...data.bills].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).filter(b=>[b.id,b.customer.name,b.customer.phone,b.customer.village].join(' ').toLowerCase().includes(q));
      const container = document.getElementById('billsTable'); if (!container) return;
      container.innerHTML = bills.length ? `<table><thead><tr><th>Bill no.</th><th>Customer</th><th>Date</th><th>Items</th><th>Payment</th><th>Total</th><th>Bill copy</th></tr></thead><tbody>${bills.map(b=>`<tr><td><strong>${escapeHTML(b.id)}</strong></td><td><strong>${escapeHTML(b.customer.name)}</strong><div style="font-size:10px;color:var(--muted);margin-top:3px">${escapeHTML(b.customer.phone || 'No phone')}</div></td><td>${dateLabel(b.date)}</td><td>${b.items.length}</td><td><span class="badge ${b.paymentMode==='Cash'?'green':'purple'}">${escapeHTML(b.paymentMode)}</span></td><td><strong>${money(b.total)}</strong></td><td><button class="btn small" onclick="viewBill('${b.id}')">View / share</button></td></tr>`).join('')}</tbody></table>` : '<div class="empty">No bills found. Use “Create bill” to bill a customer.</div>';
      translatePage(container);
    }
    function renderCashbook() {
      const entries = [...data.cash].sort((a,b)=>(b.createdAt||'').localeCompare(a.createdAt||''));
      const container = document.getElementById('cashTable'); if (!container) return;
      const cashInEntries = todayCash().filter(e=>e.type==='in').reduce((s,e)=>s+Number(e.amount),0);
      const cashOutEntries = todayCash().filter(e=>e.type==='out').reduce((s,e)=>s+Number(e.amount),0);
      document.getElementById('cashOpening').textContent=money(data.openingBalance);
      document.getElementById('cashIn').textContent=money(cashInEntries+cashBillTotal(todayBills()));
      document.getElementById('cashOut').textContent=money(cashOutEntries);
      container.innerHTML = entries.length ? `<table><thead><tr><th>Date</th><th>Particulars</th><th>Type</th><th>Payment mode</th><th>Amount</th></tr></thead><tbody>${entries.map(e=>`<tr><td>${dateLabel(e.date)}</td><td><strong>${escapeHTML(e.note)}</strong></td><td><span class="badge ${e.type==='in'?'green':'orange'}">${e.type==='in'?'Cash in':'Cash out'}</span></td><td>${escapeHTML(e.mode||'Cash')}</td><td><strong style="color:${e.type==='in'?'var(--green)':'var(--red)'}">${e.type==='in'?'+':'−'} ${money(e.amount)}</strong></td></tr>`).join('')}</tbody></table>` : '<div class="empty">No cash entries yet. Add an entry to start tracking daily cash.</div>';
      translatePage(container);
    }
    function renderReports() {
      const totalCost = data.stock.reduce((s,p)=>s+Number(p.cost),0);
      const totalRetail = data.stock.reduce((s,p)=>s+Number(p.price),0);
      const sales = data.bills.reduce((s,b)=>s+Number(b.total),0);
      document.getElementById('reportCards').innerHTML = `<div class="report-mini"><span>Phones available</span><strong>${data.stock.length.toLocaleString(formatLocale())}</strong></div><div class="report-mini"><span>Inventory purchase value</span><strong>${money(totalCost)}</strong></div><div class="report-mini"><span>Potential selling value</span><strong>${money(totalRetail)}</strong></div><div class="report-mini"><span>Models in stock</span><strong>${new Set(data.stock.map(p=>p.model)).size.toLocaleString(formatLocale())}</strong></div><div class="report-mini"><span>Bills generated</span><strong>${data.bills.length.toLocaleString(formatLocale())}</strong></div><div class="report-mini"><span>All-time billed sales</span><strong>${money(sales)}</strong></div>`;
      document.getElementById('reportAsOf').textContent='As of '+dateLabel(todayISO());
      const groups = {};
      data.stock.forEach(p=>{ const key=`${p.brand} ${p.model}`; if(!groups[key]) groups[key]={count:0,cost:0,retail:0}; groups[key].count++; groups[key].cost+=Number(p.cost); groups[key].retail+=Number(p.price); });
      document.getElementById('modelReport').innerHTML = Object.keys(groups).length ? `<table><thead><tr><th>Brand & model</th><th>Units</th><th>Stock cost</th><th>Potential sales</th><th>Margin</th></tr></thead><tbody>${Object.entries(groups).sort((a,b)=>a[0].localeCompare(b[0])).map(([name,g])=>`<tr><td><strong>${escapeHTML(name)}</strong></td><td><span class="badge purple">${g.count}</span></td><td>${money(g.cost)}</td><td>${money(g.retail)}</td><td>${money(g.retail-g.cost)}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">Stock is empty. Add a phone to see the stock report.</div>';
      const last = [...data.bills].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,10);
      document.getElementById('salesReport').innerHTML = last.length ? `<table><thead><tr><th>Bill no.</th><th>Customer</th><th>Date</th><th>Units</th><th>Amount</th></tr></thead><tbody>${last.map(b=>`<tr><td><strong>${escapeHTML(b.id)}</strong></td><td>${escapeHTML(b.customer.name)}</td><td>${dateLabel(b.date)}</td><td>${b.items.length}</td><td><strong>${money(b.total)}</strong></td></tr>`).join('')}</tbody></table>` : '<div class="empty">No sales recorded yet.</div>';
      translatePage(document.getElementById('page-reports'));
    }
    function openModal(title, content, footer, wide) {
      document.getElementById('modalTitle').textContent=title;
      document.getElementById('modalContent').innerHTML=content;
      document.getElementById('modalFoot').innerHTML=footer||'';
      document.getElementById('modalBox').classList.toggle('wide',!!wide);
      document.getElementById('modalBackdrop').classList.add('open');
      translatePage(document.getElementById('modalBackdrop'));
    }
    function closeModal() { document.getElementById('modalBackdrop').classList.remove('open'); document.getElementById('modalBox').classList.remove('printing'); }
    function backdropClose(event) { if(event.target.id==='modalBackdrop') closeModal(); }
    function setCatalogueOptions(selectId,values,selected='') {
      const select=document.getElementById(selectId);
      if(!select) return '';
      const unique=[...new Set(values.filter(Boolean))];
      select.required=unique.length>0;
      select.innerHTML=unique.length?unique.map(value=>`<option value="${escapeHTML(value)}">${escapeHTML(value)}</option>`).join(''):'<option value="">Not specified in catalogue</option>';
      if(selected&&unique.includes(selected)) select.value=selected;
      return select.value;
    }
    function openCatalogueModal() {
      if(!requireDatabase()) return;
      openModal('Add model to mobile catalogue',`<form id="catalogueForm" class="form-grid" onsubmit="saveCatalogueEntry(event)">
        <div class="field"><label>Brand *</label><select name="brand" required><option value="" disabled selected>Select brand</option>${catalogueBrands.map(brand=>`<option value="${escapeHTML(brand)}">${escapeHTML(brand.toUpperCase())}</option>`).join('')}</select></div>
        <div class="field"><label>Model *</label><input name="model" required placeholder="e.g. Galaxy A55"></div>
        <div class="field"><label>RAM *</label><select name="ram" required><option value="" disabled selected>Select RAM</option>${catalogueRamOptions.map(value=>`<option value="${value}">${value}</option>`).join('')}</select></div>
        <div class="field"><label>ROM / Storage *</label><select name="rom" required><option value="" disabled selected>Select ROM / Storage</option>${catalogueRomOptions.map(value=>`<option value="${value}">${value}</option>`).join('')}</select></div>
        <div class="field full"><div class="hint">This model will be added to the PostgreSQL mobile catalogue.</div></div>
      </form>`,`<button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="document.getElementById('catalogueForm').requestSubmit()">Add to catalogue</button>`);
    }
    async function saveCatalogueEntry(event) {
      event.preventDefault();
      if(!requireDatabase()) return;
      const values=Object.fromEntries(new FormData(event.target).entries());
      const entry={brand:values.brand.trim(),model:values.model.trim(),ram:values.ram.trim(),rom:values.rom.trim()};
      if(!isSupportedCatalogueBrand(entry.brand)) { showToast(`Choose one of these catalogue brands: ${catalogueBrands.join(', ')}.`);return; }
      try {
        const {entries}=await apiRequest('/api/catalogue',{method:'POST',body:JSON.stringify({entry})});
        if(!Array.isArray(entries)) throw new Error('The server returned an invalid mobile catalogue.');
        data.catalogue=[...entries];
        refreshMobileCatalogue();
      } catch(error) {
        if(error.status===409) {
          showToast('This brand, model, RAM and ROM combination is already listed.');
        } else {
          showToast(`Could not save model to the PostgreSQL catalogue: ${error.message}`);
        }
        return;
      }
      closeModal();
      updateCatalogueStatus('Mobile catalogue ready');
      showToast('Model added to database catalogue.');
    }
    function updateStockCatalogueOptions(sourceField='model') {
      const brand=document.getElementById('stockBrand')?.value||'';
      const brandRows=mobileCatalogue.filter(item=>item.brand===brand);
      const previousModel=document.getElementById('stockModel')?.value||'';
      const model=setCatalogueOptions('stockModel',brandRows.map(item=>item.model),previousModel);
      const modelRows=brandRows.filter(item=>item.model===model);
      const currentRam=document.getElementById('stockRam')?.value||'';
      const currentRom=document.getElementById('stockRom')?.value||'';
      if(sourceField==='rom') {
        const rom=setCatalogueOptions('stockRom',modelRows.map(item=>item.rom),currentRom);
        setCatalogueOptions('stockRam',modelRows.filter(item=>item.rom===rom).map(item=>item.ram),currentRam);
      } else {
        const ram=setCatalogueOptions('stockRam',modelRows.map(item=>item.ram),currentRam);
        const configurations=modelRows.filter(item=>item.ram===ram);
        setCatalogueOptions('stockRom',configurations.map(item=>item.rom),currentRom);
      }
    }
    function openStockModal() {
      if(!requireDatabase()) return;
      const catalogueFields=mobileCatalogue.length?`
        <div class="field"><label>Brand *</label><select name="brand" id="stockBrand" required onchange="updateStockCatalogueOptions()">${[...new Set(mobileCatalogue.map(item=>item.brand))].map(brand=>`<option value="${escapeHTML(brand)}">${escapeHTML(brand)}</option>`).join('')}</select></div>
        <div class="field"><label>Model *</label><select name="model" id="stockModel" required onchange="updateStockCatalogueOptions()"></select></div>
        <div class="field"><label>RAM</label><select name="ram" id="stockRam" onchange="updateStockCatalogueOptions('ram')"></select></div>
        <div class="field"><label>ROM / Storage</label><select name="rom" id="stockRom" onchange="updateStockCatalogueOptions('rom')"></select></div>`:` 
        <div class="field"><label>Brand *</label><input name="brand" required placeholder="e.g. Samsung"></div>
        <div class="field"><label>Model *</label><input name="model" required placeholder="e.g. Galaxy S24"></div>
        <div class="field"><label>RAM</label><input name="ram" placeholder="e.g. 8GB"></div>
        <div class="field"><label>ROM / Storage</label><input name="rom" placeholder="e.g. 256GB"></div>`;
      openModal('Add mobile to stock', `<form id="stockForm" class="form-grid" onsubmit="saveStock(event)">
        ${catalogueFields}
        <div class="field full"><label>Colour</label><input name="color" placeholder="e.g. Black"></div>
        <div class="field"><label>Vendor Name</label><input name="vendorName" type="text" maxlength="120" placeholder="Vendor / supplier name"></div>
        <div class="field"><label>IMEI / serial number *</label><input name="imei" required maxlength="32" placeholder="Unique device identifier"></div>
        <div class="field"><label>Date added</label><input name="date" type="date" value="${todayISO()}" required></div>
        <div class="field"><label>Purchase cost (₹) *</label><input name="cost" type="number" min="0" step="0.01" required placeholder="0.00"></div>
        <div class="field"><label>Selling price (₹) *</label><input name="price" type="number" min="0" step="0.01" required placeholder="0.00"></div>
        <div class="field full"><div class="hint">Each phone is tracked by IMEI and removed after billing. Model and RAM/ROM choices are loaded from the database catalogue.</div></div>
      </form>`, '<button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="document.getElementById(\'stockForm\').requestSubmit()">Add to stock</button>');
      if(mobileCatalogue.length) updateStockCatalogueOptions();
    }
    async function saveStock(event) {
      event.preventDefault();
      if(!requireDatabase()) return;
      const f=event.target, v=Object.fromEntries(new FormData(f).entries());
      if(data.stock.some(p=>p.imei.trim().toLowerCase()===v.imei.trim().toLowerCase())) { showToast('A phone with this IMEI is already in stock.'); return; }
      const previous=JSON.parse(JSON.stringify(data));
      data.stock.push({id:'ph-'+Date.now(),brand:v.brand.trim(),model:v.model.trim(),ram:(v.ram||'').trim(),rom:(v.rom||'').trim(),color:(v.color||'').trim(),vendorName:(v.vendorName||'').trim(),imei:v.imei.trim(),date:v.date,cost:Number(v.cost),price:Number(v.price)});
      if(!await save()) { data=previous;renderAll();return; }
      closeModal(); renderAll(); showSaveResult('Mobile added to stock.');
    }
    async function removeStock(id) {
      if(!requireDatabase()) return;
      const phone=data.stock.find(p=>p.id===id); if(!phone) return;
      if(!confirm(`Remove ${phone.brand} ${phone.model} (${phone.imei}) from stock?`)) return;
      const previous=JSON.parse(JSON.stringify(data));
      data.stock=data.stock.filter(p=>p.id!==id);
      if(!await save()) { data=previous;renderAll();return; }
      renderAll(); showSaveResult('Phone removed from stock.');
    }
    function openBilling() {
      if(!requireDatabase()) return;
      const sellableAccessories=data.accessories.filter(item=>Number(item.quantity)>0&&item.status!=='Discontinued');
      if(!data.stock.length&&!sellableAccessories.length) { showToast('Add a phone or accessory to stock before creating a bill.'); navigate('inventory'); return; }
      const options=data.stock.map(p=>`<option value="${escapeHTML(p.id)}">${escapeHTML(p.brand)} ${escapeHTML(p.model)} · ${escapeHTML([p.ram,p.rom].filter(Boolean).join(' / ')||p.color||p.imei)} — ${money(p.price)}</option>`).join('');
      openModal('Create customer bill', `<form id="billingForm" onsubmit="submitBill(event)">
        <div class="form-grid">
          <div class="field"><label>Customer name *</label><input name="name" required maxlength="100" autocomplete="name" placeholder="Customer full name"></div>
          <div class="field"><label>Customer village *</label><input name="village" required maxlength="100" placeholder="Village name"></div>
          <div class="field"><label>Bill date *</label><input name="billDate" type="date" value="${todayISO()}" required></div>
          <div class="field full"><label>Customer address</label><textarea name="address" maxlength="300" autocomplete="street-address" placeholder="Street, area, city, PIN code"></textarea></div>
          <div class="field"><label>Phone / WhatsApp number</label><input name="phone" type="tel" maxlength="24" autocomplete="tel" inputmode="tel" placeholder="e.g. 919876543210"></div>
          <div class="field"><label>Email address</label><input name="email" type="email" maxlength="254" autocomplete="email" placeholder="customer@example.com"></div>
          <div class="field"><label>Payment method</label><select name="paymentMode"><option>Cash</option><option>UPI</option><option>Card</option><option>Bank transfer</option><option>Other</option></select></div>
        </div>
        <div class="bill-section-heading" style="display:flex;align-items:center;justify-content:space-between;margin-top:22px"><strong style="font-size:12px">Select mobile</strong><span class="hint">One bill per phone · IMEI appears on the bill</span></div>
        <div class="bill-items"><table><thead><tr><th>Mobile / IMEI</th><th>Price (₹)</th><th>Discount (₹)</th></tr></thead><tbody id="billItemRows"></tbody></table>${data.stock.length?'':'<div class="empty">No mobile handsets in stock.</div>'}</div>
        <div class="bill-section-heading" style="display:flex;align-items:center;justify-content:space-between;margin-top:22px"><strong style="font-size:12px">Accessories &amp; other products</strong><button class="btn small" type="button" onclick="addAccessoryBillRow()">＋ Add accessory</button></div>
        <div class="field full" style="margin-top:10px"><label>Barcode / SKU scanner</label><input id="accessoryBarcodeInput" autocomplete="off" placeholder="Scan barcode or enter SKU, then press Enter" onkeydown="addAccessoryByBarcode(event)"></div>
        <div class="bill-items"><table><thead><tr><th>Accessory</th><th>Qty</th><th>Unit price (₹)</th><th>Discount (₹)</th></tr></thead><tbody id="accessoryBillItemRows"></tbody></table><div class="hint" id="accessoryAvailabilityNote"></div></div>
        <div class="form-grid" style="align-items:end"><div class="field"><label>Additional discount (₹)</label><input id="billDiscount" type="number" min="0" step="0.01" value="0" oninput="updateBillTotal()"></div><div class="field"><label>Notes (optional)</label><input name="notes" maxlength="300" placeholder="Warranty / payment note"></div></div>
        <div class="bill-total"><div class="total-row"><span>Items subtotal</span><strong id="billSubtotal">${money(0)}</strong></div><div class="total-row"><span>Discount</span><strong id="billDiscountTotal">− ${money(0)}</strong></div><div class="total-row"><span>GST included</span><strong id="billGstTotal">${money(0)}</strong></div><div class="total-row final"><span>Grand total</span><span id="billGrandTotal">${money(0)}</span></div></div>
        <div class="hint" style="margin-top:12px">GST is included in accessory selling prices. Billing removes selected phone units and accessory quantities from available stock.</div>
      </form>`, '<button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="document.getElementById(\'billingForm\').requestSubmit()">Save bill & update stock</button>', true);
      const rows=document.getElementById('billItemRows');
      const rowHTML=phone=>`<tr data-phone="${escapeHTML(phone.id)}"><td><span class="bill-mobile-label">Mobile / IMEI</span><select class="bill-phone" onchange="onBillPhoneChange(this)"><option value="">Select a phone…</option>${options}</select><div class="hint bill-imei" style="margin-top:4px"></div></td><td><span class="bill-mobile-label">Price (₹)</span><input class="bill-price" type="number" min="0" step="0.01" value="0" oninput="updateBillTotal()" style="width:100px"></td><td><span class="bill-mobile-label">Discount (₹)</span><input class="bill-item-discount" type="number" min="0" step="0.01" value="0" oninput="updateBillTotal()" style="width:85px"></td></tr>`;
      rows.innerHTML=data.stock.length?rowHTML(data.stock[0]):'';
      document.getElementById('accessoryAvailabilityNote').textContent=sellableAccessories.length?'Use Add accessory or scan a barcode / SKU to add products to this bill.':'No sellable accessory stock is currently available.';
      translatePage(rows); updateBillTotal();
    }
    function onBillPhoneChange(select) {
      const row=select.closest('tr'); const phone=data.stock.find(p=>p.id===select.value);
      row.querySelector('.bill-price').value=phone?phone.price:0;
      row.querySelector('.bill-imei').textContent=phone?`IMEI: ${phone.imei}`:'';
      updateBillTotal();
    }
    function addAccessoryBillRow(productId='') {
      const available=data.accessories.filter(item=>Number(item.quantity)>0&&item.status!=='Discontinued');
      if(!available.length) { showToast('No sellable accessory stock is available.');return; }
      const container=document.getElementById('accessoryBillItemRows');
      const options=available.map(item=>`<option value="${escapeHTML(item.id)}">${escapeHTML([item.brand,item.name].filter(Boolean).join(' '))} · ${escapeHTML(item.sku)} · ${Number(item.quantity)} available — ${money(item.price)}</option>`).join('');
      const row=document.createElement('tr');
      row.innerHTML=`<td><span class="bill-mobile-label">Accessory</span><select class="bill-accessory" onchange="onBillAccessoryChange(this)"><option value="">Select an accessory…</option>${options}</select><div class="hint bill-accessory-detail"></div></td><td><span class="bill-mobile-label">Qty</span><input class="bill-accessory-qty" type="number" min="1" step="1" value="1" oninput="updateBillTotal()"></td><td><span class="bill-mobile-label">Unit price (₹)</span><input class="bill-accessory-price" type="number" min="0" step="0.01" value="0" oninput="updateBillTotal()"></td><td><span class="bill-mobile-label">Discount (₹)</span><input class="bill-accessory-discount" type="number" min="0" step="0.01" value="0" oninput="updateBillTotal()"></td></tr>`;
      container.appendChild(row);
      if(productId) row.querySelector('.bill-accessory').value=productId;
      onBillAccessoryChange(row.querySelector('.bill-accessory'));
      translatePage(row);
    }
    function onBillAccessoryChange(select) {
      const row=select.closest('tr'),item=data.accessories.find(product=>product.id===select.value);
      row.querySelector('.bill-accessory-price').value=item?item.price:0;
      row.querySelector('.bill-accessory-qty').max=item?item.quantity:1;
      row.querySelector('.bill-accessory-qty').value=1;
      row.querySelector('.bill-accessory-detail').textContent=item?[item.subcategory,item.productType,item.variant,item.compatibleModel&&`Fits ${item.compatibleModel}`,`GST ${Number(item.gstRate||0)}% included`].filter(Boolean).join(' · '):'';
      updateBillTotal();
    }
    function addAccessoryByBarcode(event) {
      if(event.key!=='Enter') return;
      event.preventDefault();
      const input=event.currentTarget,code=input.value.trim().toLowerCase();
      if(!code) return;
      const product=data.accessories.find(item=>Number(item.quantity)>0&&item.status!=='Discontinued'&&[item.barcode,item.sku].some(value=>String(value||'').trim().toLowerCase()===code));
      if(!product) { showToast('No in-stock product matches this barcode or SKU.');return; }
      const row=[...document.querySelectorAll('#accessoryBillItemRows tr')].find(item=>item.querySelector('.bill-accessory').value===product.id);
      if(row) {
        const quantityInput=row.querySelector('.bill-accessory-qty');
        if(Number(quantityInput.value)>=Number(product.quantity)) { showToast('Requested quantity exceeds available stock.');return; }
        quantityInput.value=Number(quantityInput.value)+1;
        updateBillTotal();
      } else addAccessoryBillRow(product.id);
      input.value='';
    }
    function updateBillTotal() {
      const phoneRows=[...document.querySelectorAll('#billItemRows tr')],accessoryRows=[...document.querySelectorAll('#accessoryBillItemRows tr')];
      const roundMoney=value=>Math.round((value+Number.EPSILON)*100)/100;
      const lines=[
        ...phoneRows.map(row=>({price:Number(row.querySelector('.bill-price').value||0),discount:Number(row.querySelector('.bill-item-discount').value||0),gstRate:0})),
        ...accessoryRows.map(row=>{
          const item=data.accessories.find(product=>product.id===row.querySelector('.bill-accessory').value);
          return {price:roundMoney(Number(row.querySelector('.bill-accessory-price').value||0)*Number(row.querySelector('.bill-accessory-qty').value||0)),discount:Number(row.querySelector('.bill-accessory-discount').value||0),gstRate:Number(item?.gstRate||0)};
        })
      ];
      const subtotal=roundMoney(lines.reduce((sum,line)=>sum+line.price,0)),lineDiscount=roundMoney(lines.reduce((sum,line)=>sum+line.discount,0));
      const additionalDiscount=Number(document.getElementById('billDiscount')?.value||0);
      const discount=roundMoney(lineDiscount+additionalDiscount);
      const net=Math.max(0,subtotal-discount);
      const baseNets=lines.map(line=>Math.max(0,line.price-line.discount)),baseNetTotal=baseNets.reduce((sum,value)=>sum+value,0);
      const largestLine=baseNets.length?baseNets.indexOf(Math.max(...baseNets)):-1;
      const discountShares=lines.map((line,index)=>index===largestLine?0:Math.floor((baseNetTotal?additionalDiscount*baseNets[index]/baseNetTotal:0)*100+1e-8)/100);
      if(largestLine>=0) discountShares[largestLine]=roundMoney(additionalDiscount-discountShares.reduce((sum,value)=>sum+value,0));
      const gst=roundMoney(lines.reduce((sum,line,index)=>{
        const netAmount=roundMoney(Math.max(0,line.price-line.discount-discountShares[index]));
        const taxableAmount=line.gstRate?roundMoney(netAmount*100/(100+line.gstRate)):netAmount;
        return sum+(line.gstRate?roundMoney(netAmount-taxableAmount):0);
      },0));
      const sub=document.getElementById('billSubtotal'); if(!sub) return;
      sub.textContent=money(subtotal); document.getElementById('billDiscountTotal').textContent='− '+money(discount); document.getElementById('billGstTotal').textContent=money(gst); document.getElementById('billGrandTotal').textContent=money(net);
    }
    function validateBillingCustomer(name,phone,village) {
      if(!String(name||'').trim()) return 'Enter a customer name.';
      if(!String(village||'').trim()) return 'Enter a customer village.';
      const contact=String(phone||'').trim();
      if(!contact) return '';
      const digits=contact.replace(/\D/g,'');
      return /^\+?[\d\s().-]+$/.test(contact)&&digits.length>=10&&digits.length<=15
        ?'':'Enter a valid phone number (10–15 digits).';
    }
    async function submitBill(event) {
      event.preventDefault();
      if(!requireDatabase()) return;
      const form=event.target, formData=Object.fromEntries(new FormData(form).entries());
      const customerError=validateBillingCustomer(formData.name,formData.phone,formData.village);
      if(customerError) { showToast(customerError);return; }
      const billDate=String(formData.billDate||'');
      const parsedBillDate=new Date(`${billDate}T00:00:00Z`);
      if(!/^\d{4}-\d{2}-\d{2}$/.test(billDate)||Number.isNaN(parsedBillDate.getTime())||parsedBillDate.toISOString().slice(0,10)!==billDate) {
        showToast('Choose a valid bill date.');
        return;
      }
      const phoneRows=[...document.querySelectorAll('#billItemRows tr')],accessoryRows=[...document.querySelectorAll('#accessoryBillItemRows tr')];
      const selectedPhones=phoneRows.map(row=>({id:row.querySelector('.bill-phone').value,price:Number(row.querySelector('.bill-price').value),discount:Number(row.querySelector('.bill-item-discount').value)})).filter(item=>item.id);
      const selectedAccessories=accessoryRows.map(row=>({id:row.querySelector('.bill-accessory').value,quantity:Number(row.querySelector('.bill-accessory-qty').value),price:Number(row.querySelector('.bill-accessory-price').value),discount:Number(row.querySelector('.bill-accessory-discount').value)})).filter(item=>item.id);
      if(!selectedPhones.length&&!selectedAccessories.length) { showToast('Select at least one product for the bill.');return; }
      if(new Set(selectedPhones.map(item=>item.id)).size!==selectedPhones.length) { showToast('Select each phone only once.');return; }
      if(new Set(selectedAccessories.map(item=>item.id)).size!==selectedAccessories.length) { showToast('Select each accessory only once.');return; }
      if(selectedPhones.some(item=>!Number.isFinite(item.price)||item.price<0||!Number.isFinite(item.discount)||item.discount<0)||selectedAccessories.some(item=>!Number.isFinite(item.quantity)||!Number.isInteger(item.quantity)||item.quantity<1||!Number.isFinite(item.price)||item.price<0||!Number.isFinite(item.discount)||item.discount<0)) {
        showToast('Enter valid non-negative prices and discounts.');return;
      }
      if(selectedPhones.some(item=>item.discount>item.price)) { showToast('Item discount cannot exceed its price.');return; }
      const phones=selectedPhones.map(item=>data.stock.find(phone=>phone.id===item.id));
      if(phones.some(phone=>!phone)) { showToast('The selected phone is no longer available. Refresh the bill and try again.');return; }
      const accessories=selectedAccessories.map(selection=>data.accessories.find(item=>item.id===selection.id));
      if(accessories.some(item=>!item||item.status==='Discontinued'||Number(item.quantity)<=0)) { showToast('The selected accessory is no longer available.');return; }
      if(selectedAccessories.some((selection,index)=>selection.quantity>Number(accessories[index].quantity))) { showToast('Accessory quantity exceeds available stock.');return; }
      if(selectedAccessories.some((selection,index)=>selection.discount>selection.price*selection.quantity)) { showToast('Accessory discount cannot exceed its line amount.');return; }
      const additionalDiscount=Number(document.getElementById('billDiscount').value||0);
      if(!Number.isFinite(additionalDiscount)||additionalDiscount<0) { showToast('Enter valid non-negative prices and discounts.');return; }
      const roundMoney=value=>Math.round((value+Number.EPSILON)*100)/100;
      const phoneItems=selectedPhones.map((selection,index)=>{const phone=phones[index];return {itemType:'phone',productId:phone.id,brand:phone.brand,model:phone.model,ram:phone.ram||'',rom:phone.rom||'',color:phone.color||'',imei:phone.imei,quantity:1,unitCost:Number(phone.cost),unitPrice:selection.price,cost:Number(phone.cost),price:selection.price,discount:selection.discount,gstRate:0,gstAmount:0};});
      const accessoryItems=selectedAccessories.map((selection,index)=>{
        const product=accessories[index],linePrice=roundMoney(selection.price*selection.quantity),cost=roundMoney(Number(product.cost)*selection.quantity);
        return {itemType:'accessory',productId:product.id,category:product.category,subcategory:product.subcategory,productType:product.productType,brand:product.brand||'',model:product.name,productName:product.name,compatibleModel:product.compatibleModel||'',variant:product.variant||'',sku:product.sku,barcode:product.barcode||'',ram:'',rom:'',color:product.variant||'',imei:'',quantity:selection.quantity,unitCost:Number(product.cost),unitPrice:selection.price,cost,price:linePrice,discount:selection.discount,gstRate:Number(product.gstRate||0),gstAmount:0};
      });
      const items=[...phoneItems,...accessoryItems],subtotal=roundMoney(items.reduce((sum,item)=>sum+item.price,0));
      const lineDiscount=roundMoney(items.reduce((sum,item)=>sum+item.discount,0)),discount=roundMoney(lineDiscount+additionalDiscount);
      if(discount>subtotal) { showToast('Total discount cannot exceed the subtotal.'); return; }
      const baseNets=items.map(item=>Math.max(0,item.price-item.discount)),baseNetTotal=baseNets.reduce((sum,value)=>sum+value,0);
      const largestLine=baseNets.indexOf(Math.max(...baseNets));
      const additionalDiscountShares=items.map((item,index)=>index===largestLine?0:Math.floor((baseNetTotal?additionalDiscount*baseNets[index]/baseNetTotal:0)*100+1e-8)/100);
      additionalDiscountShares[largestLine]=roundMoney(additionalDiscount-additionalDiscountShares.reduce((sum,value)=>sum+value,0));
      items.forEach((item,index)=>{
        const allocated=additionalDiscountShares[index];
        item.discount=roundMoney(item.discount+allocated);
        item.netAmount=roundMoney(item.price-item.discount);
        const rate=Number(item.gstRate||0);
        item.taxableAmount=rate?roundMoney(item.netAmount*100/(100+rate)):item.netAmount;
        item.gstAmount=rate?roundMoney(item.netAmount-item.taxableAmount):0;
      });
      const total=roundMoney(subtotal-discount),gstTotal=roundMoney(items.reduce((sum,item)=>sum+item.gstAmount,0)),taxableAmount=roundMoney(items.reduce((sum,item)=>sum+item.taxableAmount,0));
      let billId;
      try { billId=nextBillNumber(billDate); }
      catch(error) { showToast(error.message); return; }
      const bill={id:billId,date:billDate,createdAt:new Date().toISOString(),customer:{name:formData.name.trim(),village:formData.village.trim(),address:formData.address.trim(),phone:formData.phone.trim(),email:formData.email.trim()},paymentMode:formData.paymentMode,notes:formData.notes.trim(),items,subtotal,discount,total,gstTotal,taxableAmount};
      const previous=JSON.parse(JSON.stringify(data));
      const phoneIds=new Set(selectedPhones.map(item=>item.id)),accessoryQuantities=new Map(selectedAccessories.map(item=>[item.id,item.quantity]));
      data.stock=data.stock.filter(phone=>!phoneIds.has(phone.id));
      data.accessories=data.accessories.map(item=>accessoryQuantities.has(item.id)?{...item,quantity:Number(item.quantity)-accessoryQuantities.get(item.id)}:item);
      data.bills.push(bill);
      if(!await save()) { data=previous;renderAll();return; }
      closeModal(); renderAll(); viewBill(bill.id); showSaveResult('Bill saved and stock updated.');
    }
    function invoiceHTML(b) {
      const shop=localizedShopIdentity();
      return `<div class="invoice" id="printArea"><div class="invoice-top"><div><div class="invoice-title">${shop.name}</div><div class="invoice-shop-details"><div>${shop.addressLabel} ${shop.address}</div><div>${shop.proprietorLabel} ${shop.proprietor}</div><div>${shop.phoneLabel} ${SHOP_PHONE}</div></div><div style="font-size:10px;color:var(--muted);margin-top:5px">TAX INVOICE / SALES BILL</div></div><div class="invoice-meta"><strong style="color:var(--ink);font-size:12px">${escapeHTML(b.id)}</strong><br>Date: ${dateLabel(b.date)}<br>Payment: ${escapeHTML(b.paymentMode)}</div></div>
        <div class="invoice-customer"><strong>Bill to</strong><br>${escapeHTML(b.customer.name)}${b.customer.village?`<br>Village: ${escapeHTML(b.customer.village)}`:''}${b.customer.address?`<br><span>Address:</span> ${escapeHTML(b.customer.address).replace(/\r?\n/g,'<br>')}`:''}${b.customer.phone?`<br>Phone: ${escapeHTML(b.customer.phone)}`:''}${b.customer.email?`<br>Email: ${escapeHTML(b.customer.email)}`:''}</div>
        <div class="table-wrap invoice-items-wrap"><table class="invoice-items-table"><thead><tr><th>Item</th><th>Details</th><th>Qty</th><th>Unit price</th><th>Discount</th><th>GST included</th><th>Amount</th></tr></thead><tbody>${b.items.map(item=>{
          const itemName=item.productName||[item.brand,item.model].filter(Boolean).join(' ');
          const details=item.itemType==='accessory'?[item.subcategory,item.productType,item.variant,item.compatibleModel&&`Fits ${item.compatibleModel}`,item.sku&&`SKU ${item.sku}`].filter(Boolean).join(' · '):[item.ram,item.rom,item.color,item.imei&&`IMEI ${item.imei}`].filter(Boolean).join(' · ');
          const quantity=Number(item.quantity)||1,unitPrice=Number(item.unitPrice??(Number(item.price)/quantity)),amount=Number(item.netAmount??(Number(item.price)-Number(item.discount)));
          return `<tr><td><strong>${escapeHTML(itemName)}</strong></td><td>${escapeHTML(details||'—')}</td><td>${quantity}</td><td>${money(unitPrice)}</td><td>${money(item.discount)}</td><td>${Number(item.gstRate||0)}% · ${money(item.gstAmount||0)}</td><td><strong>${money(amount)}</strong></td></tr>`;
        }).join('')}</tbody></table></div>
        <div class="bill-total" style="margin-top:14px"><div class="total-row"><span>Subtotal (GST inclusive)</span><strong>${money(b.subtotal)}</strong></div><div class="total-row"><span>Discount</span><strong>− ${money(b.discount)}</strong></div><div class="total-row"><span>Taxable amount</span><strong>${money(b.taxableAmount??b.total)}</strong></div><div class="total-row"><span>GST included</span><strong>${money(b.gstTotal||0)}</strong></div><div class="total-row final"><span>Total paid</span><span>${money(b.total)}</span></div></div>
        ${b.notes?`<div class="invoice-customer"><strong>Note:</strong> ${escapeHTML(b.notes)}</div>`:''}<div class="invoice-note">Thank you for shopping with ${SHOP_NAME}!</div></div>`;
    }
    function viewBill(id) {
      const b=data.bills.find(x=>x.id===id); if(!b) return;
      const actions=`<button class="btn" onclick="closeModal()">Close</button><button class="btn" onclick="printBill('${b.id}')">⎙ Print</button><button class="btn" onclick="downloadBillPdf('${b.id}')">⇩ Download PDF</button><button class="btn primary" onclick="shareBillPdf('${b.id}')">📄 Share PDF</button>`;
      openModal('Bill copy · '+b.id,invoiceHTML(b),actions,true);
    }
    function billShareText(b) {
      const shop=localizedShopIdentity();
      const labels=currentLanguage==='mr'
        ? {date:'दिनांक:',customer:'ग्राहक:',customerVillage:'गाव:',customerAddress:'ग्राहकाचा पत्ता:',total:'एकूण:',payment:'पेमेंट:',thanks:`${shop.name} मधून खरेदी केल्याबद्दल धन्यवाद!`}
        : {date:'Date:',customer:'Customer:',customerVillage:'Village:',customerAddress:'Customer address:',total:'Total:',payment:'Payment:',thanks:`Thank you for shopping with ${shop.name}!`};
      const customerAddress=b.customer.address?`\n${labels.customerAddress} ${b.customer.address}`:'';
      const customerVillage=b.customer.village?`\n${labels.customerVillage} ${b.customer.village}`:'';
      return `${shop.name}\n${shop.addressLabel} ${shop.address}\n${shop.proprietorLabel} ${shop.proprietor}\n${shop.phoneLabel} ${SHOP_PHONE}\n\n${labels.date} ${dateLabel(b.date)}\n${labels.customer} ${b.customer.name}${customerVillage}${customerAddress}\n${b.items.map(item=>`${item.brand} ${item.productName||item.model}${Number(item.quantity)>1?` × ${item.quantity}`:''}${item.imei?` (IMEI ${item.imei})`:item.sku?` (SKU ${item.sku})`:''} — ${money(item.netAmount??(item.price-item.discount))}`).join('\n')}\n${labels.total} ${money(b.total)}\n${labels.payment} ${translateText(b.paymentMode)}\n${labels.thanks}`;
    }
    function billTemplateData(bill) {
      return {
        customerName:bill.customer.name,
        address:[bill.customer.village,bill.customer.address].filter(Boolean).join(', '),
        mobile:bill.customer.phone,
        billNo:bill.id,
        date:bill.date,
        items:bill.items.map(item=>({
          model:item.itemType==='accessory'
            ? [item.brand,item.productName||item.model,item.variant].filter(Boolean).join(' ')
            : [item.brand,item.model,item.ram,item.rom,item.color].filter(Boolean).join(' '),
          imei:item.imei||'',
          qty:item.quantity||1,
          amount:money(item.netAmount??(Number(item.price)-Number(item.discount)))
        })),
        total:money(bill.total)
      };
    }
    async function renderBillTemplate(bill) {
      const frame=document.createElement('iframe');
      frame.title='Bill PDF renderer';
      frame.style.cssText='position:fixed;left:-10000px;top:0;width:800px;height:1200px;border:0';
      const loaded=new Promise((resolve,reject)=>{
        frame.addEventListener('load',resolve,{once:true});
        frame.addEventListener('error',()=>reject(new Error('Could not load the bill template.')),{once:true});
      });
      frame.src='/bill_template.html';
      document.body.appendChild(frame);
      try {
        await loaded;
        const templateWindow=frame.contentWindow;
        if(!templateWindow||typeof templateWindow.setBillData!=='function'||typeof templateWindow.renderBillCanvas!=='function') {
          throw new Error('The bill template is missing its rendering functions.');
        }
        templateWindow.setBillData(billTemplateData(bill));
        if(templateWindow.document.fonts) await templateWindow.document.fonts.ready;
        const images=Array.from(templateWindow.document.images);
        await Promise.all(images.map(image=>{
          if(image.complete) return image.naturalWidth?Promise.resolve():Promise.reject(new Error('Could not load the bill image.'));
          return new Promise((resolve,reject)=>{
            image.addEventListener('load',resolve,{once:true});
            image.addEventListener('error',()=>reject(new Error('Could not load the bill image.')),{once:true});
          });
        }));
        await new Promise(resolve=>templateWindow.requestAnimationFrame(()=>templateWindow.requestAnimationFrame(resolve)));
        return await templateWindow.renderBillCanvas();
      } finally {
        frame.remove();
      }
    }
    async function getBillPdf(bill) {
      const canvas=await renderBillTemplate(bill);
      return window.createBillPdfFromCanvas(canvas);
    }
    async function downloadBillPdf(id) {
      const bill=data.bills.find(item=>item.id===id);
      if(!bill) return;
      try {
        const blob=await getBillPdf(bill);
        const url=URL.createObjectURL(blob),link=document.createElement('a');
        link.href=url;link.download=`${bill.id}.pdf`;link.click();
        setTimeout(()=>URL.revokeObjectURL(url),1000);
        showToast('Bill PDF downloaded.');
      } catch(error) {
        showToast(`Could not create or share bill PDF: ${error.message}`);
      }
    }
    async function shareBillPdf(id) {
      const bill=data.bills.find(item=>item.id===id);
      if(!bill) return;
      try {
        const blob=await getBillPdf(bill);
        const file=new File([blob],`${bill.id}.pdf`,{type:'application/pdf'});
        if(navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})) {
          await navigator.share({
            files:[file],
            title:`${SHOP_NAME} bill ${bill.id}`,
            text:billShareText(bill)
          });
          return;
        }
        const url=URL.createObjectURL(blob),link=document.createElement('a');
        link.href=url;link.download=`${bill.id}.pdf`;link.click();
        setTimeout(()=>URL.revokeObjectURL(url),1000);
        showToast('This device cannot share PDF files. The bill PDF was downloaded instead.');
      } catch(error) {
        if(error.name!=='AbortError') showToast(`Could not create or share bill PDF: ${error.message}`);
      }
    }
    function printBill(id) {
      const bill=data.bills.find(item=>item.id===id);
      if(!bill) return;
      const printWindow=window.open('/bill_template.html','_blank');
      if(!printWindow) { showToast('Allow pop-ups to print the bill.');return; }
      printWindow.addEventListener('load',async()=>{
        try {
          if(typeof printWindow.setBillData!=='function') throw new Error('The bill template could not be initialized.');
          printWindow.setBillData(billTemplateData(bill));
          if(printWindow.document.fonts) await printWindow.document.fonts.ready;
          printWindow.addEventListener('afterprint',()=>printWindow.close(),{once:true});
          printWindow.focus();
          printWindow.print();
        } catch(error) {
          printWindow.close();
          showToast(`Could not print the bill: ${error.message}`);
        }
      },{once:true});
    }
    function openCashModal() {
      if(!requireDatabase()) return;
      openModal('Add daily cash entry',`<form id="cashForm" class="form-grid" onsubmit="saveCashEntry(event)">
        <div class="field"><label>Entry type *</label><select name="type"><option value="in">Cash received (in)</option><option value="out">Cash paid (out)</option></select></div>
        <div class="field"><label>Payment mode</label><select name="mode"><option>Cash</option><option>UPI</option><option>Card</option><option>Bank transfer</option><option>Other</option></select></div>
        <div class="field"><label>Amount (₹) *</label><input name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>
        <div class="field"><label>Date *</label><input name="date" type="date" value="${todayISO()}" required></div>
        <div class="field full"><label>Particulars *</label><input name="note" required placeholder="e.g. Shop rent, accessories sale, supplier payment"></div>
      </form>`,`<button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="document.getElementById('cashForm').requestSubmit()">Save entry</button>`);
    }
    async function saveCashEntry(event) {
      event.preventDefault(); const v=Object.fromEntries(new FormData(event.target).entries());
      if(!requireDatabase()) return;
      const previous=JSON.parse(JSON.stringify(data));
      data.cash.push({id:'cash-'+Date.now(),type:v.type,mode:v.mode,amount:Number(v.amount),date:v.date,note:v.note.trim(),createdAt:new Date().toISOString()});
      if(!await save()) { data=previous;renderAll();return; }
      closeModal();renderAll();showSaveResult('Cash entry recorded.');
    }
    function editOpening() {
      if(!requireDatabase()) return;
      openModal('Set opening cash balance',`<form id="openingForm" class="form-grid" onsubmit="saveOpening(event)"><div class="field full"><label>Opening balance for today (₹)</label><input name="opening" type="number" min="0" step="0.01" value="${data.openingBalance}" required><div class="hint">This value is used as the starting cash balance in today’s cash summary.</div></div></form>`,`<button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="document.getElementById('openingForm').requestSubmit()">Save balance</button>`);
    }
    async function saveOpening(event) { event.preventDefault();if(!requireDatabase())return;const previous=JSON.parse(JSON.stringify(data));data.openingBalance=Number(new FormData(event.target).get('opening'));if(!await save()){data=previous;renderAll();return;}closeModal();renderAll();showSaveResult('Opening balance updated.'); }
    function parseCSV(text) {
      const rows=[]; let row=[], value='', quoted=false;
      for(let i=0;i<text.length;i++){const ch=text[i];if(ch==='"'&&quoted&&text[i+1]==='"'){value+='"';i++;}else if(ch==='"'){quoted=!quoted;}else if(ch===','&&!quoted){row.push(value);value='';}else if((ch==='\n'||ch==='\r')&&!quoted){if(ch==='\r'&&text[i+1]==='\n')i++;row.push(value);if(row.some(x=>x.trim()))rows.push(row);row=[];value='';}else value+=ch;}
      row.push(value);if(row.some(x=>x.trim()))rows.push(row);return rows;
    }
    function importStock(event) {
      if(!requireDatabase()) { event.target.value='';return; }
      const file=event.target.files?.[0]; if(!file)return;
      const reader=new FileReader();
      reader.onload=async()=>{try{
        const rows=parseCSV(String(reader.result||'')); if(rows.length<2)throw new Error('CSV needs a header row and at least one phone.');
        const normalize=s=>s.trim().toLowerCase().replace(/[^a-z0-9]/g,'');
        const headers=rows[0].map(normalize);
        const find=(names)=>headers.findIndex(h=>names.includes(h));
        const ix={brand:find(['brand','make']),model:find(['model','mobilemodel']),ram:find(['ram']),rom:find(['rom','storage']),color:find(['colour','color','variant','specification']),vendorName:find(['vendorname','vendor','supplier']),imei:find(['imei','serial','serialnumber']),cost:find(['cost','purchasecost','buyingprice']),price:find(['price','sellingprice','retailprice']),date:find(['date','dateadded'])};
        const required=['brand','model','imei','cost','price']; const missing=required.filter(k=>ix[k]<0);
        if(missing.length)throw new Error('Missing required CSV columns: '+missing.join(', ')+'.');
        const candidates=rows.slice(1).map((cells,index)=>{
          const get=k=>ix[k]<0?'':String(cells[ix[k]]||'').trim();
          const cost=Number(get('cost').replace(/[₹,\s]/g,'')),price=Number(get('price').replace(/[₹,\s]/g,''));
          if(!get('brand')||!get('model')||!get('imei')||!Number.isFinite(cost)||!Number.isFinite(price)||cost<0||price<0)throw new Error(`Invalid data on CSV row ${index+2}.`);
          return {id:'ph-'+Date.now()+'-'+index,brand:get('brand'),model:get('model'),ram:get('ram'),rom:get('rom'),color:get('color'),vendorName:get('vendorName'),imei:get('imei'),cost,price,date:get('date')||todayISO()};
        });
        const incoming=new Set(); for(const p of candidates){const key=p.imei.toLowerCase();if(incoming.has(key)||data.stock.some(s=>s.imei.toLowerCase()===key))throw new Error(`Duplicate IMEI in import: ${p.imei}.`);incoming.add(key);}
        const previous=JSON.parse(JSON.stringify(data));
        data.stock.push(...candidates);
        if(!await save()) { data=previous;renderAll();return; }
        renderAll();showSaveResult(`${candidates.length} phone${candidates.length===1?'':'s'} imported successfully.`);
      }catch(error){showToast(error.message||'Could not import CSV.');}finally{event.target.value='';}};
      reader.onerror=()=>{showToast('Could not read the selected CSV file.');event.target.value='';};
      reader.readAsText(file);
    }
    function exportStock() {
      const values=[['Brand','Model','RAM','ROM','Colour','Vendor Name','IMEI','Date added','Purchase cost','Selling price'],...data.stock.map(p=>[p.brand,p.model,p.ram||'',p.rom||'',p.color||'',p.vendorName||'',p.imei,p.date,p.cost,p.price])];
      const csv=values.map(row=>row.map(v=>`"${String(v??'').replace(/"/g,'""')}"`).join(',')).join('\\r\\n');
      const blob=new Blob(['\\ufeff'+csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
      a.href=url;a.download='gouri-mobile-stock-'+todayISO()+'.csv';a.click();URL.revokeObjectURL(url);
    }
    function excelColumn(index) {
      let label='';
      while(index>0) { const remainder=(index-1)%26; label=String.fromCharCode(65+remainder)+label; index=Math.floor((index-1)/26); }
      return label;
    }
    function excelWorksheet(rows) {
      const body=rows.map((row,rowIndex)=>`<row r="${rowIndex+1}">${row.map((value,columnIndex)=>{
        const ref=excelColumn(columnIndex+1)+(rowIndex+1);
        if(typeof value==='number'&&Number.isFinite(value)) return `<c r="${ref}"><v>${value}</v></c>`;
        const text=String(value??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'');
        return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${escapeHTML(text)}</t></is></c>`;
      }).join('')}</row>`).join('');
      return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${body}</sheetData></worksheet>`;
    }
    function makeXlsx(sheets) {
      const xmlFiles=[
        {name:'[Content_Types].xml',content:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`},
        {name:'_rels/.rels',content:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'},
        {name:'xl/workbook.xml',content:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((sheet,i)=>`<sheet name="${escapeHTML(sheet.name)}" sheetId="${i+1}"${sheet.hidden?' state="veryHidden"':''} r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`},
        {name:'xl/_rels/workbook.xml.rels',content:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}</Relationships>`},
        ...sheets.map((sheet,i)=>({name:`xl/worksheets/sheet${i+1}.xml`,content:excelWorksheet(sheet.rows)}))
      ];
      const encoder=new TextEncoder(),files=xmlFiles.map(file=>({name:encoder.encode(file.name),body:encoder.encode(file.content)}));
      const crcTable=new Uint32Array(256);
      for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=(c&1)?(0xedb88320^(c>>>1)):(c>>>1);crcTable[n]=c>>>0;}
      const crc32=bytes=>{let crc=0xffffffff;for(const byte of bytes)crc=crcTable[(crc^byte)&0xff]^(crc>>>8);return (crc^0xffffffff)>>>0;};
      const localParts=[],centralParts=[];let offset=0;
      const u16=(view,pos,value)=>view.setUint16(pos,value,true);
      const u32=(view,pos,value)=>view.setUint32(pos,value,true);
      files.forEach(file=>{
        const checksum=crc32(file.body),local=new Uint8Array(30+file.name.length),lv=new DataView(local.buffer);
        u32(lv,0,0x04034b50);u16(lv,4,20);u16(lv,6,0);u16(lv,8,0);u16(lv,10,0);u16(lv,12,0);
        u32(lv,14,checksum);u32(lv,18,file.body.length);u32(lv,22,file.body.length);u16(lv,26,file.name.length);u16(lv,28,0);
        local.set(file.name,30);localParts.push(local,file.body);
        const central=new Uint8Array(46+file.name.length),cv=new DataView(central.buffer);
        u32(cv,0,0x02014b50);u16(cv,4,20);u16(cv,6,20);u16(cv,8,0);u16(cv,10,0);u16(cv,12,0);u16(cv,14,0);
        u32(cv,16,checksum);u32(cv,20,file.body.length);u32(cv,24,file.body.length);u16(cv,28,file.name.length);u16(cv,30,0);u16(cv,32,0);u16(cv,34,0);u16(cv,36,0);u32(cv,38,0);u32(cv,42,offset);
        central.set(file.name,46);centralParts.push(central);
        offset+=local.length+file.body.length;
      });
      const centralSize=centralParts.reduce((sum,part)=>sum+part.length,0),end=new Uint8Array(22),ev=new DataView(end.buffer);
      u32(ev,0,0x06054b50);u16(ev,4,0);u16(ev,6,0);u16(ev,8,files.length);u16(ev,10,files.length);u32(ev,12,centralSize);u32(ev,16,offset);u16(ev,20,0);
      return new Blob([...localParts,...centralParts,end],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
    }
    function encodeBase64(value) {
      const bytes=new TextEncoder().encode(value);let binary='';
      for(let offset=0;offset<bytes.length;offset+=0x8000) binary+=String.fromCharCode(...bytes.subarray(offset,offset+0x8000));
      const encoded=btoa(binary),chunks=[];
      for(let offset=0;offset<encoded.length;offset+=30000) chunks.push([encoded.slice(offset,offset+30000)]);
      return chunks.length?chunks:[['']];
    }
    function excelSheets(source=data) {
      const bills=[['Bill number','Date','Customer','Village','Customer address','Phone','Email','Payment mode','Subtotal','Discount','Taxable amount','GST included','Total','Notes']];
      const billItems=[['Bill number','Date','Customer','Item type','Category','Subcategory','Product type','Brand','Product name / model','Compatible mobile model','RAM','ROM','Colour / variant','SKU','Barcode','IMEI / serial','Quantity','Unit cost','Unit price','Price','Discount','Taxable amount','GST rate','GST included','Line total']];
      source.bills.forEach(b=>{
        bills.push([b.id,b.date,b.customer.name,b.customer.village||'',b.customer.address||'',b.customer.phone,b.customer.email,b.paymentMode,b.subtotal,b.discount,b.taxableAmount??b.total,b.gstTotal||0,b.total,b.notes]);
        b.items.forEach(item=>{
          const accessory=item.itemType==='accessory',quantity=Number(item.quantity)||1;
          billItems.push([b.id,b.date,b.customer.name,accessory?'Accessory':'Mobile phone',item.category||'',item.subcategory||'',item.productType||'',item.brand||'',item.productName||item.model||'',item.compatibleModel||'',item.ram||'',item.rom||'',item.variant||item.color||'',item.sku||'',item.barcode||'',item.imei||'',quantity,item.unitCost??item.cost??'',item.unitPrice??(Number(item.price)/quantity),item.price,item.discount,item.taxableAmount??(Number(item.price)-Number(item.discount)),Number(item.gstRate||0),Number(item.gstAmount||0),item.netAmount??(Number(item.price)-Number(item.discount))]);
        });
      });
      const serialized=JSON.stringify(source);
      return [
        {name:'Mobile Stock',rows:[['Brand','Model','RAM','ROM','Colour','Vendor Name','IMEI / serial','Date added','Purchase cost','Selling price'],...source.stock.map(p=>[p.brand,p.model,p.ram||'',p.rom||'',p.color||'',p.vendorName||'',p.imei,p.date,Number(p.cost),Number(p.price)])]},
        {name:'Mobile Catalogue',rows:[['Brand','Model','RAM','ROM','Network'],...combinedMobileCatalogue(source.catalogue||[]).map(item=>[item.brand,item.model,item.ram,item.rom,item.network||''])]},
        {name:'Accessory Stock',rows:[['Product ID','Category','Subcategory','Product Type','Brand','Product Name','Compatible Mobile Model','Variant','SKU','Barcode','Purchase Price','MRP','Selling Price','GST Rate','Opening Stock','Current Stock','Minimum Stock','Supplier','Warranty (months)','Stock Location','Product Status','Date Added'],...(source.accessories||[]).map(item=>[item.id,item.category,item.subcategory,item.productType,item.brand,item.name,item.compatibleModel,item.variant,item.sku,item.barcode,Number(item.cost),Number(item.mrp),Number(item.price),Number(item.gstRate),Number(item.openingStock),Number(item.quantity),Number(item.minimumStock),item.supplier,item.warrantyMonths,item.location,item.status,item.dateAdded])]},
        {name:'Bills',rows:bills},
        {name:'Bill Items',rows:billItems},
        {name:'Daily Cash',rows:[['Date','Particulars','Type','Payment mode','Amount'],...source.cash.map(c=>[c.date,c.note,c.type==='in'?'Cash in':'Cash out',c.mode,Number(c.amount)])]},
        {name:'Database',hidden:true,rows:[['Gouri Mobile Shop data v1'],...encodeBase64(serialized)]}
      ];
    }
    function reportExcelSheets(source=data) {
      const sortedBills=[...source.bills].sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))||String(a.id||'').localeCompare(String(b.id||'')));
      const salesRows=[['Bill Number','Sale Date','Customer Name','Village','Address','Phone','Email','Payment Mode','Item Quantity','Subtotal','Discount','Taxable Amount','GST Included','Total','Notes'],
        ...sortedBills.map(bill=>{const customer=bill.customer||{};return [bill.id,bill.date,customer.name||'',String(customer.village||'').trim()||'Not specified',customer.address||'',customer.phone||'',customer.email||'',bill.paymentMode||'',(bill.items||[]).reduce((sum,item)=>sum+(Number(item.quantity)||1),0),Number(bill.subtotal)||0,Number(bill.discount)||0,Number(bill.taxableAmount??bill.total)||0,Number(bill.gstTotal)||0,Number(bill.total)||0,bill.notes||''];})];
      const soldRows=[['Sale Date','Bill Number','Customer Name','Village','Phone','Email','Item Type','Category','Subcategory','Product Type','Brand','Product Name / Model','Compatible Mobile Model','RAM','ROM','Colour / Variant','SKU','Barcode','IMEI / Serial','Quantity','Unit Price','Price','Item Discount','Taxable Amount','GST Rate','GST Included','Line Total','Payment Mode']];
      sortedBills.forEach(bill=>{
        const customer=bill.customer||{};
        (bill.items||[]).forEach(item=>{
          const accessory=item.itemType==='accessory',quantity=Number(item.quantity)||1,price=Number(item.price)||0,discount=Number(item.discount)||0;
          soldRows.push([bill.date,bill.id,customer.name||'',String(customer.village||'').trim()||'Not specified',customer.phone||'',customer.email||'',accessory?'Accessory':'Mobile phone',item.category||'',item.subcategory||'',item.productType||'',item.brand||'',item.productName||item.model||'',item.compatibleModel||'',item.ram||'',item.rom||'',item.variant||item.color||'',item.sku||'',item.barcode||'',item.imei||'',quantity,Number(item.unitPrice??(price/quantity))||0,price,discount,Number(item.taxableAmount??(price-discount))||0,Number(item.gstRate)||0,Number(item.gstAmount)||0,Number(item.netAmount??(price-discount))||0,bill.paymentMode||'']);
        });
      });
      const availableRows=[['Date Added','Item Type','Category','Subcategory','Product Type','Brand','Product Name / Model','Vendor Name','Compatible Mobile Model','RAM','ROM','Colour / Variant','SKU','Barcode','IMEI / Serial','Current Quantity','Minimum Stock','Purchase Cost','Selling Price','GST Rate','Product Status'],
        ...[
          ...source.stock.map(phone=>({date:phone.date||'',type:'Mobile phone',category:'Mobile Phones',brand:phone.brand||'',name:phone.model||'',vendorName:phone.vendorName||'',ram:phone.ram||'',rom:phone.rom||'',variant:phone.color||'',imei:phone.imei||'',quantity:1,cost:Number(phone.cost)||0,price:Number(phone.price)||0})),
          ...(source.accessories||[]).map(item=>({date:item.dateAdded||'',type:'Accessory',category:item.category||'',subcategory:item.subcategory||'',productType:item.productType||'',brand:item.brand||'',name:item.name||'',compatibleModel:item.compatibleModel||'',variant:item.variant||'',sku:item.sku||'',barcode:item.barcode||'',quantity:Number(item.quantity)||0,minimumStock:Number(item.minimumStock)||0,cost:Number(item.cost)||0,price:Number(item.price)||0,gstRate:Number(item.gstRate)||0,status:item.status||''}))
        ].sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))||String(a.type||'').localeCompare(String(b.type||''))||String(a.brand||'').localeCompare(String(b.brand||''))||String(a.name||'').localeCompare(String(b.name||'')))
          .map(item=>[item.date,item.type,item.category,item.subcategory||'',item.productType||'',item.brand,item.name,item.vendorName||'',item.compatibleModel||'',item.ram||'',item.rom||'',item.variant||'',item.sku||'',item.barcode||'',item.imei||'',item.quantity,item.minimumStock||0,item.cost,item.price,item.gstRate||0,item.status||''])];
      const normalize=value=>String(value||'').trim().toLowerCase().replace(/\s+/g,' ');
      const customers=new Map();
      sortedBills.forEach(bill=>{
        const customer=bill.customer||{},village=String(customer.village||'').trim()||'Not specified';
        const phone=String(customer.phone||'').replace(/\D/g,''),email=normalize(customer.email);
        const identity=phone?`phone:${phone}`:email?`email:${email}`:`name:${normalize(customer.name)}|address:${normalize(customer.address)}`;
        const key=`${identity}|village:${normalize(village)}`,date=String(bill.date||'');
        let record=customers.get(key);
        if(!record) {
          record={village,name:customer.name||'',phone:customer.phone||'',email:customer.email||'',address:customer.address||'',bills:0,firstDate:date,lastDate:date,total:0};
          customers.set(key,record);
        }
        record.bills++;
        record.total+=Number(bill.total)||0;
        if(date&&(!record.firstDate||date<record.firstDate)) record.firstDate=date;
        if(date>=record.lastDate) {
          record.lastDate=date;
          record.name=customer.name||record.name;
          record.phone=customer.phone||record.phone;
          record.email=customer.email||record.email;
          record.address=customer.address||record.address;
        }
      });
      const customerRows=[['Village','Customer Name','Phone','Email','Address','Bills','First Bill Date','Last Bill Date','Total Billed'],
        ...[...customers.values()].sort((a,b)=>a.village.localeCompare(b.village)||a.name.localeCompare(b.name)).map(customer=>[customer.village,customer.name,customer.phone,customer.email,customer.address,customer.bills,customer.firstDate,customer.lastDate,customer.total])];
      return [
        {name:'All Sales',rows:salesRows},
        {name:'Sold Stock by Date',rows:soldRows},
        {name:'Available Stock by Date',rows:availableRows},
        {name:'Customers by Village',rows:customerRows}
      ];
    }
    function combinedMobileCatalogue(customEntries) {
      const unique=new Map();
      [...customEntries].forEach(item=>{
        const key=catalogueKey(item);
        if(!unique.has(key)) unique.set(key,item);
      });
      return [...unique.values()];
    }
    async function apiRequest(url,options={}) {
      const headers={...(options.headers||{})};
      if(options.body) headers['Content-Type']='application/json';
      if(apiToken) headers.Authorization=`Bearer ${apiToken}`;
      const response=await fetch(`${API_BASE_URL}${url}`,{credentials:'omit',...options,headers});
      let payload={};
      try { payload=await response.json(); }
      catch(error) { throw new Error(`The server returned an invalid response: ${error.message}`); }
      if(!response.ok) {
        if(response.status===401&&url!=='/api/login') {
          apiToken='';
          sessionStorage.removeItem(API_TOKEN_STORAGE_KEY);
        }
        const requestError=new Error(payload.error||`Server request failed (${response.status}).`);
        requestError.status=response.status;
        throw requestError;
      }
      return payload;
    }
    function updateDatabaseStatus(message) {
      document.getElementById('databaseStatus').textContent=translateText(message);
      document.getElementById('databaseButton').textContent=translateText('Refresh database');
    }
    function showDatabaseLogin(message='') {
      const overlay=document.getElementById('databaseLogin');
      if(!overlay) return;
      overlay.hidden=false;
      document.getElementById('databaseLoginError').textContent=message;
      document.getElementById('databasePassword').focus();
    }
    function hideDatabaseLogin() {
      const overlay=document.getElementById('databaseLogin');
      if(overlay) overlay.hidden=true;
      const logout=document.getElementById('databaseLogout');
      if(logout) logout.hidden=false;
    }
    async function loginDatabase(event) {
      event.preventDefault();
      const form=event.target,password=document.getElementById('databasePassword').value;
      try {
        const result=await apiRequest('/api/login',{method:'POST',body:JSON.stringify({password})});
        apiToken=result.token;
        sessionStorage.setItem(API_TOKEN_STORAGE_KEY,apiToken);
        form.reset();
        document.getElementById('databaseLoginError').textContent='';
        await loadPostgresDatabase();
      } catch(error) {
        document.getElementById('databaseLoginError').textContent=error.message;
      }
    }
    async function logoutDatabase() {
      try { await apiRequest('/api/logout',{method:'POST'}); }
      catch(error) { showToast(`Could not log out cleanly: ${error.message}`); }
      apiToken='';
      sessionStorage.removeItem(API_TOKEN_STORAGE_KEY);
      databaseReady=false;
      databaseRevision=0;
      document.getElementById('databaseLogout').hidden=true;
      updateDatabaseStatus('PostgreSQL login required');
      showDatabaseLogin();
    }
    async function loadPostgresDatabase(showError=true) {
      updateDatabaseStatus('Connecting to PostgreSQL database...');
      try {
        const payload=await apiRequest('/api/data');
        data=normalizeDatabaseState({
          ...payload.data,
          bills:Array.isArray(payload.bills)?payload.bills:payload.data.bills
        });
        databaseRevision=payload.revision;
        databaseReady=true;
        refreshMobileCatalogue();
        updateDatabaseStatus('PostgreSQL database ready');
        hideDatabaseLogin();
        renderAll();
        if(currentPage==='inventory') await loadMobileCatalogue(false);
        return true;
      } catch(error) {
        databaseReady=false;
        databaseRevision=0;
        if(error.status===401) {
          updateDatabaseStatus('PostgreSQL login required');
          showDatabaseLogin();
        } else {
          updateDatabaseStatus('PostgreSQL database not connected');
          if(showError) showToast(`Could not connect to the PostgreSQL database: ${error.message}`);
        }
        return false;
      }
    }
    async function syncPostgresDatabase() {
      await loadPostgresDatabase();
    }
    async function initializeDatabase() {
      await loadPostgresDatabase();
    }
    function normalizeDatabaseState(value) {
      if(!value||!Array.isArray(value.stock)||!Array.isArray(value.bills)||!Array.isArray(value.cash)) throw new Error('The backup contains invalid shop data.');
      const normalizeColour = item => {
        const {variant,colour,...record}=item;
        return {...record,color:record.color||colour||variant||''};
      };
      return {
        stock:value.stock.map(normalizeColour),
        accessories:Array.isArray(value.accessories)?value.accessories:[],
        bills:value.bills.map(bill=>({...bill,customer:{...bill.customer,address:bill.customer.address||'',village:bill.customer.village||''},items:Array.isArray(bill.items)?bill.items.map(normalizeColour):bill.items})),
        cash:value.cash,
        catalogue:Array.isArray(value.catalogue)?value.catalogue:[],
        openingBalance:Number(value.openingBalance)||0
      };
    }
    function parseXML(text) {
      const document=new DOMParser().parseFromString(text,'application/xml');
      if(document.getElementsByTagName('parsererror').length) throw new Error('The Excel workbook contains invalid XML.');
      return document;
    }
    async function readZipEntry(bytes,entry) {
      const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
      if(view.getUint32(entry.localOffset,true)!==0x04034b50) throw new Error(`Invalid Excel workbook entry: ${entry.name}`);
      const nameLength=view.getUint16(entry.localOffset+26,true),extraLength=view.getUint16(entry.localOffset+28,true);
      const start=entry.localOffset+30+nameLength+extraLength,compressed=bytes.slice(start,start+entry.compressedSize);
      if(entry.method===0) return compressed;
      if(entry.method===8&&typeof DecompressionStream!=='undefined') {
        const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
        return new Uint8Array(await new Response(stream).arrayBuffer());
      }
      throw new Error('This Excel workbook uses an unsupported compression method. Open and save it from this app, or use an app-generated copy.');
    }
    async function readXlsxSheetRows(file,sheetName) {
      const bytes=new Uint8Array(await file.arrayBuffer()),view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
      let end=-1;
      for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65558);i--) if(view.getUint32(i,true)===0x06054b50){end=i;break;}
      if(end<0) throw new Error('The selected file is not a readable Excel workbook.');
      const count=view.getUint16(end+10,true);let offset=view.getUint32(end+16,true);const entries=new Map(),decoder=new TextDecoder();
      for(let i=0;i<count;i++) {
        if(view.getUint32(offset,true)!==0x02014b50) throw new Error('The Excel workbook ZIP directory is invalid.');
        const nameLength=view.getUint16(offset+28,true),extraLength=view.getUint16(offset+30,true),commentLength=view.getUint16(offset+32,true);
        const name=decoder.decode(bytes.slice(offset+46,offset+46+nameLength));
        entries.set(name,{name,method:view.getUint16(offset+10,true),compressedSize:view.getUint32(offset+20,true),localOffset:view.getUint32(offset+42,true)});
        offset+=46+nameLength+extraLength+commentLength;
      }
      const getXml=async path=>{const entry=entries.get(path);if(!entry) return null;return decoder.decode(await readZipEntry(bytes,entry));};
      const workbookXml=await getXml('xl/workbook.xml'),relationsXml=await getXml('xl/_rels/workbook.xml.rels');
      if(!workbookXml||!relationsXml) throw new Error('The Excel workbook is missing its workbook index.');
      const workbook=parseXML(workbookXml),relations=parseXML(relationsXml),relationshipTargets=new Map();
      Array.from(relations.getElementsByTagName('Relationship')).forEach(relation=>relationshipTargets.set(relation.getAttribute('Id'),relation.getAttribute('Target')));
      const selectedSheet=Array.from(workbook.getElementsByTagName('sheet')).find(sheet=>sheet.getAttribute('name')===sheetName);
      if(!selectedSheet) throw new Error(`The Excel workbook does not contain a "${sheetName}" sheet.`);
      const relationId=selectedSheet.getAttribute('r:id')||selectedSheet.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id');
      const target=relationshipTargets.get(relationId);
      if(!target) throw new Error(`The "${sheetName}" sheet link is invalid.`);
      const targetParts=(target.startsWith('/')?target.slice(1):'xl/'+target).split('/'),normalized=[];
      targetParts.forEach(part=>{if(part==='..')normalized.pop();else if(part&&part!=='.')normalized.push(part);});
      const sheetXml=await getXml(normalized.join('/'));
      if(!sheetXml) throw new Error(`The "${sheetName}" sheet could not be read.`);
      const sharedXml=await getXml('xl/sharedStrings.xml'),sharedStrings=[];
      if(sharedXml) {
        const shared=parseXML(sharedXml);
        Array.from(shared.getElementsByTagName('si')).forEach(item=>sharedStrings.push(Array.from(item.getElementsByTagName('t')).map(node=>node.textContent).join('')));
      }
      const sheet=parseXML(sheetXml),mainNamespace='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
      const rows=Array.from(sheet.getElementsByTagNameNS(mainNamespace,'row')).map(row=>{
        const values=[];
        Array.from(row.getElementsByTagNameNS(mainNamespace,'c')).forEach(cell=>{
          const columnLabel=cell.getAttribute('r').match(/^[A-Z]+/)?.[0];
          if(!columnLabel) throw new Error('The Excel workbook contains a cell without a valid address.');
          let columnIndex=0;
          for(const character of columnLabel) columnIndex=columnIndex*26+character.charCodeAt(0)-64;
          columnIndex--;
          const type=cell.getAttribute('t');
          if(type==='inlineStr') values[columnIndex]=Array.from(cell.getElementsByTagNameNS(mainNamespace,'t')).map(node=>node.textContent).join('');
          else {
            const value=cell.getElementsByTagNameNS(mainNamespace,'v')[0]?.textContent||'';
            values[columnIndex]=type==='s'?(sharedStrings[Number(value)]||''):value;
          }
        });
        return values;
      });
      return rows;
    }
    async function readDatabaseWorkbook(file) {
      const rows=await readXlsxSheetRows(file,'Database');
      const encoded=rows.slice(1).map(row=>row[0]||'').join('');
      if(!encoded) throw new Error('The workbook database sheet is empty or incomplete.');
      const binary=atob(encoded),decoded=new Uint8Array(binary.length);
      for(let i=0;i<binary.length;i++) decoded[i]=binary.charCodeAt(i);
      return normalizeDatabaseState(JSON.parse(new TextDecoder().decode(decoded)));
    }
    function updateCatalogueStatus(message) {
      const status=document.getElementById('catalogueStatus');
      if(status) status.textContent=translateText(message);
    }
    async function loadMobileCatalogue(showResult=true) {
      try {
        const {entries}=await apiRequest('/api/catalogue');
        if(!Array.isArray(entries)) throw new Error('The server returned an invalid mobile catalogue.');
        data.catalogue=entries;
        refreshMobileCatalogue();
        updateCatalogueStatus('Mobile catalogue ready');
        if(showResult) showToast('Model list loaded from the database catalogue.');
        return true;
      } catch(error) {
        updateCatalogueStatus('Catalogue unavailable');
        if(showResult) showToast(`Could not load mobile catalogue: ${error.message}`);
        return false;
      }
    }
    async function importLegacyExcel(event) {
      const input=event.target,file=input.files?.[0];
      if(!file) return;
      try {
        if(!requireDatabase()) return;
        if(data.stock.length||data.accessories.length||data.bills.length||data.cash.length||data.openingBalance) throw new Error('Import is only available when the PostgreSQL database is empty.');
        const imported=await readDatabaseWorkbook(file);
        const previous=data;
        const {entries:previousCatalogue}=await apiRequest('/api/catalogue');
        const {entries:importedCatalogue}=await apiRequest('/api/catalogue',{
          method:'PUT',
          body:JSON.stringify({entries:imported.catalogue})
        });
        data=imported;
        data.catalogue=importedCatalogue;
        refreshMobileCatalogue();
        if(!await save()) {
          data=previous;
          refreshMobileCatalogue();
          try {
            await apiRequest('/api/catalogue',{method:'PUT',body:JSON.stringify({entries:previousCatalogue})});
          } catch(rollbackError) {
            showToast(`Could not restore the previous mobile catalogue: ${rollbackError.message}`);
          }
          renderAll();
          return;
        }
        renderAll();
        showToast(`Imported ${data.stock.length} stock items and ${data.bills.length} bills to the PostgreSQL database.`);
      } catch(error) {
        showToast(`Could not import the Excel backup: ${error.message}`);
      } finally {
        input.value='';
      }
    }
    function downloadXlsxFile(sheets,fileName) {
      const blob=makeXlsx(sheets),url=URL.createObjectURL(blob),link=document.createElement('a');
      link.href=url;link.download=fileName;link.click();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
    }
    function downloadExcel() {
      if(!requireDatabase()) return;
      downloadXlsxFile(excelSheets(),`gouri-mobile-shop-database-copy-${todayISO()}.xlsx`);
      showToast('Excel backup copy downloaded.');
    }
    function downloadReportsExcel() {
      if(!requireDatabase()) return;
      downloadXlsxFile(reportExcelSheets(),`gouri-mobile-shop-reports-${todayISO()}.xlsx`);
      showToast('Reports Excel file downloaded.');
    }
    document.getElementById('todayText').textContent=new Date().toLocaleDateString(formatLocale(),{weekday:'short',day:'numeric',month:'short',year:'numeric'});
    renderAll();
    initializeDatabase();
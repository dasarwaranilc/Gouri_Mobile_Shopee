(function () {
  const PAGE_WIDTH = 1240;
  const PAGE_HEIGHT = 1754;
  const MARGIN = 76;
  const encoder = new TextEncoder();

  function textBytes(value) {
    return encoder.encode(value);
  }

  function joinBytes(parts) {
    const result = new Uint8Array(parts.reduce((size, part) => size + part.length, 0));
    let offset = 0;
    parts.forEach(part => {
      result.set(part, offset);
      offset += part.length;
    });
    return result;
  }

  function createBillPdfFromCanvas(canvas) {
    if (!canvas || typeof canvas.toBlob !== 'function') {
      return Promise.reject(new Error('Could not render the bill template.'));
    }
    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => {
        if (!blob) {
          reject(new Error('Could not render the bill PDF.'));
          return;
        }
        blob.arrayBuffer().then(buffer => {
          const jpeg = new Uint8Array(buffer);
          const pageWidth = (148 * 72 / 25.4).toFixed(3);
          const pageHeight = (202 * 72 / 25.4).toFixed(3);
          const objects = [];
          objects[1] = textBytes('<< /Type /Catalog /Pages 2 0 R >>');
          objects[2] = textBytes('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
          objects[3] = textBytes(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>`);
          const drawing = textBytes(`q\n${pageWidth} 0 0 ${pageHeight} 0 0 cm\n/Im0 Do\nQ\n`);
          objects[4] = joinBytes([
            textBytes(`<< /Length ${drawing.length} >>\nstream\n`),
            drawing,
            textBytes('endstream')
          ]);
          objects[5] = joinBytes([
            textBytes(`<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`),
            jpeg,
            textBytes('\nendstream')
          ]);
          const pdfParts = [textBytes('%PDF-1.4\n')];
          const offsets = [0];
          let offset = pdfParts[0].length;
          objects.slice(1).forEach((body, index) => {
            const object = joinBytes([textBytes(`${index + 1} 0 obj\n`), body, textBytes('\nendobj\n')]);
            offsets.push(offset);
            pdfParts.push(object);
            offset += object.length;
          });
          const xrefOffset = offset;
          let xref = `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
          offsets.slice(1).forEach(objectOffset => {
            xref += `${String(objectOffset).padStart(10, '0')} 00000 n \n`;
          });
          xref += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
          pdfParts.push(textBytes(xref));
          resolve(new Blob(pdfParts, { type: 'application/pdf' }));
        }).catch(reject);
      }, 'image/jpeg', 0.95);
    });
  }

  function wrapText(context, value, maxWidth) {
    const words = String(value || '').split(/\s+/).filter(Boolean);
    const lines = [];
    let line = '';
    words.forEach(word => {
      const candidate = line ? `${line} ${word}` : word;
      if (context.measureText(candidate).width <= maxWidth) {
        line = candidate;
        return;
      }
      if (line) lines.push(line);
      if (context.measureText(word).width <= maxWidth) {
        line = word;
        return;
      }
      let chunk = '';
      Array.from(word).forEach(character => {
        if (chunk && context.measureText(chunk + character).width > maxWidth) {
          lines.push(chunk);
          chunk = character;
        } else {
          chunk += character;
        }
      });
      line = chunk;
    });
    if (line) lines.push(line);
    return lines;
  }

  function createBillPdf(bill, shop, language) {
    let context;

    const labels = language === 'mr'
      ? {
          invoice: 'कर पावती / विक्री बिल', billTo: 'ग्राहक', village: 'गाव',
          address: 'पत्ता', phone: 'फोन', email: 'ईमेल', date: 'दिनांक',
          payment: 'पेमेंट', item: 'वस्तू / तपशील', quantity: 'प्रमाण',
          unitPrice: 'दर', discount: 'सूट', amount: 'रक्कम',
          subtotal: 'उपएकूण', taxable: 'करपात्र रक्कम', gst: 'समाविष्ट GST',
          total: 'एकूण भरले', note: 'शेरा', thanks: 'खरेदी केल्याबद्दल धन्यवाद!'
        }
      : {
          invoice: 'TAX INVOICE / SALES BILL', billTo: 'Bill to', village: 'Village',
          address: 'Address', phone: 'Phone', email: 'Email', date: 'Date',
          payment: 'Payment', item: 'Item / details', quantity: 'Qty',
          unitPrice: 'Unit price', discount: 'Discount', amount: 'Amount',
          subtotal: 'Subtotal (GST inclusive)', taxable: 'Taxable amount',
          gst: 'GST included', total: 'Total paid', note: 'Note',
          thanks: `Thank you for shopping with ${shop.name}!`
        };
    const locale = language === 'mr' ? 'mr-IN' : 'en-IN';
    const formatMoney = value => new Intl.NumberFormat(locale, {
      style: 'currency', currency: 'INR', maximumFractionDigits: 2
    }).format(Number(value) || 0);
    const formatDate = value => value
      ? new Date(value + (value.length === 10 ? 'T12:00:00' : '')).toLocaleDateString(locale, {
          day: '2-digit', month: 'short', year: 'numeric'
        })
      : '—';
    const pages = [];
    let page;
    let y;
    const contentWidth = PAGE_WIDTH - MARGIN * 2;
    const columns = [500, 94, 157, 145, contentWidth - 896];

    function setFont(size, weight) {
      context.font = `${weight || '400'} ${size}px Arial, sans-serif`;
    }

    function drawWrapped(value, x, top, maxWidth, size, color, weight, lineHeight) {
      setFont(size, weight);
      context.fillStyle = color || '#20243a';
      const lines = wrapText(context, value, maxWidth);
      lines.forEach((line, index) => context.fillText(line, x, top + size + index * lineHeight));
      return lines.length * lineHeight;
    }

    function newPage(repeatTableHeader) {
      page = document.createElement('canvas');
      page.width = PAGE_WIDTH;
      page.height = PAGE_HEIGHT;
      context = page.getContext('2d');
      if (!context) throw new Error('This browser cannot create a PDF preview.');
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT);
      pages.push(page);
      context.fillStyle = '#20243a';
      context.textAlign = 'left';
      context.textBaseline = 'alphabetic';
      context.lineWidth = 2;
      y = MARGIN;
      drawWrapped(shop.name, MARGIN, y, contentWidth, 38, '#171b36', '700', 46);
      y += 50;
      [shop.address, `${shop.proprietorLabel} ${shop.proprietor}`, `${shop.phoneLabel} ${shop.phone}`]
        .forEach(line => {
          drawWrapped(line, MARGIN, y, contentWidth, 20, '#50566a', '400', 26);
          y += 27;
        });
      y += 15;
      if (repeatTableHeader) {
        drawTableHeader();
      } else {
        drawWrapped(labels.invoice, MARGIN, y, contentWidth, 22, '#50566a', '700', 28);
        y += 40;
        drawWrapped(`${bill.id}    ${labels.date}: ${formatDate(bill.date)}    ${labels.payment}: ${bill.paymentMode}`,
          MARGIN, y, contentWidth, 22, '#20243a', '700', 30);
        y += 52;
        drawWrapped(labels.billTo, MARGIN, y, contentWidth, 20, '#50566a', '700', 26);
        y += 30;
        [
          bill.customer.name,
          bill.customer.village && `${labels.village}: ${bill.customer.village}`,
          bill.customer.address && `${labels.address}: ${bill.customer.address}`,
          bill.customer.phone && `${labels.phone}: ${bill.customer.phone}`,
          bill.customer.email && `${labels.email}: ${bill.customer.email}`
        ].filter(Boolean).forEach(line => {
          const height = drawWrapped(line, MARGIN, y, contentWidth, 21, '#20243a', '400', 28);
          y += height + 5;
        });
        y += 22;
        drawTableHeader();
      }
    }

    function drawTableHeader() {
      const headerHeight = 48;
      context.fillStyle = '#eef0f6';
      context.fillRect(MARGIN, y, contentWidth, headerHeight);
      context.fillStyle = '#252a45';
      context.textBaseline = 'middle';
      let x = MARGIN;
      [labels.item, labels.quantity, labels.unitPrice, labels.discount, labels.amount]
        .forEach((label, index) => {
          setFont(17, '700');
          context.textAlign = index ? 'right' : 'left';
          context.fillText(label, index ? x + columns[index] - 12 : x + 12, y + headerHeight / 2);
          x += columns[index];
        });
      context.textAlign = 'left';
      context.textBaseline = 'alphabetic';
      y += headerHeight;
    }

    newPage(false);
    bill.items.forEach(item => {
      const name = item.productName || [item.brand, item.model].filter(Boolean).join(' ');
      const details = item.itemType === 'accessory'
        ? [item.subcategory, item.productType, item.variant, item.compatibleModel && `Fits ${item.compatibleModel}`,
            item.sku && `SKU ${item.sku}`, Number(item.gstRate) && `GST ${item.gstRate}% included ${formatMoney(item.gstAmount)}`]
            .filter(Boolean).join(' · ')
        : [item.ram, item.rom, item.color, item.imei && `IMEI ${item.imei}`].filter(Boolean).join(' · ');
      setFont(19, '700');
      const nameLines = wrapText(context, name, columns[0] - 28);
      setFont(16, '400');
      const detailLines = wrapText(context, details || '—', columns[0] - 28);
      const rowHeight = Math.max(62, nameLines.length * 25 + detailLines.length * 21 + 24);
      if (y + rowHeight > PAGE_HEIGHT - MARGIN) {
        newPage(true);
      }
      const rowTop = y;
      const itemX = MARGIN + 12;
      drawWrapped(name, itemX, rowTop + 8, columns[0] - 28, 19, '#20243a', '700', 25);
      drawWrapped(details || '—', itemX, rowTop + 12 + nameLines.length * 25,
        columns[0] - 28, 16, '#62687a', '400', 21);
      const quantity = Number(item.quantity) || 1;
      const unitPrice = Number(item.unitPrice ?? (Number(item.price) / quantity));
      const amount = Number(item.netAmount ?? (Number(item.price) - Number(item.discount)));
      const values = [String(quantity), formatMoney(unitPrice), formatMoney(item.discount), formatMoney(amount)];
      let x = MARGIN + columns[0];
      values.forEach((value, index) => {
        setFont(17, index === values.length - 1 ? '700' : '400');
        context.textAlign = 'right';
        context.fillStyle = '#20243a';
        context.fillText(value, x + columns[index + 1] - 12, rowTop + 34);
        x += columns[index + 1];
      });
      context.textAlign = 'left';
      y += rowHeight;
      context.strokeStyle = '#e2e4eb';
      context.beginPath();
      context.moveTo(MARGIN, y);
      context.lineTo(PAGE_WIDTH - MARGIN, y);
      context.stroke();
    });

    const summaryRows = [
      [labels.subtotal, formatMoney(bill.subtotal)],
      [labels.taxable, formatMoney(bill.taxableAmount ?? bill.total)],
      [labels.gst, formatMoney(bill.gstTotal || 0)],
      [labels.total, formatMoney(bill.total)]
    ];
    if (Number(bill.discount)) summaryRows.splice(1, 0, [labels.discount, `− ${formatMoney(bill.discount)}`]);
    setFont(19, '400');
    const noteHeight = bill.notes ? 14 + wrapText(context, `${labels.note}: ${bill.notes}`, contentWidth).length * 26 : 0;
    const summaryHeight = 24 + summaryRows.length * 42 + noteHeight + 50;
    if (y + summaryHeight > PAGE_HEIGHT - MARGIN) newPage(true);
    y += 24;
    summaryRows.forEach(([label, amount]) => {
      const isTotal = label === labels.total;
      setFont(isTotal ? 23 : 19, isTotal ? '700' : '400');
      context.fillStyle = isTotal ? '#171b36' : '#50566a';
      context.fillText(label, PAGE_WIDTH - MARGIN - 410, y + 25);
      context.textAlign = 'right';
      context.fillText(amount, PAGE_WIDTH - MARGIN, y + 25);
      context.textAlign = 'left';
      y += 42;
    });
    if (bill.notes) {
      y += 14;
      drawWrapped(`${labels.note}: ${bill.notes}`, MARGIN, y, contentWidth, 19, '#50566a', '400', 26);
    }
    drawWrapped(labels.thanks, MARGIN, PAGE_HEIGHT - MARGIN - 35, contentWidth, 18, '#50566a', '400', 24);

    return Promise.all(pages.map(pageCanvas => new Promise((resolve, reject) => {
      pageCanvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Could not render a bill PDF page.')), 'image/jpeg', 0.92);
    }))).then(async pageBlobs => {
      const jpegPages = await Promise.all(pageBlobs.map(blob => blob.arrayBuffer().then(buffer => new Uint8Array(buffer))));
      const objects = [];
      const pageIds = [];
      objects[1] = textBytes('<< /Type /Catalog /Pages 2 0 R >>');
      const pageObjectIds = jpegPages.map((_, index) => {
        const pageId = 3 + index * 3;
        pageIds.push(`${pageId} 0 R`);
        return pageId;
      });
      objects[2] = textBytes(`<< /Type /Pages /Kids [${pageIds.join(' ')}] /Count ${pageIds.length} >>`);
      jpegPages.forEach((jpeg, index) => {
        const pageId = pageObjectIds[index];
        const contentId = pageId + 1;
        const imageId = pageId + 2;
        objects[pageId] = textBytes(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>`);
        const drawing = textBytes('q\n595.28 0 0 841.89 0 0 cm\n/Im0 Do\nQ\n');
        objects[contentId] = joinBytes([
          textBytes(`<< /Length ${drawing.length} >>\nstream\n`),
          drawing,
          textBytes('endstream')
        ]);
        objects[imageId] = joinBytes([
          textBytes(`<< /Type /XObject /Subtype /Image /Width ${PAGE_WIDTH} /Height ${PAGE_HEIGHT} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`),
          jpeg,
          textBytes('\nendstream')
        ]);
      });
      const pdfParts = [textBytes('%PDF-1.4\n')];
      const offsets = [0];
      let offset = pdfParts[0].length;
      objects.slice(1).forEach((body, index) => {
        const object = joinBytes([textBytes(`${index + 1} 0 obj\n`), body, textBytes('\nendobj\n')]);
        offsets.push(offset);
        pdfParts.push(object);
        offset += object.length;
      });
      const xrefOffset = offset;
      let xref = `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
      offsets.slice(1).forEach(objectOffset => {
        xref += `${String(objectOffset).padStart(10, '0')} 00000 n \n`;
      });
      xref += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
      pdfParts.push(textBytes(xref));
      return new Blob(pdfParts, { type: 'application/pdf' });
    });
  }

  window.createBillPdf = createBillPdf;
  window.createBillPdfFromCanvas = createBillPdfFromCanvas;
})();

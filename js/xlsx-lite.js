/* OVIX · generador mínimo de archivos .xlsx (celdas con formato, combinadas, filtro y logo).
   Necesita JSZip (js/jszip.min.js). Uso: ovixXlsx.build(spec) -> Promise<Blob> */
(function (root) {
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var colName = function (i) { var s = ''; i++; while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };

  function Styles() {
    this.fonts = ['<font><sz val="11"/><color rgb="FF1B2A3A"/><name val="Calibri"/><family val="2"/></font>'];
    this.fills = ['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>'];
    this.borders = ['<border><left/><right/><top/><bottom/><diagonal/></border>'];
    this.numFmts = []; this.xfs = ['<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'];
    this.cache = {};
  }
  Styles.prototype.idx = function (list, xml) { var i = list.indexOf(xml); if (i < 0) { list.push(xml); i = list.length - 1; } return i; };
  Styles.prototype.get = function (o) {
    if (!o) return 0;
    var key = JSON.stringify(o); if (this.cache[key] !== undefined) return this.cache[key];
    var font = '<font>' + (o.b ? '<b/>' : '') + (o.i ? '<i/>' : '') + '<sz val="' + (o.sz || 11) + '"/><color rgb="FF' + (o.color || '1B2A3A') + '"/><name val="Calibri"/><family val="2"/></font>';
    var fill = o.fill ? '<fill><patternFill patternType="solid"><fgColor rgb="FF' + o.fill + '"/><bgColor indexed="64"/></patternFill></fill>' : null;
    var bd = '<border><left/><right/><top/><bottom/><diagonal/></border>';
    if (o.bd) {
      var side = function (n, c) { return c ? '<' + n + ' style="thin"><color rgb="FF' + c + '"/></' + n + '>' : '<' + n + '/>'; };
      var all = o.bd.all;
      bd = '<border>' + side('left', o.bd.left || all) + side('right', o.bd.right || all) + side('top', o.bd.top || all) + side('bottom', o.bd.bottom || all) + '<diagonal/></border>';
    }
    var numFmtId = 0;
    if (o.fmt) {
      var builtin = { '0': 1, '0%': 9, '0.00%': 10, '#,##0': 3 };
      if (builtin[o.fmt]) numFmtId = builtin[o.fmt];
      else { var k = this.numFmts.indexOf(o.fmt); if (k < 0) { this.numFmts.push(o.fmt); k = this.numFmts.length - 1; } numFmtId = 164 + k; }
    }
    var al = '';
    if (o.h || o.v || o.wrap || o.indent) al = '<alignment' + (o.h ? ' horizontal="' + o.h + '"' : '') + ' vertical="' + (o.v || 'center') + '"' + (o.wrap ? ' wrapText="1"' : '') + (o.indent ? ' indent="' + o.indent + '"' : '') + '/>';
    var xf = '<xf numFmtId="' + numFmtId + '" fontId="' + this.idx(this.fonts, font) + '" fillId="' + (fill ? this.idx(this.fills, fill) : 0) + '" borderId="' + this.idx(this.borders, bd) + '" xfId="0"' +
      (numFmtId ? ' applyNumberFormat="1"' : '') + ' applyFont="1"' + (fill ? ' applyFill="1"' : '') + ' applyBorder="1"' + (al ? ' applyAlignment="1">' + al + '</xf>' : '/>');
    var i = this.xfs.length; this.xfs.push(xf); this.cache[key] = i; return i;
  };
  Styles.prototype.xml = function () {
    var nf = this.numFmts.length ? '<numFmts count="' + this.numFmts.length + '">' + this.numFmts.map(function (f, i) { return '<numFmt numFmtId="' + (164 + i) + '" formatCode="' + esc(f) + '"/>'; }).join('') + '</numFmts>' : '';
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' + nf +
      '<fonts count="' + this.fonts.length + '">' + this.fonts.join('') + '</fonts>' +
      '<fills count="' + this.fills.length + '">' + this.fills.join('') + '</fills>' +
      '<borders count="' + this.borders.length + '">' + this.borders.join('') + '</borders>' +
      '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
      '<cellXfs count="' + this.xfs.length + '">' + this.xfs.join('') + '</cellXfs>' +
      '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
  };

  /* spec: { sheetName, cols:[ancho...], rows:[ null | {h, cells:[{c, v, f, s}]} ], merges:['B1:E1'],
             autoFilter:'A13:E20', image:{png:Uint8Array, row, col, offX, offY, w, h}, landscape } */
  function build(spec) {
    var JSZip = root.JSZip || (typeof require === 'function' ? require('jszip') : null);
    var st = new Styles();
    var maxCol = 0, rowsXml = '';
    spec.rows.forEach(function (r, ri) {
      var n = ri + 1;
      if (!r) { return; }
      var cells = (r.cells || []).slice().sort(function (a, b) { return a.c - b.c; });
      var cx = cells.map(function (c) {
        if (c.c > maxCol) maxCol = c.c;
        var ref = colName(c.c) + n, s = st.get(c.s), a = ' r="' + ref + '"' + (s ? ' s="' + s + '"' : '');
        if (c.f !== undefined) return '<c' + a + '><f>' + esc(c.f) + '</f><v>' + c.v + '</v></c>';
        if (c.v === null || c.v === undefined || c.v === '') return '<c' + a + '/>';
        if (typeof c.v === 'number') return '<c' + a + '><v>' + c.v + '</v></c>';
        return '<c' + a + ' t="inlineStr"><is><t xml:space="preserve">' + esc(c.v) + '</t></is></c>';
      }).join('');
      rowsXml += '<row r="' + n + '"' + (r.h ? ' ht="' + r.h + '" customHeight="1"' : '') + '>' + cx + '</row>';
    });
    var lastRow = spec.rows.length, dim = 'A1:' + colName(Math.max(maxCol, spec.cols.length - 1)) + lastRow;
    var sheet = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="' + dim + '"/>' +
      '<sheetViews><sheetView showGridLines="0" workbookViewId="0"/></sheetViews><sheetFormatPr defaultRowHeight="16"/>' +
      '<cols>' + spec.cols.map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols>' +
      '<sheetData>' + rowsXml + '</sheetData>' +
      (spec.autoFilter ? '<autoFilter ref="' + spec.autoFilter + '"/>' : '') +
      ((spec.merges && spec.merges.length) ? '<mergeCells count="' + spec.merges.length + '">' + spec.merges.map(function (m) { return '<mergeCell ref="' + m + '"/>'; }).join('') + '</mergeCells>' : '') +
      '<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/>' +
      '<pageSetup paperSize="9" orientation="' + (spec.landscape ? 'landscape' : 'portrait') + '" fitToWidth="1" fitToHeight="0"/>' +
      (spec.image ? '<drawing r:id="rId1"/>' : '') + '</worksheet>';

    var name = esc(spec.sheetName || 'Hoja1');
    var zip = new JSZip();
    zip.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>' +
      '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
      (spec.image ? '<Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>' : '') + '</Types>');
    zip.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>');
    zip.file('xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView/></bookViews><sheets><sheet name="' + name + '" sheetId="1" r:id="rId1"/></sheets>' +
      (spec.autoFilter ? '<definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">\'' + name + '\'!' + spec.autoFilter.replace(/([A-Z]+)(\d+)/g, '$$$1$$$2') + '</definedName></definedNames>' : '') + '</workbook>');
    zip.file('xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>');
    zip.file('xl/styles.xml', st.xml());
    zip.file('xl/worksheets/sheet1.xml', sheet);
    if (spec.image) {
      var im = spec.image, E = 9525;
      zip.file('xl/worksheets/_rels/sheet1.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing1.xml"/></Relationships>');
      zip.file('xl/drawings/_rels/drawing1.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/logo.png"/></Relationships>');
      zip.file('xl/drawings/drawing1.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
        '<xdr:oneCellAnchor><xdr:from><xdr:col>' + (im.col || 0) + '</xdr:col><xdr:colOff>' + Math.round((im.offX || 0) * E) + '</xdr:colOff><xdr:row>' + (im.row || 0) + '</xdr:row><xdr:rowOff>' + Math.round((im.offY || 0) * E) + '</xdr:rowOff></xdr:from>' +
        '<xdr:ext cx="' + Math.round(im.w * E) + '" cy="' + Math.round(im.h * E) + '"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="2" name="Logo OVIX" descr="OVIX"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr>' +
        '<xdr:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + Math.round(im.w * E) + '" cy="' + Math.round(im.h * E) + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor></xdr:wsDr>');
      zip.file('xl/media/logo.png', im.png);
    }
    return zip.generateAsync({ type: typeof Blob !== 'undefined' ? 'blob' : 'nodebuffer', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', compression: 'DEFLATE' });
  }

  // Convierte el logo SVG en PNG (para incrustarlo en el Excel)
  function logoPng(url, w) {
    return fetch(url).then(function (r) { return r.text(); }).then(function (svg) {
      var m = svg.match(/viewBox="[\d.\s-]+ ([\d.]+) ([\d.]+)"/), vw = m ? +m[1] : 508, vh = m ? +m[2] : 147, h = Math.round(w * vh / vw);
      svg = svg.replace(/<svg /, '<svg width="' + w + '" height="' + h + '" ');
      var blobUrl = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
      return new Promise(function (ok, fail) {
        var img = new Image(); img.onload = function () {
          var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h);
          URL.revokeObjectURL(blobUrl);
          c.toBlob(function (b) { b.arrayBuffer().then(function (buf) { ok({ png: new Uint8Array(buf), w: w, h: h }); }); }, 'image/png');
        }; img.onerror = fail; img.src = blobUrl;
      });
    });
  }

  root.ovixXlsx = { build: build, logoPng: logoPng, colName: colName };
  if (typeof module !== 'undefined') module.exports = root.ovixXlsx;
})(typeof window !== 'undefined' ? window : globalThis);

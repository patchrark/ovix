/* OVIX · arma el Excel del Resumen (encabezado con logo, indicadores y tabla por zona) */
(function (root) {
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var fecha = function (d) { return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); };

  function spec(o) {
    var D = o.D, zones = o.zones, lvlText = o.lvlText, now = o.now || new Date();
    var INK = '1B2A3A', BLUE = '2B5A8A', LINE = 'D5DAE1', SOFT = 'F3F4F7', GRAY = '5D6B7C';
    var lv = {
      crit: { fill: 'FDE8E8', color: 'C62F2F' }, alto: { fill: 'FEEEDD', color: 'C2570C' },
      medio: { fill: 'FFF4CC', color: 'A87A00' }, bajo: { fill: 'E3F4EA', color: '2F855A' }
    };
    var rows = [], merges = [];
    var put = function (r, cells, h) { rows[r - 1] = { h: h, cells: cells }; };

    // Encabezado: logo + título + fechas
    put(1, [{ c: 1, v: 'Resumen de vigilancia · Lima Este', s: { b: 1, sz: 18, color: INK, v: 'center' } }], 30);
    put(2, [{ c: 1, v: 'Semana epidemiológica 43 · del 25/10/2026 al 31/10/2026', s: { sz: 11, color: INK } }], 20);
    put(3, [{ c: 1, v: 'Generado el ' + fecha(now) + ' a las ' + pad(now.getHours()) + ':' + pad(now.getMinutes()) + ' · Datos de demostración, no son datos oficiales', s: { i: 1, sz: 9, color: GRAY } }], 20);
    merges.push('B1:E1', 'B2:E2', 'B3:E3', 'A1:A3');
    put(4, [0, 1, 2, 3, 4].map(function (c) { return { c: c, v: null, s: { fill: BLUE } }; }), 5);
    put(5, [], 12);

    // Indicadores
    put(6, [{ c: 0, v: 'Indicadores', s: { b: 1, sz: 12, color: BLUE } }], 22);
    var S = D.stats();
    var kpis = [['Ovitrampas en la red', S.red], ['Huevos detectados hoy', S.hoy], ['Temperatura promedio (' + S.nOk + ' operativas)', S.temp.toFixed(1) + ' °C'], ['Humedad relativa promedio', Math.round(S.hr) + ' %']];
    kpis.forEach(function (k, i) {
      var r = 7 + i;
      put(r, [
        { c: 0, v: k[0], s: { fill: SOFT, bd: { all: LINE }, indent: 1 } },
        { c: 1, v: k[1], s: { b: 1, sz: 12, bd: { all: LINE }, h: 'left', indent: 1 } },
        { c: 2, v: null, s: { bd: { all: LINE } } }
      ], 22);
      merges.push('B' + r + ':C' + r);
    });
    put(11, [], 14);

    // Tabla por zona
    put(12, [{ c: 0, v: 'Huevos por zona · últimos 7 días', s: { b: 1, sz: 12, color: BLUE } }], 22);
    var head = { b: 1, color: 'FFFFFF', fill: BLUE, h: 'center', wrap: 1, bd: { all: BLUE } };
    put(13, [
      { c: 0, v: 'Zona', s: Object.assign({}, head, { h: 'left', indent: 1 }) },
      { c: 1, v: 'Huevos (7 d)', s: head }, { c: 2, v: 'Nivel de riesgo', s: head },
      { c: 3, v: 'Ovitrampas', s: head }, { c: 4, v: '% del total', s: head }
    ], 26);
    var total = zones.reduce(function (s, z) { return s + z.eggs; }, 0);
    var first = 14, last = first + zones.length - 1, totalRow = last + 1;
    zones.forEach(function (z, i) {
      var r = first + i, c = lv[z.level], n = D.OVITRAMPAS.filter(function (x) { return x.district === z.name; }).length;
      var b = { all: LINE };
      put(r, [
        { c: 0, v: z.name, s: { bd: b, indent: 1 } },
        { c: 1, v: z.eggs, s: { bd: b, h: 'center', b: 1, fmt: '0' } },
        { c: 2, v: lvlText[z.level], s: { bd: b, h: 'center', b: 1, fill: c.fill, color: c.color } },
        { c: 3, v: n, s: { bd: b, h: 'center', fmt: '0' } },
        { c: 4, f: 'B' + r + '/$B$' + totalRow, v: z.eggs / total, s: { bd: b, h: 'center', fmt: '0.0%' } }
      ], 22);
    });
    var tb = { left: LINE, right: LINE, bottom: LINE, top: BLUE };
    var nTotal = D.OVITRAMPAS.length;
    put(totalRow, [
      { c: 0, v: 'Total', s: { b: 1, fill: SOFT, bd: tb, indent: 1 } },
      { c: 1, f: 'SUM(B' + first + ':B' + last + ')', v: total, s: { b: 1, fill: SOFT, bd: tb, h: 'center', fmt: '0' } },
      { c: 2, v: null, s: { fill: SOFT, bd: tb } },
      { c: 3, f: 'SUM(D' + first + ':D' + last + ')', v: nTotal, s: { b: 1, fill: SOFT, bd: tb, h: 'center', fmt: '0' } },
      { c: 4, f: 'SUM(E' + first + ':E' + last + ')', v: 1, s: { b: 1, fill: SOFT, bd: tb, h: 'center', fmt: '0.0%' } }
    ], 24);
    var T = D.THR;
    put(totalRow + 2, [{ c: 0, v: 'Niveles según umbrales de riesgo: Crítico ≥ ' + T.crit + ' · Alto ' + T.altoMin + '–' + (T.crit - 1) + ' · Moderado ' + T.medioMin + '–' + (T.altoMin - 1) + ' · Bajo < ' + T.medioMin + ' huevos por distrito en 7 días.', s: { i: 1, sz: 9, color: GRAY } }], 16);
    put(totalRow + 3, [{ c: 0, v: 'Fuente: OVIX · Sistema de Vigilancia Entomológica · Lima Este', s: { i: 1, sz: 9, color: GRAY } }], 16);

    return {
      sheetName: 'Resumen', cols: [30, 16, 18, 14, 14], rows: rows, merges: merges,
      autoFilter: 'A13:E' + last,
      image: o.logo ? { png: o.logo.png, row: 0, col: 0, offX: 8, offY: 14, w: 190, h: Math.round(190 * o.logo.h / o.logo.w) } : null
    };
  }
  root.ovixResumenSpec = spec;
  if (typeof module !== 'undefined') module.exports = spec;
})(typeof window !== 'undefined' ? window : globalThis);

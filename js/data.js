/* OVIX · datos de demostración (todo es simulado) */
(function () {
  const LEVELS = { crit: 'Crítico', alto: 'Alto', medio: 'Medio', bajo: 'Bajo' };

  // Distritos de Lima Este
  const DISTRICTS = {
    'El Agustino':          { level: 'crit',  total: 89, center: [-12.0430, -76.9990] },
    'Ate':                  { level: 'crit',  total: 95, center: [-12.0260, -76.9180] },
    'Santa Anita':          { level: 'alto',  total: 68, center: [-12.0450, -76.9690] },
    'Chosica':              { level: 'medio', total: 50, center: [-11.9380, -76.6990] },
    'San Juan de Lurigancho': { level: 'medio', total: 45, center: [-12.0010, -77.0080] },
    'Chaclacayo':           { level: 'bajo',  total: 30, center: [-11.9760, -76.7710] },
    'Pachacamac':           { level: 'bajo',  total: 20, center: [-12.2300, -76.8650] }
  };

  // Umbrales de riesgo (se editan en Configuración y se guardan en el navegador)
  function thresholds() {
    let t = { crit: 70, altoMin: 50, medioMin: 25 };
    try {
      const s = JSON.parse(localStorage.getItem('ovixThr') || 'null');
      if (s && s.crit > s.altoMin && s.altoMin > s.medioMin && s.medioMin > 0) t = s;
    } catch (e) {}
    return t;
  }
  const THR = thresholds();
  const levelFor = n => n >= THR.crit ? 'crit' : n >= THR.altoMin ? 'alto' : n >= THR.medioMin ? 'medio' : 'bajo';
  // El nivel de cada distrito sale de sus huevos y de los umbrales (no está escrito a mano)
  Object.keys(DISTRICTS).forEach(k => { DISTRICTS[k].level = levelFor(DISTRICTS[k].total); });

  // Las 12 primeras filas son las del diseño; el resto se genera de forma estable
  const base = [
    ['OVIX-0001', 'El Agustino', 'Condominio Robles 04', 'ok', '31/10 10:05', 41, 25.4, 78],
    ['OVIX-0002', 'El Agustino', 'Policlínico Municipal 111', 'ok', '31/10 10:07', 30, 25.4, 75],
    ['OVIX-0003', 'El Agustino', 'Mercado La Corporación 102', 'ok', '31/10 10:09', 18, 26.4, 78],
    ['OVIX-0004', 'Ate', 'Huaycán Sector 03', 'ok', '31/10 10:04', 34, 25.4, 78],
    ['OVIX-0005', 'Ate', 'Vitarte Centro', 'ok', '31/10 10:06', 31, 26.1, 74],
    ['OVIX-0006', 'Ate', 'Salamanca', 'ok', '31/10 10:08', 30, 24.8, 70],
    ['OVIX-0007', 'Santa Anita', 'Mercado de Productores', 'ok', '31/10 10:05', 22, 26.2, 72],
    ['OVIX-0008', 'Santa Anita', 'Parque Ecológico', 'mant', '29/10 10:06', 21, 26.0, 73],
    ['OVIX-0009', 'Santa Anita', 'Universal 2.ª etapa', 'ok', '31/10 10:07', 19, 25.9, 71],
    ['OVIX-0010', 'Chosica', 'Plaza de Armas', 'sin', '30/10 10:05', 15, 27.3, 62],
    ['OVIX-0011', 'Chosica', 'Moyopampa', 'ok', '31/10 10:06', 13, 27.0, 63],
    ['OVIX-0012', 'Chosica', 'San Antonio', 'ok', '31/10 10:08', 12, 26.8, 64]
  ];

  const extraPlaces = {
    'Ate': ['Ceres', 'Santa Clara', 'La Estrella', 'Mayorazgo', 'Los Ficus', 'Valdiviezo', 'Gloria Alta', 'Alameda del Corregidor'],
    'Santa Anita': ['Los Ficus', 'Colectora', 'Ramiro Prialé', 'Parque Zonal', 'Cooperativa Universal', 'Mercado Santa Anita'],
    'Chosica': ['Ricardo Palma', 'Carapongo', 'Chaclacayo Norte', 'Los Cóndores', 'Jicamarca'],
    'San Juan de Lurigancho': ['Canto Grande', 'Zárate', 'Campoy', 'Mariscal Cáceres', 'Bayóvar', 'Huanta', 'Las Flores', 'Caja de Agua'],
    'Chaclacayo': ['Plaza Central', 'Santa Rosa', 'Los Álamos', 'Cdra. 5 Av. Lima', 'Parque Zonal', 'Mercado Municipal'],
    'Pachacamac': ['Manchay Alto', 'Cardal', 'Lurín Norte', 'Huertos de Manchay', 'Plaza de Armas']
  };
  const extraPlan = [
    ['Ate', 8], ['Santa Anita', 6], ['Chosica', 5],
    ['San Juan de Lurigancho', 8], ['Chaclacayo', 6], ['Pachacamac', 5]
  ];

  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const ri = (a, b) => Math.round(a + rnd() * (b - a));

  const rows = base.map(r => r.slice());
  let n = 13;
  extraPlan.forEach(([d, count]) => {
    for (let i = 0; i < count; i++) {
      rows.push([
        'OVIX-' + String(n).padStart(4, '0'), d, extraPlaces[d][i], 'ok',
        '31/10 10:' + String(ri(0, 12)).padStart(2, '0'),
        0, +(24.5 + rnd() * 3).toFixed(1), ri(60, 80)
      ]);
      n++;
    }
  });
  // Reparte los huevos para que cada distrito sume el total que muestra el Resumen
  Object.keys(DISTRICTS).forEach(d => {
    const mine = rows.filter(r => r[1] === d);
    const fixed = mine.filter(r => base.some(b => b[0] === r[0]));
    const extra = mine.filter(r => !base.some(b => b[0] === r[0]));
    if (!extra.length) return;
    const rem = Math.max(0, DISTRICTS[d].total - fixed.reduce((s, r) => s + r[5], 0));
    extra.forEach((r, i) => { r[5] = Math.floor(rem / extra.length) + (i < rem % extra.length ? 1 : 0); });
  });
  // Ajusta a 46 operativas · 2 sin transmisión · 2 en mantenimiento
  const set = (code, st, last) => { const r = rows.find(x => x[0] === code); r[3] = st; if (last) r[4] = last; };
  set('OVIX-0033', 'mant', '29/10 10:09');
  set('OVIX-0041', 'sin', '30/10 10:11');

  const OVITRAMPAS = rows.map(r => {
    const d = DISTRICTS[r[1]];
    const j = () => (rnd() - 0.5) * 0.03;
    return {
      code: r[0], district: r[1], place: r[2], status: r[3], last: r[4],
      eggs: r[5], temp: r[6], hr: r[7], level: d.level,
      lat: d.center[0] + j(), lng: d.center[1] + j()
    };
  });

  const ZONES = [
    ['El Agustino', 89], ['Ate', 95], ['Santa Anita', 68], ['Chosica', 50],
    ['San Juan de Lurigancho', 45], ['Chaclacayo', 30], ['Pachacamac', 20]
  ].map(([name, eggs]) => ({ name, eggs, level: DISTRICTS[name].level }));
  // El Agustino va primero en el diseño, luego Ate, Santa Anita...
  // Colores por distrito (paleta apta para daltonismo; no usan los colores de riesgo)
  const COLORS = {
    'El Agustino': '#D55E00', 'Ate': '#0072B2', 'Santa Anita': '#009E73', 'Chosica': '#CC79A7',
    'San Juan de Lurigancho': '#E0A100', 'Chaclacayo': '#56B4E9', 'Pachacamac': '#6B4EA0'
  };

  // Serie diaria de demostración: del 1/07/2026 al 31/10/2026 (123 días).
  // Cada valor es el total de huevos de los 7 días anteriores; el último día coincide con el total del distrito.
  const SERIES = (function () {
    const N = 123, dates = [], by = {};
    for (let i = 0; i < N; i++) { dates.push(new Date(Date.UTC(2026, 6, 1 + i)).toISOString().slice(0, 10)); }
    let sd = 11; const r2 = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    Object.keys(DISTRICTS).forEach((name, k) => {
      const total = DISTRICTS[name].total, arr = [];
      for (let i = 0; i < N; i++) {
        const t = i / (N - 1), base = 0.28 + 0.72 * Math.pow(t, 1.5);
        const season = 1 + 0.05 * Math.sin(2 * Math.PI * i / 7 + k), noise = 1 + (r2() - 0.5) * 0.10;
        arr.push(i === N - 1 ? total : Math.max(0, Math.round(total * base * season * noise)));
      }
      by[name] = arr;
    });
    return { dates: dates, by: by };
  })();

  const avgOf = (d, k) => {
    const r = OVITRAMPAS.filter(o => o.district === d && o[k] > 0);
    return r.length ? r.reduce((a, o) => a + o[k], 0) / r.length : 0;
  };
  // Alertas generadas con los mismos datos que usan las demás pantallas
  const ALERTS = (function () {
    const out = [], times = ['09:40', '08:20', '07:15'];
    ZONES.filter(z => z.level === 'crit' || z.level === 'alto').sort((a, b) => b.eggs - a.eggs).slice(0, 3).forEach((z, i) => {
      const top = OVITRAMPAS.filter(o => o.district === z.name).sort((a, b) => b.eggs - a.eggs)[0];
      const crit = z.level === 'crit';
      out.push({
        level: z.level, time: times[i], go: 'ovitrampas.html?q=' + top.code,
        title: (crit ? 'Alerta Crítica' : 'Alerta Alta') + ' · ' + z.name,
        line1: 'N.º huevos (7 d): ' + z.eggs + ' ↑ · Ref.: < ' + (crit ? THR.crit : THR.altoMin),
        line2: (crit ? 'Umbral crítico superado' : 'Umbral alto superado') + ' · Mayor aporte: ' + top.code + ' (' + top.eggs + ') · T°: ' + avgOf(z.name, 'temp').toFixed(1) + ' °C · HR: ' + Math.round(avgOf(z.name, 'hr')) + ' %'
      });
    });
    const sin = OVITRAMPAS.filter(o => o.status === 'sin');
    if (sin.length) out.push({
      level: 'off', time: '06:40', go: 'ovitrampas.html?q=' + sin[0].code,
      title: 'Falla de conexión · ' + sin[0].district,
      line1: 'Sin transmisión desde: ' + sin[0].last.replace(' ', ', '),
      line2: sin[0].code + ' · ' + sin[0].place + ' · Revisar equipo' + (sin.length > 1 ? ' · +' + (sin.length - 1) + ' equipo más sin transmisión' : '')
    });
    return out;
  })();

  // Indicadores generales (todo sale de la tabla de ovitrampas)
  const DAY_SHARE = 0.157; // parte de la semana que corresponde al último día (igual que en Reportes)
  function stats() {
    const ok = OVITRAMPAS.filter(o => o.status === 'ok' && o.temp > 0);
    const avg = k => ok.reduce((a, o) => a + o[k], 0) / ok.length;
    return {
      red: OVITRAMPAS.length,
      hoy: ZONES.reduce((a, z) => a + Math.round(z.eggs * DAY_SHARE), 0),
      semana: ZONES.reduce((a, z) => a + z.eggs, 0),
      temp: avg('temp'), hr: avg('hr'), nOk: ok.length
    };
  }

  const USERS = [
    ['María Rojas', 'Administradora del sistema', 'Lima Este', 'Activo'],
    ['Carlos Quispe', 'Responsable de epidemiología', 'Lima Este', 'Activo'],
    ['Lucía Fernández', 'Inspectora entomológica', 'El Agustino, Ate', 'Activo'],
    ['Jorge Huamán', 'Brigada de control vectorial', 'Santa Anita', 'Activo'],
    ['Rosa Mendoza', 'Inteligencia sanitaria', 'Lima Este', 'Inactivo']
  ];

  window.OVIX = { LEVELS, DISTRICTS, OVITRAMPAS, ZONES, ALERTS, USERS, THR, levelFor, stats, DAY_SHARE, COLORS, SERIES };
})();

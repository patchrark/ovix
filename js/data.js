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
  // Tendencia 25/10 – 31/10
  const DAYS = ['25/10', '26/10', '27/10', '28/10', '29/10', '30/10', '31/10'];
  const TREND = {
    'Ate':        [12, 25, 38, 52, 64, 80, 95],
    'El Agustino':[10, 22, 35, 49, 62, 76, 89],
    'Santa Anita':[ 6, 14, 24, 35, 47, 58, 68],
    'Chosica':    [ 4,  9, 15, 22, 30, 41, 50],
    'San Juan de Lurigancho':[3, 8, 14, 21, 29, 38, 45],
    'Chaclacayo': [ 2,  4,  8, 12, 18, 24, 30],
    'Pachacamac': [ 1,  3,  5,  9, 12, 16, 20]
  };

  const ALERTS = [
    { level: 'crit', title: 'Alerta Crítica · Ate', time: '09:40', line1: 'N.º huevos (7 d): 95 ↑ · Ref.: < 70', line2: 'Umbral crítico superado · T°: 27.1 °C · HR: 74 %' },
    { level: 'alto', title: 'Alerta Alta · Santa Anita', time: '08:20', line1: 'N.º huevos (7 d): 89 ↑ · Ref.: < 70', line2: 'Mayor aporte: OVIX-0001 (41) · T°: 25.4 °C · HR: 78 %' },
    { level: 'off', title: 'Falla de conexión · El Agustino', time: '06:40', line1: 'Sin transmisión desde: 30/10, 10:05', line2: 'Ref.: 1 lectura/24 h · Revisar equipo' }
  ];

  const USERS = [
    ['María Rojas', 'Administradora del sistema', 'Lima Este', 'Activo'],
    ['Carlos Quispe', 'Responsable de epidemiología', 'Lima Este', 'Activo'],
    ['Lucía Fernández', 'Inspectora entomológica', 'El Agustino, Ate', 'Activo'],
    ['Jorge Huamán', 'Brigada de control vectorial', 'Santa Anita', 'Activo'],
    ['Rosa Mendoza', 'Inteligencia sanitaria', 'Lima Este', 'Inactivo']
  ];

  window.OVIX = { LEVELS, DISTRICTS, OVITRAMPAS, ZONES, DAYS, TREND, ALERTS, USERS };
})();

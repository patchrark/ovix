/* OVIX · menú lateral, logo y utilidades compartidas */
(function () {
  const ICONS = {
    resumen: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    mapa: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
    ovitrampas: '<circle cx="12" cy="12" r="2"/><path d="M16.2 7.8a6 6 0 010 8.4M7.8 16.2a6 6 0 010-8.4M19.1 4.9a10 10 0 010 14.2M4.9 19.1a10 10 0 010-14.2"/>',
    reportes: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
    config: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>'
  };
  const NAV = [
    ['resumen', 'Resumen', 'resumen.html'],
    ['mapa', 'Mapa', 'mapa.html'],
    ['ovitrampas', 'Ovitrampas', 'ovitrampas.html'],
    ['reportes', 'Reportes', 'reportes.html'],
    ['config', 'Configuración', 'configuracion.html']
  ];

  // Logo (dibujado en SVG; se puede reemplazar por img/logo.svg)
  window.ovixLogo = function (h) {
    return '<svg viewBox="0 0 150 46" height="' + (h || 42) + '" role="img" aria-label="OVIX">' +
      '<text x="0" y="38" font-family="Inter,system-ui,sans-serif" font-weight="800" font-size="46" letter-spacing="-1" fill="#1d1d1f">OVI<tspan fill="#3b82d6">X</tspan></text></svg>';
  };

  window.ovixToast = function (msg) {
    let t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2200);
  };

  window.ovixSearchHTML = function (placeholder) {
    return '<label class="search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>' +
      '<input type="search" id="globalSearch" aria-label="Buscar" placeholder="' + (placeholder || '') + '"></label>';
  };

  const side = document.getElementById('sidebar');
  if (side) {
    const active = side.dataset.active;
    const role = sessionStorage.getItem('ovixRole') || 'Administrador';
    const userName = 'Usuario Epidemiología';
    const roleText = role === 'Técnico de vigilancia' ? 'Técnico de vigilancia · Lima Este' : 'Administrador Lima Este';
    side.className = 'sidebar';
    side.innerHTML =
      '<a class="logo" href="resumen.html" aria-label="OVIX · ir a Resumen">' + window.ovixLogo(42) + '</a>' +
      '<nav class="nav" aria-label="Principal">' +
      NAV.map(n => '<a href="' + n[2] + '"' + (n[0] === active ? ' class="active" aria-current="page"' : '') + '>' +
        '<svg viewBox="0 0 24 24">' + ICONS[n[0]] + '</svg>' + n[1] + '</a>').join('') +
      '</nav><div class="spacer"></div>' +
      '<div class="usercard"><div class="av">U</div><div><b>' + userName + '</b><span>' + roleText + '</span></div></div>' +
      '<a class="logout" href="index.html"><svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>Cerrar sesión</a>';
  }
})();

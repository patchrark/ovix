/* OVIX · gráfico de tendencia por distrito (SVG propio, sin librerías)
   - un color por distrito, activar/desactivar distritos, rango de tiempo, tooltip al pasar el cursor */
(function (root) {
  var MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var MES_L = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  var NS = 'http://www.w3.org/2000/svg';
  var fmtLong = function (iso) { var p = iso.split('-'); return +p[2] + ' ' + MES[+p[1] - 1] + ' ' + p[0]; };
  var fmtShort = function (iso) { var p = iso.split('-'); return p[2] + '/' + p[1]; };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };

  function init(o) {
    var D = o.D, S = D.SERIES, names = o.order || Object.keys(S.by);
    var box = o.chart, chipsEl = o.chips, rangeEl = o.range;
    var active = {}; names.forEach(function (n) { active[n] = true; });
    var hover = null;           // índice del día resaltado
    var range = { from: 0, to: S.dates.length - 1 };

    /* ---- opciones de rango ---- */
    var opts = [['d7', 'Últimos 7 días'], ['d14', 'Últimos 14 días'], ['d30', 'Últimos 30 días'], ['d90', 'Últimos 90 días']];
    var months = {};
    S.dates.forEach(function (d, i) { var k = d.slice(0, 7); (months[k] = months[k] || []).push(i); });
    Object.keys(months).forEach(function (k) {
      var y = +k.slice(0, 4), m = +k.slice(5, 7), days = new Date(y, m, 0).getDate();
      if (months[k].length === days) opts.push(['m' + k, MES_L[m - 1] + ' ' + y]);   // solo meses completos
    });
    rangeEl.innerHTML = opts.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === 'd30' ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('');
    function setRange(v) {
      var n = S.dates.length;
      if (v[0] === 'd') { var k = +v.slice(1); range = { from: n - k, to: n - 1 }; }
      else { var idx = months[v.slice(1)]; range = { from: idx[0], to: idx[idx.length - 1] }; }
      hover = null; draw();
    }
    rangeEl.addEventListener('change', function () { setRange(rangeEl.value); });

    /* ---- botones de distritos ---- */
    function chips() {
      chipsEl.innerHTML = names.map(function (n) {
        return '<button type="button" class="chip" data-n="' + esc(n) + '" aria-pressed="' + active[n] + '" style="--c:' + D.COLORS[n] + '"><i></i>' + esc(n) + '</button>';
      }).join('') + '<span class="chipsall"><button type="button" class="link" data-all="1">Todos</button> · <button type="button" class="link" data-all="0">Ninguno</button></span>';
    }
    chipsEl.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.all) { names.forEach(function (n) { active[n] = b.dataset.all === '1'; }); }
      else { active[b.dataset.n] = !active[b.dataset.n]; }
      chips(); draw();
      var f = chipsEl.querySelector(b.dataset.n ? '[data-n="' + b.dataset.n.replace(/"/g, '\\"') + '"]' : '[data-all="' + b.dataset.all + '"]'); if (f) f.focus();
    });

    /* ---- dibujo ---- */
    var tip = document.createElement('div'); tip.className = 'ttip'; tip.hidden = true; tip.setAttribute('aria-hidden', 'true');
    var live = document.createElement('div'); live.className = 'sr-only'; live.setAttribute('aria-live', 'polite');
    box.style.position = 'relative';

    function niceStep(x) { var p = Math.pow(10, Math.floor(Math.log10(x))), f = x / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; }

    function draw() {
      var W = Math.max(280, box.clientWidth), H = W < 520 ? 250 : 300;
      var ml = 38, mr = 14, mt = 14, mb = 30, pw = W - ml - mr, ph = H - mt - mb;
      var idx = []; for (var i = range.from; i <= range.to; i++) idx.push(i);
      var n = idx.length, act = names.filter(function (k) { return active[k]; });
      box.innerHTML = '';
      if (!act.length) { box.innerHTML = '<div class="empty-chart">Activa al menos un distrito para ver el gráfico.</div>'; return; }

      var max = 0; act.forEach(function (k) { idx.forEach(function (i) { if (S.by[k][i] > max) max = S.by[k][i]; }); });
      var step = niceStep(Math.max(max, 4) / 4), top = Math.ceil(max / step) * step || step;
      var xs = function (j) { return ml + (n === 1 ? pw / 2 : pw * j / (n - 1)); };
      var ys = function (v) { return mt + ph * (1 - v / top); };

      var svg = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" tabindex="0" aria-label="Tendencia de huevos por distrito. Usa las flechas izquierda y derecha para recorrer los días." style="display:block;outline-offset:2px">';
      svg += '<defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#e3e6eb" stroke-width="1"/></pattern>';
      act.forEach(function (k, q) { var c = D.COLORS[k]; svg += '<linearGradient id="g' + q + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c + '" stop-opacity="' + (act.length > 2 ? .08 : act.length > 1 ? .16 : .34) + '"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></linearGradient>'; });
      svg += '</defs><rect x="' + ml + '" y="' + mt + '" width="' + pw + '" height="' + ph + '" fill="url(#hatch)" opacity=".7"/>';
      for (var v = 0; v <= top + 1e-9; v += step) {
        svg += '<line x1="' + ml + '" x2="' + (ml + pw) + '" y1="' + ys(v) + '" y2="' + ys(v) + '" stroke="#d9dde3" stroke-dasharray="3 4"/>' +
          '<text x="' + (ml - 8) + '" y="' + (ys(v) + 4) + '" text-anchor="end" font-size="11" fill="#5d6b7c">' + (Math.round(v * 10) / 10) + '</text>';
      }
      var ticks = Math.min(n, W < 520 ? 5 : 7);
      for (var t = 0; t < ticks; t++) {
        var j = Math.round(t * (n - 1) / Math.max(1, ticks - 1)), anchor = t === 0 ? 'start' : t === ticks - 1 ? 'end' : 'middle';
        svg += '<text x="' + xs(j) + '" y="' + (H - 8) + '" text-anchor="' + anchor + '" font-size="11" fill="#5d6b7c">' + fmtShort(S.dates[idx[j]]) + '</text>';
      }
      var showDots = n <= 16;
      act.forEach(function (k, q) {
        var c = D.COLORS[k], vals = idx.map(function (i) { return S.by[k][i]; });
        var line = vals.map(function (y, j) { return (j ? 'L' : 'M') + xs(j).toFixed(1) + ' ' + ys(y).toFixed(1); }).join('');
        svg += '<path d="' + line + 'L' + xs(n - 1).toFixed(1) + ' ' + ys(0) + 'L' + xs(0).toFixed(1) + ' ' + ys(0) + 'Z" fill="url(#g' + q + ')"/>' +
          '<path d="' + line + '" fill="none" stroke="' + c + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
        if (showDots) vals.forEach(function (y, j) { svg += '<circle cx="' + xs(j) + '" cy="' + ys(y) + '" r="3" fill="#fff" stroke="' + c + '" stroke-width="1.5"/>'; });
      });
      svg += '<g id="hv"></g><rect id="hit" x="' + ml + '" y="' + mt + '" width="' + pw + '" height="' + ph + '" fill="transparent" style="cursor:crosshair;touch-action:pan-y"/></svg>';
      box.innerHTML = svg; box.appendChild(tip); box.appendChild(live);

      var el = box.querySelector('svg'), hv = box.querySelector('#hv'), hit = box.querySelector('#hit');
      function show(j) {
        if (j === null || j < 0 || j > n - 1) { hv.innerHTML = ''; tip.hidden = true; hover = null; return; }
        hover = j; var i = idx[j], x = xs(j);
        var rows = act.map(function (k) { var y = S.by[k][i], prev = i > 0 ? S.by[k][i - 1] : y; return { k: k, v: y, d: prev ? Math.round((y - prev) / prev * 100) : 0 }; }).sort(function (a, b) { return b.v - a.v; });
        var g = '<line x1="' + x + '" x2="' + x + '" y1="' + mt + '" y2="' + (mt + ph) + '" stroke="#1b2a3a" stroke-opacity=".35"/>';
        rows.forEach(function (r) { g += '<circle cx="' + x + '" cy="' + ys(r.v) + '" r="5" fill="' + D.COLORS[r.k] + '" stroke="#fff" stroke-width="2"/>'; });
        hv.innerHTML = g;
        tip.innerHTML = '<b>' + fmtLong(S.dates[i]) + '</b><small>Huevos en 7 días</small>' + rows.map(function (r) {
          var cls = r.d > 0 ? 'up' : r.d < 0 ? 'down' : '';
          return '<div class="tr"><i style="background:' + D.COLORS[r.k] + '"></i><span>' + esc(r.k) + '</span><strong>' + r.v + '</strong><em class="' + cls + '" title="Cambio frente al día anterior">' + (r.d > 0 ? '+' : r.d < 0 ? '−' : '') + Math.abs(r.d) + ' %</em></div>';
        }).join('');
        tip.hidden = false;
        var tw = tip.offsetWidth, th = tip.offsetHeight, left = x + 14; if (left + tw > W - 4) left = x - tw - 14; if (left < 4) left = 4;
        tip.style.left = left + 'px'; tip.style.top = Math.max(4, Math.min(mt + 6, H - th - 4)) + 'px';
        live.textContent = fmtLong(S.dates[i]) + ': ' + rows.map(function (r) { return r.k + ' ' + r.v; }).join(', ');
      }
      function at(e) { var r = hit.getBoundingClientRect(); var f = (e.clientX - r.left) / r.width; return Math.max(0, Math.min(n - 1, Math.round(f * (n - 1)))); }
      hit.addEventListener('pointermove', function (e) { show(at(e)); });
      hit.addEventListener('pointerdown', function (e) { show(at(e)); });
      hit.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') show(null); });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') { show(hover === null ? n - 1 : Math.max(0, hover - 1)); e.preventDefault(); }
        else if (e.key === 'ArrowRight') { show(hover === null ? n - 1 : Math.min(n - 1, hover + 1)); e.preventDefault(); }
        else if (e.key === 'Escape' || e.key === 'Tab') { if (e.key === 'Escape') show(null); }
      });
      el.addEventListener('blur', function () { show(null); });
      if (hover !== null) show(Math.min(hover, n - 1));
    }

    chips(); draw(); setRange('d30');
    if (root.ResizeObserver) { var last = box.clientWidth; new ResizeObserver(function () { if (box.clientWidth !== last) { last = box.clientWidth; draw(); } }).observe(box); }
    return { redraw: draw };
  }
  root.ovixTrend = init;
})(window);

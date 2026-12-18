/* Lapisan tampilan baru. Tidak mengubah skrip halaman; hanya menambah hiasan. Kalau gagal, halaman tetap jalan. */
(function () {
  'use strict';
  // Beranda: kurva hasil (R kumulatif) dari data audit yang sama
  window.phantomCurve = function (all, nUji) {
    var box = document.getElementById('s-curve'), wrap = document.getElementById('s-cv');
    if (!box || !wrap || !all || all.length < 2) return;
    var rows = all.slice().sort(function (a, b) { return new Date(a.entry_time) - new Date(b.entry_time); });
    var cum = [0], i, W = 1160, H = 220, pad = 14;
    for (i = 0; i < rows.length; i++) cum.push(cum[i] + (+rows[i].r || 0));
    var lo = Math.min.apply(null, cum), hi = Math.max.apply(null, cum); if (hi === lo) hi = lo + 1;
    var X = function (k) { return k / (cum.length - 1) * W; }, Y = function (v) { return H - pad - (v - lo) / (hi - lo) * (H - 2 * pad); };
    var pts = cum.map(function (v, k) { return X(k).toFixed(1) + ',' + Y(v).toFixed(1); }).join(' ');
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="Kurva hasil kumulatif dalam R">' +
      '<defs><linearGradient id="xcg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1FDB8F" stop-opacity=".38"/><stop offset="1" stop-color="#1FDB8F" stop-opacity="0"/></linearGradient></defs>' +
      '<line x1="0" x2="' + W + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '" stroke="#fff" stroke-opacity=".18" stroke-dasharray="4 6"/>';
    if (nUji > 0 && nUji < rows.length) s += '<line x1="' + X(nUji).toFixed(1) + '" x2="' + X(nUji).toFixed(1) + '" y1="0" y2="' + H + '" stroke="#5EF0B0" stroke-opacity=".5" stroke-dasharray="3 5"/>';
    s += '<polygon points="0,' + H + ' ' + pts + ' ' + W + ',' + H + '" fill="url(#xcg)"/>' +
      '<polyline class="ln" pathLength="1" points="' + pts + '" fill="none" stroke="#5EF0B0" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>';
    box.innerHTML = s;
    var lb = document.getElementById('s-cvl'); if (lb) lb.textContent = (nUji > 0 && nUji < rows.length) ? 'GARIS PUTUS = MULAI LIVE' : '';
    wrap.hidden = false;
  };
  // Audit: warna kotak statistik dan label BUY/SELL, mengikuti isi yang ditulis skrip halaman
  function hias() {
    try {
      document.querySelectorAll('.tile').forEach(function (t) {
        var v = ((t.querySelector('.v') || {}).textContent || '').trim();
        t.classList.toggle('p', v.charAt(0) === '+'); t.classList.toggle('n', v.charAt(0) === '−' || v.charAt(0) === '-');
      });
      document.querySelectorAll('.trade .side').forEach(function (s) {
        if (s.firstElementChild) return; var t = s.textContent.trim(); if (t !== 'BUY' && t !== 'SELL') return;
        var e = document.createElement('span'); e.className = t === 'BUY' ? 'sb' : 'ss'; e.textContent = t; s.textContent = ''; s.appendChild(e);
      });
    } catch (e) {}
  }
  function mulai() {
    var ids = ['tiles', 'list'], ada = false, tm;
    ids.forEach(function (id) {
      var el = document.getElementById(id); if (!el || !('MutationObserver' in window)) return; ada = true;
      new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(hias, 60); }).observe(el, { childList: true, subtree: true, characterData: true });
    });
    if (ada) hias();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulai); else mulai();
})();

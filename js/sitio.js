// Orbe — sitio. Enlaza la descarga a la última versión publicada y muestra sus novedades.
// Si algo falla (sin red, límite de la API), los enlaces y textos fijos de la página siguen sirviendo.
(function () {
  'use strict';

  var API = 'https://api.github.com/repos/alktrip/orbe-releases/releases?per_page=4';

  function texto(s) {
    var d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
  }

  // Solo lo que usan las notas: **negritas** y viñetas «* » o «- ».
  function notas(body) {
    var items = (body || '').split(/\r?\n/)
      .map(function (l) { return l.trim(); })
      .filter(function (l) { return /^[*-]\s+/.test(l); })
      .map(function (l) {
        return '<li>' + texto(l.replace(/^[*-]\s+/, '')).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>') + '</li>';
      });
    return items.length ? '<ul>' + items.join('') + '</ul>' : '';
  }

  function fecha(iso) {
    try {
      return new Date(iso).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch (e) { return iso.slice(0, 10); }
  }

  function mb(bytes) { return 'Unos ' + Math.round(bytes / 1048576) + ' MB'; }

  function aplicar(releases) {
    var publicadas = releases.filter(function (r) { return !r.draft && !r.prerelease; });
    if (!publicadas.length) return;
    var ultima = publicadas[0];
    var version = (ultima.tag_name || '').replace(/^v/, '');

    var apk = null, universal = null;
    (ultima.assets || []).forEach(function (a) {
      if (/^Orbe-[\d.]+\.apk$/.test(a.name)) apk = a;
      else if (/universal\.apk$/.test(a.name)) universal = a;
    });

    if (apk) {
      document.querySelectorAll('.js-descarga').forEach(function (el) { el.href = apk.browser_download_url; });
      document.querySelectorAll('.js-tamano').forEach(function (el) { el.textContent = mb(apk.size); });
    }
    if (universal) {
      document.querySelectorAll('.js-universal').forEach(function (el) { el.href = universal.browser_download_url; });
    }
    if (version) {
      document.querySelectorAll('.js-version').forEach(function (el) { el.textContent = 'Versión ' + version; });
    }

    var caja = document.querySelector('.js-novedades');
    if (!caja) return;
    var html = publicadas.slice(0, 3).map(function (r, i) {
      var cuerpo = notas(r.body);
      if (!cuerpo) return '';
      return '<article class="version"><header><h3>Orbe ' + texto(r.tag_name.replace(/^v/, '')) + '</h3>' +
        (i === 0 ? '<span class="ultima">Última</span>' : '') +
        '<time datetime="' + texto(r.published_at) + '">' + texto(fecha(r.published_at)) + '</time></header>' +
        cuerpo + '</article>';
    }).join('');
    if (html) caja.innerHTML = html;
  }

  if (window.fetch) {
    fetch(API, { headers: { Accept: 'application/vnd.github+json' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(aplicar)
      .catch(function () { /* se quedan los enlaces y textos fijos */ });
  }

  // Aparición suave de las secciones.
  var nodos = document.querySelectorAll('.aparece');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    nodos.forEach(function (n) { io.observe(n); });
  } else {
    nodos.forEach(function (n) { n.classList.add('visible'); });
  }
})();

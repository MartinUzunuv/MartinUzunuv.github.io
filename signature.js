/*
  Martin's signature, shared by every page.

  PLACEHOLDER: drawn with the "Mrs Saint Delafield" handwriting font.
  When the real signature arrives, trace it to SVG and replace artwork() below.
  Every page picks it up from here.

  Use it in a page:
    <span class="sig" data-signature></span>                 ink
    <span class="sig" data-signature="gold"></span>          gold foil
    <span class="sig" data-signature="engraved"></span>      engraved metal
    <span class="sig" data-signature="deboss"></span>        pressed into white card
    <span class="sig" data-signature="etched"></span>        frosted into glass
  Add data-sign="load" to write it as soon as the page opens;
  otherwise it writes itself when scrolled into view.
*/
(function () {
  const FONT = "'Mrs Saint Delafield', cursive";
  const NAME = 'Martin Uzunov';

  function artwork(fill) {
    return `<text x="0" y="0" font-family="${FONT}" font-size="120" font-weight="400" font-style="normal" fill="${fill}">${NAME}</text>`;
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hosts = [...document.querySelectorAll('[data-signature]')];

  hosts.forEach((host, i) => {
    const kind = host.dataset.signature || 'ink';
    const id = 'sig-gold-' + i;
    let defs = '', art = '';
    if (kind === 'gold') {
      defs = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2=".25" spreadMethod="reflect">
          <stop offset="0" stop-color="#7a5a22"/><stop offset=".32" stop-color="#ad8843"/>
          <stop offset=".48" stop-color="#e3c98c"/><stop offset=".62" stop-color="#a5823f"/>
          <stop offset="1" stop-color="#7a5a22"/>
          <animateTransform attributeName="gradientTransform" type="translate" from="-1 0" to="1 0" dur="2.8s" begin="indefinite" fill="freeze"/>
        </linearGradient></defs>`;
      art = artwork(`url(#${id})`);
    } else if (kind === 'engraved') {
      art = `<g transform="translate(0 1.6)">${artwork('rgba(255,255,255,.85)')}</g>${artwork('#5d6784')}`;
    } else if (kind === 'deboss') {
      // pressed into white card stock: shadow on the upper edge, light on the lower edge
      art = `<g transform="translate(0 -1.3)">${artwork('rgba(0,0,0,.22)')}</g><g transform="translate(0 1.3)">${artwork('#ffffff')}</g>${artwork('#ececee')}`;
    } else if (kind === 'etched') {
      // frosted into glass
      art = `<g transform="translate(0 1.4)">${artwork('rgba(255,255,255,.9)')}</g>${artwork('rgba(26,47,168,.5)')}`;
    } else {
      art = artwork('currentColor');
    }
    host.innerHTML = `<svg role="img" aria-label="Signature of ${NAME}" viewBox="0 -110 720 160">${defs}${art}</svg>`;
  });

  function fit() {
    hosts.forEach(host => {
      const svg = host.querySelector('svg');
      const t = svg.querySelector('text');
      if (!t) return;
      const b = t.getBBox();
      const pad = b.height * 0.12;
      svg.setAttribute('viewBox', `${b.x - pad} ${b.y - pad} ${b.width + pad * 2} ${b.height + pad * 2}`);
    });
  }

  function sign(host) {
    if (host.classList.contains('signed')) return;
    host.classList.add('signed');
    const shimmer = host.querySelector('animateTransform');
    if (shimmer && !reduce) setTimeout(() => shimmer.beginElement(), 1900);
  }

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    fit();
    hosts.forEach(h => h.classList.add('ready'));
    if (reduce) { hosts.forEach(sign); return; }
    hosts.filter(h => h.dataset.sign === 'load').forEach(h => setTimeout(() => sign(h), +(h.dataset.delay || 300)));
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { sign(e.target); io.unobserve(e.target); }
    }), { threshold: 0.6 });
    hosts.filter(h => h.dataset.sign !== 'load' && h.dataset.sign !== 'manual').forEach(h => io.observe(h));
  });

  window.MartinSignature = { sign };
})();

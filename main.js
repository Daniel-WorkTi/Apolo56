// Carrossel do hero + menu móvel
(function () {
  var all = document.querySelectorAll('.hero__slides img');
  var dotsBox = document.querySelector('.dots');
  var slides = [], dots = [];
  var i = 0, timer;

  // só as fotos visíveis neste tamanho de ecrã (verticais no telemóvel, horizontais no desktop)
  function visibleSlides() {
    return Array.prototype.filter.call(all, function (s) { return getComputedStyle(s).display !== 'none'; });
  }
  function build() {
    slides = visibleSlides();
    dotsBox.innerHTML = '';
    dots = slides.map(function (s, k) {
      var b = document.createElement('button');
      b.setAttribute('aria-label', 'Imagem ' + (k + 1));
      b.addEventListener('click', function () { clearInterval(timer); show(k); start(); });
      dotsBox.appendChild(b);
      return b;
    });
    show(0);
  }
  function show(n) {
    i = (n + slides.length) % slides.length;
    all.forEach(function (s) { s.classList.remove('is-active'); });
    slides.forEach(function (s, k) { s.classList.toggle('is-active', k === i); });
    dots.forEach(function (d, k) { d.classList.toggle('is-active', k === i); });
  }
  function start() { clearInterval(timer); timer = setInterval(function () { show(i + 1); }, 5000); }

  build();
  if (slides.length) start();
  var mq = window.matchMedia('(max-width: 809px)');
  (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(function () { build(); start(); });

  // Texto rotativo da tag do hero
  var words = document.querySelectorAll('.tag__rot span');
  var w = 0;
  if (words.length > 1) {
    setInterval(function () {
      var cur = words[w];
      cur.classList.remove('is-on');
      cur.classList.add('is-out');
      w = (w + 1) % words.length;
      var next = words[w];
      next.classList.remove('is-out');
      next.classList.add('is-on');
      setTimeout(function () { cur.classList.remove('is-out'); }, 700);
    }, 3200);
  }

  // Header: branco ao descer
  var bar = document.getElementById('navbar');
  function onScroll() { bar.classList.toggle('is-scrolled', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var burger = document.querySelector('.nav__burger');
  var menu = document.getElementById('menu');
  burger.addEventListener('click', function () {
    var open = menu.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  menu.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') {
      menu.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    }
  });
})();


/* Galeria: abrir foto em ecrã inteiro */
(function () {
  var box = document.querySelector('.gal__box'); if (!box || !box.showModal) return;
  var items = Array.prototype.slice.call(document.querySelectorAll('.gal__item'));
  var img = box.querySelector('img'), cap = box.querySelector('.gal__cap'), cur = 0;
  function show(i) { cur = (i + items.length) % items.length; var a = items[cur]; img.src = a.getAttribute('href'); img.alt = a.dataset.cap; cap.textContent = a.dataset.cap; }
  items.forEach(function (a, i) { a.addEventListener('click', function (e) { e.preventDefault(); show(i); box.showModal(); }); });
  box.querySelector('.gal__x').addEventListener('click', function () { box.close(); });
  box.querySelector('.gal__nav--prev').addEventListener('click', function () { show(cur - 1); });
  box.querySelector('.gal__nav--next').addEventListener('click', function () { show(cur + 1); });
  box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
  box.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
})();

/* A tua visita: capítulos (clique, teclado, swipe, auto-avanço com pausa) */
(function () {
  var root = document.querySelector('.visit'); if (!root) return;
  var tabs = [].slice.call(root.querySelectorAll('.visit__tab'));
  var panels = [].slice.call(root.querySelectorAll('.visit__panel'));
  var odo = root.querySelector('.visit__odo'), cur = root.querySelector('.visit__cur');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var i = 0, n = tabs.length, manual = false;
  function go(k, focus) {
    i = (k + n) % n;
    root.dataset.chapter = i;
    odo.style.setProperty('--c', i);
    cur.textContent = String(i + 1).padStart(2, '0');
    tabs.forEach(function (t, j) { var on = j === i; t.classList.toggle('is-active', on); t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
    panels.forEach(function (p, j) { var on = j === i; p.classList.toggle('is-active', on); p.hidden = !on; });
    if (focus) tabs[i].focus();
    restartBar();
  }
  function restartBar() { var b = tabs[i].querySelector('.visit__bar'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; }
  function stopAuto() { manual = true; root.classList.remove('is-auto'); }
  tabs.forEach(function (t, j) {
    t.addEventListener('click', function () { stopAuto(); go(j); });
    t.querySelector('.visit__bar').addEventListener('animationend', function () { if (root.classList.contains('is-auto') && j === i) go(i + 1); });
  });
  root.querySelector('.visit__nav').addEventListener('keydown', function (e) {
    var k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (e.key === 'Home') { stopAuto(); go(0, true); e.preventDefault(); }
    if (e.key === 'End') { stopAuto(); go(n - 1, true); e.preventDefault(); }
    if (k) { stopAuto(); go(i + k, true); e.preventDefault(); }
  });
  /* swipe */
  var stage = root.querySelector('.visit__stage'), x0 = null, y0 = 0;
  stage.addEventListener('pointerdown', function (e) { x0 = e.clientX; y0 = e.clientY; });
  stage.addEventListener('pointerup', function (e) {
    if (x0 === null) return; var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { stopAuto(); go(i + (dx < 0 ? 1 : -1)); }
  });
  /* pausa ao passar o rato ou com foco dentro */
  function pause(on) { root.classList.toggle('is-paused', on); }
  root.addEventListener('mouseenter', function () { pause(true); });
  root.addEventListener('mouseleave', function () { pause(false); });
  root.addEventListener('focusin', function () { pause(true); });
  root.addEventListener('focusout', function () { pause(false); });
  /* auto-avanço só quando está no ecrã */
  if (!reduce && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (manual) return;
        if (e.isIntersecting) { root.classList.add('is-auto'); restartBar(); } else root.classList.remove('is-auto');
      });
    }, { threshold: .45 }).observe(root);
  }
  go(0);
})();

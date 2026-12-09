(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* Mobile nav */
  const toggle = $('.nav__toggle'), nav = $('.nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open);
    });
  }

  /* Reveal on scroll */
  const rev = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); rev.unobserve(e.target); } });
  }, { threshold: 0.12 });
  $$('.reveal').forEach(el => rev.observe(el));

  /* Counters */
  const cnt = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, end = +el.dataset.count, t0 = performance.now(), dur = 1400;
      const tick = now => {
        const p = Math.min((now - t0) / dur, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      cnt.unobserve(el);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach(el => cnt.observe(el));

  /* Stories carousel (home) */
  const voices = $$('.voice'), dots = $('.voices__dots');
  if (voices.length && dots) {
    let i = 0, timer;
    const show = n => {
      i = (n + voices.length) % voices.length;
      voices.forEach((v, k) => { v.hidden = k !== i; });
      $$('button', dots).forEach((d, k) => d.setAttribute('aria-current', k === i));
    };
    voices.forEach((_, k) => {
      const b = document.createElement('button');
      b.setAttribute('aria-label', 'Story ' + (k + 1));
      b.addEventListener('click', () => { show(k); stop(); });
      dots.appendChild(b);
    });
    const stop = () => clearInterval(timer);
    $$('.voices__btn').forEach(b => b.addEventListener('click', () => { show(i + +b.dataset.dir); stop(); }));
    show(0);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(() => show(i + 1), 7000);
    $('.voices').addEventListener('mouseenter', stop);
  }

  /* Directory filter + search (centres page) */
  const list = $('#centre-list');
  let county = 'all';
  const search = $('#dir-search'), cards = $$('#centre-list .centre'), empty = $('#dir-empty');
  function applyFilter() {
    if (list) {
      const q = search.value.trim().toLowerCase();
      let shown = 0;
      cards.forEach(c => {
        const text = (c.dataset.keywords + ' ' + c.textContent).toLowerCase();
        const ok = (county === 'all' || c.dataset.county === county) && (!q || text.includes(q));
        c.style.display = ok ? '' : 'none';
        if (ok) shown++;
      });
      empty.style.display = shown ? 'none' : 'block';
      $$('.chip').forEach(ch => ch.classList.toggle('is-active', ch.dataset.filter === county));
    }
    $$('.map__pin, .county').forEach(el => el.classList.toggle('is-active', el.dataset.county === county));
  }
  function setCounty(c) {
    county = c;
    applyFilter();
    if (list) history.replaceState(null, '', c === 'all' ? location.pathname : '?county=' + c);
  }
  if (list) {
    $$('.chip').forEach(ch => ch.addEventListener('click', () => setCounty(ch.dataset.filter)));
    search.addEventListener('input', applyFilter);
    const fromUrl = new URLSearchParams(location.search).get('county');
    if (['kilifi', 'kisumu', 'laikipia'].includes(fromUrl)) { county = fromUrl; applyFilter(); }
  }

  /* Map pins + county list: filter the directory, or go to the centres page */
  $$('.map__pin, .county').forEach(el => {
    const go = () => {
      if (list) { setCounty(el.dataset.county); $('#centres').scrollIntoView({ behavior: 'smooth' }); }
      else location.href = 'centres.html?county=' + el.dataset.county;
    };
    el.addEventListener('click', go);
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    el.addEventListener('mouseenter', () => $$(`[data-county="${el.dataset.county}"]`).forEach(x => x.classList.add('is-active')));
    el.addEventListener('mouseleave', () => $$('.map__pin, .county').forEach(x => x.classList.toggle('is-active', x.dataset.county === county)));
  });

  /* Forms: client-side check only. Connect to a form service or backend before going live. */
  $$('form.form').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    $$('[required]', f).forEach(i => {
      const bad = !i.value.trim();
      i.style.borderColor = bad ? '#eb6209' : '';
      if (bad) ok = false;
    });
    if (!ok) return;
    $('.form__ok', f).style.display = 'block';
    f.reset();
  }));
})();

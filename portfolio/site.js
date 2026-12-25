{
  const clients = [...document.querySelectorAll('.wall li')].map(li => li.textContent);
  const row = clients.map(c => '<span>' + c + '</span>').join('');
  document.getElementById('run').innerHTML = row + row;

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = document.querySelector('nav');
  const prog = document.getElementById('prog');
  const onScroll = () => {
    const h = document.documentElement;
    const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
    prog.style.transform = 'scaleX(' + p + ')';
    nav.classList.toggle('lift', h.scrollTop > 10);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const links = [...document.querySelectorAll('.links a')];
  const spy = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) {
      for (const a of links) a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id && !a.classList.contains('hire'));
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  for (const id of ['about','career','clients','work','services','playbook','skills','contact']) {
    const s = document.getElementById(id); if (s) spy.observe(s);
  }

  const fmt = n => n >= 1e9 ? Math.floor(n / 1e9) + 'B' : n >= 1e6 ? Math.floor(n / 1e6) + 'M' : n >= 1e3 ? Math.floor(n / 1e3) + 'K' : String(Math.round(n));
  const count = el => {
    const to = +el.dataset.n, from = +(el.dataset.from || 0), t0 = performance.now(), dur = 1800;
    const step = t => {
      const k = Math.min(1, (t - t0) / dur), ease = 1 - (1 - k) ** 3;
      el.textContent = k < 1 ? fmt(from + (to - from) * ease) : fmt(to);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if (!calm && 'IntersectionObserver' in window) {
    const sel = '.board .bh,.svcs h2,.svcs .lede,.svc>div,.who>div,.about h2,.about .body p,.career h2,.career .lede,.job,.clients h2,.clients .lede,.wall>div,#work h2,#work .lede,.case,.play h2,.play .lede,.step,.capcut,#skills h2,.grid3>div,.contact .wrap>div:first-child,.cards>*';
    const items = [...document.querySelectorAll(sel)];
    const groups = new Map();
    for (const el of items) {
      const p = el.parentElement, i = groups.get(p) || 0;
      groups.set(p, i + 1);
      el.style.setProperty('--dl', (Math.min(i, 5) * 0.09) + 's');
      el.classList.add('rv');
    }
    const io = new IntersectionObserver(es => {
      for (const e of es) if (e.isIntersecting) {
        const el = e.target;
        el.classList.add('in');
        if (el.classList.contains('rv')) setTimeout(() => el.classList.remove('rv', 'in'), 1500);
        if (el.classList.contains('num')) count(el);
        io.unobserve(e.target);
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    for (const el of items) io.observe(el);
    io.observe(document.querySelector('.season'));
    for (const n of document.querySelectorAll('.num')) io.observe(n);  }
}

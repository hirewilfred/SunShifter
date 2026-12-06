(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Header: solid on scroll, mobile drawer
  const hdr = $('#hdr');
  const onScroll = () => hdr.classList.toggle('is-solid', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const burger = $('.burger');
  burger.addEventListener('click', () => {
    const open = hdr.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('#drawer a').forEach(a => a.addEventListener('click', () => {
    hdr.classList.remove('is-open'); burger.setAttribute('aria-expanded', false);
  }));

  // Reveal on scroll (staggered within a parent)
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const sibs = $$('.reveal', el.parentElement);
      el.style.transitionDelay = Math.min(sibs.indexOf(el), 5) * 80 + 'ms';
      el.classList.add('is-in');
      io.unobserve(el);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach(el => io.observe(el));

  // Diagram + pathway progress
  const once = (el, fn, t = 0.35) => {
    if (!el) return;
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { fn(); o.disconnect(); } }, { threshold: t });
    o.observe(el);
  };
  const diagram = $('.diagram');
  once(diagram, () => diagram.classList.add('is-in'));
  const steps = $('.steps');
  once(steps, () => {
    steps.style.setProperty('--prog', '100%');
    $$('.step', steps).forEach((s, i) => setTimeout(() => s.classList.add('is-in'), 250 + i * 280));
  }, 0.4);

  // Section rail + nav active state
  const secs = $$('[data-sec]');
  const railLinks = $$('.rail a');
  const navLinks = $$('.nav a');
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const id = '#' + e.target.id;
      railLinks.forEach(a => a.classList.toggle('is-on', a.getAttribute('href') === id));
      navLinks.forEach(a => a.classList.toggle('is-on', a.getAttribute('href') === id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  secs.forEach(s => spy.observe(s));

  // Partner card links preselect the form topic
  $$('[data-topic]').forEach(a => a.addEventListener('click', () => {
    const r = $(`.seg input[value="${a.dataset.topic}"]`);
    if (r) r.checked = true;
  }));

  // Contact form -> composed email (no backend required)
  const form = $('#form');
  form.addEventListener('submit', ev => {
    ev.preventDefault();
    const note = $('.form__note', form);
    let ok = true;
    $$('input[required]', form).forEach(i => {
      const bad = !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value));
      i.classList.toggle('bad', bad); if (bad) ok = false;
    });
    if (!ok) { note.textContent = 'Please complete name, company, and a valid work email.'; return; }
    const d = Object.fromEntries(new FormData(form));
    const subject = `SunShifter enquiry: ${d.topic} (${d.company})`;
    const body = `Name: ${d.name}\nCompany: ${d.company}\nEmail: ${d.email}\nInterested in: ${d.topic}\n\n${d.msg || ''}`;
    location.href = `mailto:info@kiggroup.ca?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    note.textContent = 'Opening your email client with the details filled in.';
  });

  $('#yr').textContent = new Date().getFullYear();
})();

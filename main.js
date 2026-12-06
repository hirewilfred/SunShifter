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

  // Links that preselect the form topic (and optionally seed the message)
  $$('[data-topic]').forEach(a => a.addEventListener('click', () => {
    const r = $(`.seg input[value="${a.dataset.topic}"]`);
    if (r) r.checked = true;
    const msg = $('#form textarea');
    if (a.dataset.msg && msg && !msg.value.trim()) msg.placeholder = a.dataset.msg;
  }));

  // Solar cart hotspots <-> feature list
  const hots = $$('.hot'), feats = $$('.feat');
  const pick = i => {
    hots.forEach(h => h.classList.toggle('is-on', h.dataset.hot == i));
    feats.forEach(f => f.classList.toggle('is-on', f.dataset.hot == i));
  };
  [...hots, ...feats].forEach(el => {
    el.addEventListener('click', () => pick(el.dataset.hot));
    el.addEventListener('mouseenter', () => matchMedia('(hover:hover)').matches && pick(el.dataset.hot));
  });
  feats.forEach(f => { f.tabIndex = 0; f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(f.dataset.hot); } }); });
  pick(0);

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

  // Hero background video (YouTube embed, muted, looping, cropped past its letterbox)
  const vwrap = $('.hero__video');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
  if (vwrap && !calm) {
    const hero = $('.hero');
    const LETTERBOX = 2.4; // visible picture aspect inside the 16:9 frame
    const fit = () => {
      const f = $('iframe', vwrap); if (!f) return;
      const r = hero.getBoundingClientRect();
      const w = Math.max(r.width, r.height * LETTERBOX) * 1.04;
      f.style.width = w + 'px'; f.style.height = (w * 9 / 16) + 'px';
    };
    const heroRO = new ResizeObserver(fit); heroRO.observe(hero);
    // Clip window: edit data-start / data-end (seconds) in index.html
    const START = +vwrap.dataset.start || 0;
    const END = +vwrap.dataset.end || 0;
    let clipTimer;
    window.onYouTubeIframeAPIReady = () => {
      const id = vwrap.dataset.yt;
      const player = new YT.Player('ytHero', {
        videoId: id,
        playerVars: { autoplay: 1, mute: 1, controls: 0, start: START, ...(END ? { end: END } : { loop: 1, playlist: id }), playsinline: 1, rel: 0, modestbranding: 1, disablekb: 1, fs: 0, iv_load_policy: 3 },
        events: {
          onReady: e => { e.target.mute(); e.target.playVideo(); fit(); },
          onStateChange: e => {
            if (e.data === YT.PlayerState.PLAYING && !vwrap.classList.contains('is-ready')) {
              setTimeout(() => vwrap.classList.add('is-ready'), 400);
              const note = $('.hero__note'); if (note) { note.innerHTML = '<b>SunShifter in the field.</b> Footage: Westhill Innovation.'; note.hidden = false; }
              // Loop the clip just before its end so YouTube's end screen never shows
              if (END) clipTimer = setInterval(() => {
                if (player.getCurrentTime() >= END - 0.3) player.seekTo(START, true);
              }, 200);
            }
            if (e.data === YT.PlayerState.ENDED) { e.target.seekTo(START, true); e.target.playVideo(); }
          }
        }
      });
    };
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api'; tag.async = true;
    tag.onerror = () => vwrap.remove(); // image fallback stays
    document.head.appendChild(tag);
  }

  $('#yr').textContent = new Date().getFullYear();
})();

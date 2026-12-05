/* Freedom for Animals — site behaviour (no dependencies) */
(() => {
  const doc = document.documentElement;
  doc.classList.add('js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cfg = () => window.F4A_CONFIG || {};

  /* Header shadow on scroll */
  const header = document.querySelector('[data-header]');
  const onScroll = () => header && header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Mobile menu */
  const nav = document.querySelector('[data-mobile-nav]');
  const openBtn = document.querySelector('[data-menu-open]');
  const closeBtn = document.querySelector('[data-menu-close]');
  const setMenu = (open) => {
    if (!nav) return;
    nav.hidden = !open;
    document.body.classList.toggle('menu-open', open);
    openBtn && openBtn.setAttribute('aria-expanded', String(open));
    (open ? closeBtn : openBtn)?.focus();
  };
  openBtn?.addEventListener('click', () => setMenu(true));
  closeBtn?.addEventListener('click', () => setMenu(false));
  nav?.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (nav && !nav.hidden) setMenu(false);
      document.querySelectorAll('details.lang[open]').forEach((d) => d.removeAttribute('open'));
    }
  });
  /* Close language menu on outside click */
  document.addEventListener('click', (e) => {
    document.querySelectorAll('details.lang[open]').forEach((d) => { if (!d.contains(e.target)) d.removeAttribute('open'); });
  });
  /* Remember chosen language */
  document.querySelectorAll('a[hreflang]').forEach((a) =>
    a.addEventListener('click', () => { try { localStorage.setItem('f4a-lang', a.getAttribute('hreflang')); } catch (_) {} })
  );

  /* Reveal on scroll */
  const reveals = document.querySelectorAll('.reveal');
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  /* Count-up numbers: animates the digits, keeps the original formatting (e.g. "10,000+", "72%") */
  const counters = document.querySelectorAll('[data-count]');
  const animate = (el) => {
    const final = el.getAttribute('data-count');
    const m = final.match(/^(\D*)([\d.,\s]+)(.*)$/);
    if (!m || /^\d{4}$/.test(final)) return; // leave years alone
    const [, pre, num, post] = m;
    const sep = (num.match(/[^\d]/) || [''])[0];
    const target = parseInt(num.replace(/\D/g, ''), 10);
    const fmt = (n) => (sep ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, sep) : String(n));
    const dur = 1400; const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + fmt(Math.round(target * e)) + post;
      if (p < 1) requestAnimationFrame(step); else el.textContent = final;
    };
    requestAnimationFrame(step);
  };
  if (!reduce && 'IntersectionObserver' in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { animate(en.target); cio.unobserve(en.target); } });
    }, { threshold: 0.5 });
    counters.forEach((el) => cio.observe(el));
  }

  /* Donate form: picks amount + frequency, then opens the donation platform */
  const donate = document.querySelector('[data-donate]');
  if (donate) {
    const label = donate.querySelector('[data-donate-label]');
    const custom = donate.querySelector('input[name="custom"]');
    const currency = '₪';
    const current = () => {
      const c = parseInt(custom.value, 10);
      if (c > 0) return c;
      const r = donate.querySelector('input[name="amount"]:checked');
      return r ? parseInt(r.value, 10) : 0;
    };
    const update = () => {
      const a = current();
      label.textContent = label.dataset.template + (a ? ` · ${a}${currency}` : '');
    };
    custom.addEventListener('input', () => {
      if (custom.value) donate.querySelectorAll('input[name="amount"]').forEach((r) => (r.checked = false));
      update();
    });
    donate.querySelectorAll('input[name="amount"]').forEach((r) => r.addEventListener('change', () => { custom.value = ''; update(); }));
    update();
    donate.addEventListener('submit', (e) => {
      e.preventDefault();
      const freq = donate.querySelector('input[name="freq"]:checked')?.value || 'once';
      const base = (freq === 'monthly' && cfg().donateMonthlyUrl) || cfg().donateUrl || donate.getAttribute('action');
      const url = new URL(base, location.href);
      const a = current();
      if (cfg().donateAmountParam && a) url.searchParams.set(cfg().donateAmountParam, a);
      window.open(url.toString(), '_blank', 'noopener');
    });
  }

  /* Forms: send through Web3Forms when a key is set in config.js, otherwise open the visitor's email app */
  document.querySelectorAll('form[data-form]').forEach((form) => {
    const status = form.querySelector('.form-status');
    const setStatus = (msg, cls) => { if (status) { status.textContent = msg; status.className = 'form-status ' + (cls || ''); } };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const kind = form.dataset.form;
      const interests = data.getAll('interest').join(', ');
      const key = cfg().web3formsKey;
      const to = cfg().contactEmail || 'contact@freedom4animals.org';

      if (!key) {
        const lines = [];
        data.forEach((v, k) => { if (k !== 'interest' && v) lines.push(`${k}: ${v}`); });
        if (interests) lines.push(`interest: ${interests}`);
        const subject = data.get('subject') || (kind === 'newsletter' ? 'Newsletter sign-up' : 'Website message');
        location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
        return;
      }

      setStatus(form.dataset.sending);
      const payload = Object.fromEntries(data.entries());
      if (interests) payload.interest = interests;
      payload.access_key = key;
      payload.form = kind;
      payload.language = document.documentElement.lang;
      payload.page = location.href;
      if (!payload.subject) payload.subject = kind === 'newsletter' ? 'Newsletter sign-up' : 'Website: ' + kind;
      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!json.success) throw new Error(json.message);
        form.reset();
        setStatus(form.dataset.success, 'is-ok');
      } catch (_) {
        setStatus(form.dataset.error, 'is-err');
      }
    });
  });
})();

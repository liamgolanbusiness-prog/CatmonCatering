/* קייטרינג קטמון — interactivity */
(() => {
  'use strict';

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- Year ---------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Sticky header shrink ---------- */
  const header = $('#siteHeader');
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle('is-scrolled', y > 12);
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile drawer ---------- */
  const ham = $('#hamburger');
  const drawer = $('#drawer');
  const scrim = document.createElement('div');
  scrim.className = 'drawer-scrim';
  document.body.appendChild(scrim);

  const setDrawer = (open) => {
    if (!ham || !drawer) return;
    drawer.dataset.open = String(open);
    drawer.setAttribute('aria-hidden', String(!open));
    ham.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('is-drawer-open', open);
  };
  ham?.addEventListener('click', () => setDrawer(drawer.dataset.open !== 'true'));
  scrim.addEventListener('click', () => setDrawer(false));
  $$('#drawer a').forEach(a => a.addEventListener('click', () => setDrawer(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setDrawer(false);
  });

  /* ---------- Smooth scroll for hash links ---------- */
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const t = $(id);
      if (!t) return;
      e.preventDefault();
      const top = t.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* ---------- IntersectionObserver reveals ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          en.target.classList.add('is-visible');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('is-visible'));
  }

  /* ---------- Count-up stats ---------- */
  const counters = $$('.num[data-count]');
  if ('IntersectionObserver' in window && !reduce) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const el = en.target;
        const target = parseInt(el.dataset.count, 10) || 0;
        const dur = 1400;
        const start = performance.now();
        const from = 0;
        const tick = (t) => {
          const p = Math.min(1, (t - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          const val = Math.round(from + (target - from) * eased);
          el.textContent = String(val);
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        cio.unobserve(el);
      });
    }, { threshold: .4 });
    counters.forEach(c => cio.observe(c));
  } else {
    counters.forEach(c => c.textContent = c.dataset.count);
  }

  /* ---------- Scroll-driven plate rotation ---------- */
  const plate = $('[data-rotate]');
  const stage = $('#plateStage');
  if (plate && stage && !reduce) {
    let raf = null;
    const update = () => {
      const rect = stage.getBoundingClientRect();
      const vh = window.innerHeight;
      const center = rect.top + rect.height / 2;
      const progress = (vh / 2 - center) / vh; // -ish range -1..1 as user scrolls
      const tilt = 56 + progress * 8;
      const spin = progress * 60;
      plate.style.transform = `rotateX(${tilt}deg) rotateZ(${spin}deg)`;
      raf = null;
    };
    const onScrollPlate = () => {
      if (raf) return;
      raf = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScrollPlate, { passive: true });
    update();
  }

  /* ---------- Magnetic buttons ---------- */
  if (!reduce && matchMedia('(hover:hover)').matches) {
    $$('.magnetic').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * 0.18}px, ${y * 0.22}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ---------- Menu filter ---------- */
  const tabs = $$('.tab');
  const dishes = $$('.dish');
  tabs.forEach(t => {
    t.addEventListener('click', () => {
      tabs.forEach(x => {
        x.classList.remove('is-active');
        x.setAttribute('aria-selected', 'false');
      });
      t.classList.add('is-active');
      t.setAttribute('aria-selected', 'true');
      const cat = t.dataset.cat;
      dishes.forEach(d => {
        const show = cat === 'all' || d.dataset.cat === cat;
        d.hidden = !show;
        if (show) {
          d.classList.add('is-visible');
        }
      });
    });
  });

  /* ---------- Testimonial controls ---------- */
  const rail = $('#testiRail');
  if (rail) {
    $$('.testi-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const dir = parseInt(btn.dataset.dir, 10) || 1;
        const card = rail.querySelector('.testi');
        const w = card ? card.getBoundingClientRect().width + 20 : 360;
        // RTL: forward (1) means scroll to next card on visual left, which is negative scrollLeft in RTL
        rail.scrollBy({ left: dir * -w, behavior: reduce ? 'auto' : 'smooth' });
      });
    });
  }

  /* ---------- Floating WA visibility ---------- */
  const wa = $('#waFloat');
  if (wa) {
    setTimeout(() => wa.classList.add('is-visible'), 600);
  }

  /* ---------- Order form -> WhatsApp ---------- */
  const form = $('#orderForm');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name   = (data.get('name')   || '').toString().trim();
    const phone  = (data.get('phone')  || '').toString().trim();
    const addr   = (data.get('addr')   || '').toString().trim();
    const people = (data.get('people') || '').toString().trim();
    const notes  = (data.get('notes')  || '').toString().trim();

    if (!name || !phone) {
      const missing = !name ? form.querySelector('[name="name"]') : form.querySelector('[name="phone"]');
      missing?.focus();
      missing?.classList.add('is-error');
      setTimeout(() => missing?.classList.remove('is-error'), 1400);
      return;
    }

    const lines = [
      `שלום! אשמח להזמין אוכל לשבת.`,
      ``,
      `שם: ${name}`,
      `טלפון: ${phone}`,
      addr   ? `כתובת: ${addr}`   : '',
      people ? `לכמות: ${people} סועדים` : '',
      notes  ? `הערות: ${notes}`  : ''
    ].filter(Boolean);

    const msg = encodeURIComponent(lines.join('\n'));
    window.open(`https://wa.me/972585550123?text=${msg}`, '_blank', 'noopener');
  });

  /* ---------- Active section in nav ---------- */
  const navLinks = $$('.nav-desktop a[href^="#"]');
  const sections = navLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const sio = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const id = '#' + en.target.id;
        navLinks.forEach(l => l.classList.toggle('is-current', l.getAttribute('href') === id));
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(s => sio.observe(s));
  }

  /* ---------- Hero parallax orbs ---------- */
  if (!reduce) {
    const orbs = $$('.orb');
    let oRaf = null;
    const moveOrbs = () => {
      const y = window.scrollY;
      orbs.forEach((o, i) => {
        const k = (i + 1) * 0.06;
        o.style.transform = `translateY(${y * k}px)`;
      });
      oRaf = null;
    };
    window.addEventListener('scroll', () => {
      if (oRaf) return;
      oRaf = requestAnimationFrame(moveOrbs);
    }, { passive: true });
  }
})();

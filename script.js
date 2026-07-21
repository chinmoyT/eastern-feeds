/* ============================================================
   EASTERN FEEDS — Main Script
   ============================================================ */

/* ---------- Navbar scroll & hamburger ---------- */
(function () {
  const navbar    = document.querySelector('.navbar');
  const hamburger = document.querySelector('.hamburger');
  const navLinks  = document.querySelector('.nav-links');

  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 40);
      backToTop.classList.toggle('show', window.scrollY > 400);
    });
  }

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      navLinks.classList.toggle('open');
    });
    /* Close mobile menu on link click */
    navLinks.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
      });
    });
  }

  /* Active nav link */
  const current = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === current || (current === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });
})();

/* ---------- Back to top ---------- */
const backToTop = document.createElement('a');
backToTop.href = '#top';
backToTop.className = 'back-to-top';
backToTop.setAttribute('aria-label', 'Back to top');
backToTop.innerHTML = '&#8679;';
document.body.appendChild(backToTop);

/* ---------- Fade-up on scroll ---------- */
(function () {
  const els = document.querySelectorAll('.fade-up');
  if (!els.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });

  els.forEach(el => io.observe(el));
})();

/* ---------- Contact form validation ---------- */
(function () {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const rules = {
    fullName:  { required: true,  min: 2,   msg: 'Please enter your full name (at least 2 characters).' },
    email:     { required: true,  email: true, msg: 'Please enter a valid email address.' },
    phone:     { required: false, pattern: /^[0-9\s\-\+\(\)]{7,15}$/, msg: 'Please enter a valid contact number.' },
    message:   { required: true,  min: 10,  msg: 'Please enter your message (at least 10 characters).' },
  };

  function validate(field) {
    const rule   = rules[field.name];
    const errEl  = field.closest('.form-group').querySelector('.err-msg');
    let   valid  = true;

    if (!rule) return true;

    if (rule.required && !field.value.trim()) {
      valid = false;
    } else if (rule.email && field.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
      valid = false;
    } else if (rule.min && field.value.trim().length < rule.min) {
      valid = false;
    } else if (rule.pattern && field.value.trim() && !rule.pattern.test(field.value.trim())) {
      valid = false;
    }

    field.classList.toggle('error', !valid);
    if (errEl) {
      errEl.textContent = valid ? '' : rule.msg;
      errEl.classList.toggle('show', !valid);
    }
    return valid;
  }

  /* Live validation */
  form.querySelectorAll('input, textarea').forEach(f => {
    f.addEventListener('blur', () => validate(f));
    f.addEventListener('input', () => {
      if (f.classList.contains('error')) validate(f);
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const fields = form.querySelectorAll('input[name], textarea[name]');
    let allValid = true;
    fields.forEach(f => { if (!validate(f)) allValid = false; });
    if (!allValid) return;

    const submitBtn = form.querySelector('[type="submit"]');

    const name    = form.querySelector('[name="fullName"]').value.trim();
    const email   = form.querySelector('[name="email"]').value.trim();
    const phone   = form.querySelector('[name="phone"]').value.trim();
    const subject = form.querySelector('[name="subject"]').value.trim() || 'Website Enquiry — Eastern Feeds';
    const message = form.querySelector('[name="message"]').value.trim();

    const bodyLines = [
      `Name: ${name}`,
      `Email: ${email}`,
      phone ? `Phone: ${phone}` : null,
      '',
      message,
    ].filter(l => l !== null).join('\n');

    const mailtoUrl =
      `mailto:easternfeeds@gmail.com` +
      `?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(bodyLines)}`;

    submitBtn.textContent = 'Opening…';
    submitBtn.disabled = true;

    /* Open the pre-filled email in the visitor's email client */
    const anchor = document.createElement('a');
    anchor.href = mailtoUrl;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    setTimeout(() => {
      const success = document.getElementById('formSuccess');
      if (success) success.classList.add('show');
      form.reset();
      submitBtn.textContent = 'Send Message ✉️';
      submitBtn.disabled = false;
      setTimeout(() => success && success.classList.remove('show'), 8000);
    }, 400);
  });
})();


/* ---------- Products filter ---------- */
(function () {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const prodItems  = document.querySelectorAll('.prod-item');
  if (!filterBtns.length || !prodItems.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const cat = btn.dataset.cat;
      prodItems.forEach(item => {
        const match = cat === 'all' || item.dataset.cat === cat;
        item.style.display = match ? '' : 'none';
      });
    });
  });
})();

/* ---------- Product showcase carousel ---------- */
(function () {
  const track   = document.getElementById('productCarousel');
  const outer   = track && track.closest('.car-outer');
  const prevBtn = document.querySelector('.car-prev');
  const nextBtn = document.querySelector('.car-next');
  const dotsEl  = document.getElementById('carDots');
  if (!track || !prevBtn || !nextBtn) return;

  const cards = Array.from(track.querySelectorAll('.product-card'));
  let current = 0;

  function getVisible() {
    const w = window.innerWidth;
    if (w > 1100) return 4;
    if (w > 760)  return 3;
    return 2;
  }

  function getGap() { return window.innerWidth <= 480 ? 12 : 20; }

  function cardWidth() {
    return cards[0] ? cards[0].offsetWidth + getGap() : 0;
  }

  function maxIndex() {
    return Math.max(0, cards.length - getVisible());
  }

  /* Build dots */
  function buildDots() {
    if (!dotsEl) return;
    dotsEl.innerHTML = '';
    const pages = maxIndex() + 1;
    for (let i = 0; i < pages; i++) {
      const d = document.createElement('button');
      d.className = 'car-dot' + (i === current ? ' active' : '');
      d.setAttribute('aria-label', `Go to slide ${i + 1}`);
      d.addEventListener('click', () => { current = i; update(); startAuto(); });
      dotsEl.appendChild(d);
    }
  }

  function updateDots() {
    if (!dotsEl) return;
    dotsEl.querySelectorAll('.car-dot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  }

  function update() {
    track.style.transform = `translateX(-${current * cardWidth()}px)`;
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current >= maxIndex();
    updateDots();
  }

  /* Auto-play */
  let autoTimer = null;

  function startAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => {
      current = current < maxIndex() ? current + 1 : 0;
      update();
    }, 1000);
  }

  function stopAuto() { clearInterval(autoTimer); }

  prevBtn.addEventListener('click', () => {
    if (current > 0) { current--; update(); }
    startAuto();
  });
  nextBtn.addEventListener('click', () => {
    if (current < maxIndex()) { current++; update(); }
    startAuto();
  });

  /* Touch / drag swipe */
  let startX = 0, dragging = false;
  outer.addEventListener('pointerdown', e => { startX = e.clientX; dragging = true; stopAuto(); });
  outer.addEventListener('pointerup',   e => {
    if (!dragging) return;
    dragging = false;
    const diff = startX - e.clientX;
    if (Math.abs(diff) > 50) {
      if (diff > 0 && current < maxIndex()) { current++; update(); }
      else if (diff < 0 && current > 0)    { current--; update(); }
    }
    startAuto();
  });
  outer.addEventListener('pointerleave', () => { dragging = false; });

  /* Pause on hover */
  outer.addEventListener('mouseenter', stopAuto);
  outer.addEventListener('mouseleave', startAuto);

  window.addEventListener('resize', () => {
    current = Math.min(current, maxIndex());
    buildDots();
    update();
  });

  buildDots();
  update();
  startAuto();
})();

/* ---------- Mobile Bottom Navigation (injected on all pages) ---------- */
(function () {
  const pages = [
    { href: 'index.html',    icon: '🏠', label: 'Home'     },
    { href: 'about.html',    icon: '🏢', label: 'About'    },
    { href: 'products.html', icon: '📦', label: 'Products' },
    { href: 'gallery.html',  icon: '📸', label: 'Gallery'  },
    { href: 'contact.html',  icon: '📞', label: 'Contact'  },
  ];

  const current = window.location.pathname.split('/').pop() || 'index.html';

  const nav = document.createElement('nav');
  nav.className = 'mobile-bottom-nav';
  nav.setAttribute('aria-label', 'Mobile page navigation');

  pages.forEach(p => {
    const a = document.createElement('a');
    const isActive = p.href === current;
    a.href = p.href;
    a.className = 'mbn-item' +
      (isActive ? ' active' : '') +
      (p.href === 'contact.html' ? ' mbn-contact' : '');
    if (isActive) a.setAttribute('aria-current', 'page');
    a.innerHTML =
      `<span class="mbn-icon" aria-hidden="true">${p.icon}</span>` +
      `<span class="mbn-label">${p.label}</span>`;
    nav.appendChild(a);
  });

  document.body.appendChild(nav);
})();

/* ── WhatsApp floating button toggle ── */
document.addEventListener('DOMContentLoaded', function () {
  const float  = document.getElementById('waFloat');
  const toggle = document.getElementById('waToggle');
  if (!float || !toggle) return;
  toggle.addEventListener('click', function (e) {
    e.stopPropagation();
    const open = float.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', function (e) {
    if (!float.contains(e.target)) {
      float.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
});

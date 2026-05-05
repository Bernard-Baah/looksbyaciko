/* ═══════════════════════════════════════════════════════════
   Looks by Aciko — script.js
   ═══════════════════════════════════════════════════════════ */

/* ─── NAVBAR scroll effect ─────────────────────────────── */
(function () {
  const navbar = document.getElementById('navbar');
  const THRESHOLD = 60;

  function onScroll() {
    if (window.scrollY > THRESHOLD) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();


/* ─── MOBILE NAV toggle ─────────────────────────────────── */
(function () {
  const toggle   = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  if (!toggle || !navLinks) return;

  toggle.addEventListener('click', function () {
    const open = navLinks.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });

  // Close on link click
  navLinks.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      navLinks.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
})();


/* ─── SMOOTH SCROLL (fallback for older browsers) ───────── */
(function () {
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const navH = document.getElementById('navbar').offsetHeight;
      const top  = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });
})();


/* ─── SCROLL REVEAL (IntersectionObserver) ──────────────── */
(function () {
  const elements = document.querySelectorAll('.scroll-reveal');
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          // Stagger sibling cards slightly
          const siblings = entry.target.parentElement
            ? Array.from(entry.target.parentElement.children).filter(
                function (el) { return el.classList.contains('scroll-reveal'); }
              )
            : [];
          const index = siblings.indexOf(entry.target);
          const delay = Math.min(index * 80, 400);

          setTimeout(function () {
            entry.target.classList.add('visible');
          }, delay);

          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  elements.forEach(function (el) { observer.observe(el); });
})();


/* ─── BOOKING FORM (Formspree + validation) ─────────────── */
(function () {
  const form        = document.getElementById('bookingForm');
  const successEl   = document.getElementById('formSuccess');
  const submitBtn   = document.getElementById('submitBtn');

  if (!form) return;

  // Set date min to today
  const dateInput = document.getElementById('date');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
  }

  // Simple required-field validation
  function validateForm() {
    let valid = true;
    form.querySelectorAll('[required]').forEach(function (field) {
      field.classList.remove('error');
      if (!field.value.trim()) {
        field.classList.add('error');
        valid = false;
      }
    });

    // Email format check
    const emailField = document.getElementById('email');
    if (emailField && emailField.value.trim()) {
      const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRx.test(emailField.value.trim())) {
        emailField.classList.add('error');
        valid = false;
      }
    }

    return valid;
  }

  // Remove error class on input
  form.querySelectorAll('input, select, textarea').forEach(function (field) {
    field.addEventListener('input', function () {
      field.classList.remove('error');
    });
  });

  form.addEventListener('submit', async function (e) {
    e.preventDefault();

    if (!validateForm()) {
      // Scroll to first error
      const firstError = form.querySelector('.error');
      if (firstError) {
        firstError.focus();
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    // Disable button and show loading state
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';

    try {
      const data     = new FormData(form);
      const response = await fetch(form.action, {
        method:  'POST',
        body:    data,
        headers: { 'Accept': 'application/json' }
      });

      if (response.ok) {
        // Show success message
        form.style.opacity = '0';
        form.style.transition = 'opacity 0.4s ease';
        setTimeout(function () {
          form.style.display = 'none';
          successEl.classList.add('show');
        }, 400);
      } else {
        const json = await response.json().catch(function () { return {}; });
        const msg  = (json.errors && json.errors[0] && json.errors[0].message)
          ? json.errors[0].message
          : 'Something went wrong. Please try again.';
        alert('⚠️ ' + msg);
        submitBtn.disabled    = false;
        submitBtn.textContent = 'Send Booking Request';
      }
    } catch (err) {
      alert('⚠️ Network error. Please check your connection and try again.');
      submitBtn.disabled    = false;
      submitBtn.textContent = 'Send Booking Request';
    }
  });
})();


/* ─── "Book This" service cards — pre-fill select ──────── */
(function () {
  const serviceMap = {
    'Bridal Glam':             'Bridal Glam',
    'Editorial / Photoshoot':  'Editorial / Photoshoot',
    'Special Occasion Glam':   'Special Occasion Glam',
    'Natural Glam':            'Natural Glam',
    'Makeup Lesson':           'Makeup Lesson',
    'Group / Bridal Party':    'Group / Bridal Party',
  };

  document.querySelectorAll('.btn-card').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      const card  = btn.closest('.service-card');
      if (!card) return;
      const title = card.querySelector('.card-title');
      if (!title) return;
      const name  = title.textContent.trim();
      const val   = serviceMap[name];
      const sel   = document.getElementById('service');
      if (sel && val) {
        sel.value = val;
      }
    });
  });
})();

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


/* ─── BOOKING FORM (Formspree + validation + estimate) ──── */
(function () {
  const form        = document.getElementById('bookingForm');
  const successEl   = document.getElementById('formSuccess');
  const submitBtn   = document.getElementById('submitBtn');

  if (!form) return;

  const PRICES = {
    sameDay: 150,   // 12–24 hours notice
    rush:    200,   // under 12 hours notice
    travel:  30,
    lashes:  5
  };

  const serviceEl   = document.getElementById('service');
  const lashesEl    = document.getElementById('lashes');
  const locTypeEl   = document.getElementById('locationType');
  const addressGrp  = document.getElementById('addressGroup');
  const addressEl   = document.getElementById('address');
  const dateEl      = document.getElementById('date');
  const timeEl      = document.getElementById('time');
  const estBody     = document.getElementById('estimateBody');
  const tierField   = document.getElementById('bookingTier');
  const estField    = document.getElementById('estimateField');

  // Set date min to today (local time, not UTC)
  if (dateEl) {
    const d = new Date();
    const today = d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0');
    dateEl.setAttribute('min', today);
  }

  function isHomeService() {
    return locTypeEl.value.indexOf('Home service') === 0;
  }

  // Show the address field only for home service
  function syncAddress() {
    const home = isHomeService();
    addressGrp.hidden = !home;
    if (home) {
      addressEl.setAttribute('required', '');
    } else {
      addressEl.removeAttribute('required');
      addressEl.classList.remove('error');
    }
  }

  // Hours between now and the requested appointment (null if incomplete)
  function hoursUntil() {
    if (!dateEl.value || !timeEl.value) return null;
    const when = new Date(dateEl.value + 'T' + timeEl.value);
    if (isNaN(when.getTime())) return null;
    return (when.getTime() - Date.now()) / 3600000;
  }

  function money(n) { return '$' + n; }

  function updateEstimate() {
    const opt = serviceEl.options[serviceEl.selectedIndex];
    const base = opt && opt.dataset.price ? Number(opt.dataset.price) : null;
    const hours = hoursUntil();
    let tier = '';
    let text = '';

    if (hours !== null) {
      if (hours < 0)        tier = 'invalid';
      else if (hours < 12)  tier = 'Rush (under 12 hours notice)';
      else if (hours < 24)  tier = 'Same-Day (12-24 hours notice)';
      else                  tier = 'Standard (24+ hours notice)';
    }

    if (tier === 'invalid') {
      text = 'That date and time has already passed. Please choose a later time.';
    } else if (tier.indexOf('Rush') === 0) {
      text = 'Rush appointment (under 12 hours notice): ' + money(PRICES.rush) +
        ' rate applies. I will confirm your total when I reply.';
    } else if (tier.indexOf('Same-Day') === 0) {
      text = 'Same-day booking (12–24 hours notice): ' + money(PRICES.sameDay) +
        ' rate applies. I will confirm your total when I reply.';
    } else if (serviceEl.value && base === null && locTypeEl.value) {
      text = serviceEl.value + ' is priced by quote. I will send your total when I reply. ' +
        'A $30 nonrefundable deposit secures your appointment.';
    } else if (base !== null && locTypeEl.value) {
      const starting = opt.dataset.starting === 'true';
      let total = base;
      const parts = [serviceEl.value + ' ' + (starting ? 'from ' : '') + money(base)];
      if (lashesEl.checked) { total += PRICES.lashes; parts.push('Luxe Lashes ' + money(PRICES.lashes)); }
      if (isHomeService())  { total += PRICES.travel; parts.push('Home service travel ' + money(PRICES.travel)); }
      text = (starting ? 'Estimated total: from ' : 'Estimated total: ') + money(total) + ' (' + parts.join(' + ') + '). ' +
        (starting ? 'I will confirm your final price when I reply. ' : '') +
        (tier ? 'Standard booking. ' : '') + 'A $30 nonrefundable deposit secures your appointment.';
    } else {
      text = 'Choose a service, location, date and time to see your estimate.';
    }

    estBody.textContent = text;
    estBody.classList.toggle('estimate-warn', tier === 'invalid');
    tierField.value = tier === 'invalid' ? '' : tier;
    estField.value = text;
    return tier;
  }

  [serviceEl, lashesEl, dateEl, timeEl].forEach(function (el) {
    el.addEventListener('input', updateEstimate);
    el.addEventListener('change', updateEstimate);
  });
  locTypeEl.addEventListener('change', function () { syncAddress(); updateEstimate(); });
  syncAddress();
  updateEstimate();

  // Required-field validation
  function validateForm() {
    let valid = true;
    form.querySelectorAll('[required]').forEach(function (field) {
      field.classList.remove('error');
      const empty = field.type === 'checkbox' ? !field.checked : !field.value.trim();
      if (empty) {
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

    // Appointment must be in the future
    if (updateEstimate() === 'invalid') {
      dateEl.classList.add('error');
      timeEl.classList.add('error');
      valid = false;
    }

    return valid;
  }

  // Remove error class on input
  form.querySelectorAll('input, select, textarea').forEach(function (field) {
    field.addEventListener('input', function () {
      field.classList.remove('error');
    });
    field.addEventListener('change', function () {
      field.classList.remove('error');
    });
  });

  // If the form service fails, let the client email the request instead
  const CONTACT_EMAIL = 'looksbyaciko@gmail.com';
  const errorEl = document.getElementById('formError');

  function showFallback() {
    const v = function (id) { const el = document.getElementById(id); return el ? el.value.trim() : ''; };
    const lines = [
      'Name: ' + v('fullName'),
      'Email: ' + v('email'),
      'Phone: ' + v('phone'),
      'Service: ' + v('service') + (lashesEl.checked ? ' + Luxe Lashes' : ''),
      'Location: ' + v('locationType') + (v('address') ? ' (' + v('address') + ')' : ''),
      'Date: ' + v('date'),
      'Time: ' + v('time'),
      'Booking tier: ' + tierField.value,
      'Estimate: ' + estField.value,
      'Notes: ' + v('notes'),
      'I understand the $30 nonrefundable deposit and the late policy.'
    ];
    const href = 'mailto:' + CONTACT_EMAIL +
      '?subject=' + encodeURIComponent('Booking request: ' + v('service') + ' on ' + v('date')) +
      '&body=' + encodeURIComponent(lines.join('\n'));

    errorEl.textContent = '';
    errorEl.appendChild(document.createTextNode(
      'Sorry, your request could not be sent right now. Nothing was lost: '));
    const a = document.createElement('a');
    a.href = href;
    a.textContent = 'tap here to email it to me instead';
    errorEl.appendChild(a);
    errorEl.appendChild(document.createTextNode(' (your details are filled in), or message me on Instagram.'));
    errorEl.hidden = false;
    errorEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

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

    errorEl.hidden = true;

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
        showFallback();
        submitBtn.disabled    = false;
        submitBtn.textContent = 'Send Booking Request';
      }
    } catch (err) {
      showFallback();
      submitBtn.disabled    = false;
      submitBtn.textContent = 'Send Booking Request';
    }
  });
})();


/* ─── "Book This" service cards — pre-fill select ──────── */
(function () {
  document.querySelectorAll('.btn-card').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const card  = btn.closest('.service-card');
      if (!card) return;
      const title = card.querySelector('.card-title');
      const sel   = document.getElementById('service');
      if (!title || !sel) return;
      sel.value = title.textContent.trim();
      sel.dispatchEvent(new Event('change'));
    });
  });
})();

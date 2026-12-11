/* RR Interior — interactions */
(function () {
  'use strict';

  // ----- Form endpoint (FormSubmit.co — delivers to this inbox) -----
  var FORM_EMAIL = 'rrinteriors.mumbai@gmail.com';
  var AJAX_ENDPOINT = 'https://formsubmit.co/ajax/' + FORM_EMAIL;

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // Year
  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();

  // ----- Header shadow + back-to-top -----
  var header = $('#header'), toTop = $('#to-top');
  function onScroll() {
    var sc = window.scrollY;
    header.classList.toggle('is-scrolled', sc > 10);
    toTop.classList.toggle('is-visible', sc > 700);
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  // ----- Mobile nav -----
  var burger = $('#burger'), nav = $('#nav');
  function closeNav() { nav.classList.remove('is-open'); burger.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; }
  burger.addEventListener('click', function () {
    var open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open); burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open)); document.body.style.overflow = open ? 'hidden' : '';
  });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', closeNav); });

  // ----- Active nav link on scroll -----
  var links = $$('.nav__link');
  var sections = links.map(function (l) { return $(l.getAttribute('href')); }).filter(Boolean);
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          links.forEach(function (l) { l.classList.toggle('is-active', l.getAttribute('href') === '#' + e.target.id); });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });

    // Reveal on scroll
    var rev = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-visible'); rev.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal').forEach(function (el, i) {
      el.style.transitionDelay = ((i % 4) * 70) + 'ms';
      rev.observe(el);
    });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('is-visible'); });
  }

  // ----- Hero slideshow -----
  var slides = $$('.hero__img'), si = 0;
  if (slides.length > 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setInterval(function () {
      slides[si].classList.remove('is-active');
      si = (si + 1) % slides.length;
      slides[si].classList.add('is-active');
    }, 6000);
  }

  // ----- Project filters -----
  var tiles = $$('.tile');
  $$('.filter').forEach(function (btn) {
    btn.addEventListener('click', function () {
      $$('.filter').forEach(function (b) { b.classList.remove('is-active'); b.setAttribute('aria-selected', 'false'); });
      btn.classList.add('is-active'); btn.setAttribute('aria-selected', 'true');
      var f = btn.dataset.filter;
      tiles.forEach(function (t) {
        var show = f === 'all' || t.dataset.cat.split(' ').indexOf(f) > -1;
        t.classList.toggle('is-hidden', !show);
        t.classList.remove('is-in'); if (show) { void t.offsetWidth; t.classList.add('is-in'); }
      });
    });
  });

  // ----- Lightbox -----
  var lb = $('#lightbox'), lbImg = $('#lb-img'), lbCap = $('#lb-cap'), current = 0;
  function visibleTiles() { return tiles.filter(function (t) { return !t.classList.contains('is-hidden'); }); }
  function show(i) {
    var list = visibleTiles(); if (!list.length) return;
    current = (i + list.length) % list.length;
    var t = list[current], img = $('img', t);
    lbImg.src = img.dataset.full || img.src; lbImg.alt = img.alt;
    lbCap.innerHTML = $('figcaption', t).innerHTML;
  }
  function openLb(t) { show(visibleTiles().indexOf(t)); lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; }
  function closeLb() { lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; }
  tiles.forEach(function (t) {
    t.tabIndex = 0;
    t.addEventListener('click', function () { openLb(t); });
    t.addEventListener('keydown', function (e) { if (e.key === 'Enter') openLb(t); });
  });
  $('.lightbox__close').addEventListener('click', closeLb);
  $('.lightbox__prev').addEventListener('click', function () { show(current - 1); });
  $('.lightbox__next').addEventListener('click', function () { show(current + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });

  // ----- Pre-select service from CTA buttons -----
  $$('[data-service]').forEach(function (b) {
    b.addEventListener('click', function () { var s = $('#f-service'); if (s) s.value = b.dataset.service; });
  });

  // ----- Enquiry form -----
  var form = $('#enquiry-form');
  if (!form) return;
  var status = $('#f-status'), submit = $('#f-submit'), label = $('.btn__label', submit);

  function setErr(input, msg) {
    var f = input.closest('.field'); if (!f) return;
    f.classList.toggle('has-error', !!msg);
    var e = $('.field__err', f); if (e) e.textContent = msg || '';
  }
  function validate(input) {
    var v = input.value.trim(), msg = '';
    if (input.required && !v) msg = 'This field is required.';
    else if (input.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = 'Please enter a valid email address.';
    else if (input.type === 'tel' && v && (v.replace(/\D/g, '').length < 10 || !/^[0-9+\s\-()]+$/.test(v))) msg = 'Please enter a valid phone number.';
    setErr(input, msg); return !msg;
  }
  var fields = $$('input[required], select[required]', form);
  fields.forEach(function (i) {
    i.addEventListener('blur', function () { validate(i); });
    i.addEventListener('input', function () { if (i.closest('.field').classList.contains('has-error')) validate(i); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = fields.map(validate).every(Boolean);
    if (!ok) { var bad = $('.has-error input, .has-error select', form); if (bad) bad.focus(); return; }
    if (form._honey.value) return; // bot

    var data = new FormData(form);
    data.append('_replyto', form.email.value.trim());
    status.className = 'form__status'; status.textContent = '';
    submit.classList.add('is-loading'); label.textContent = 'Sending…';

    fetch(AJAX_ENDPOINT, { method: 'POST', headers: { 'Accept': 'application/json' }, body: data })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, body: j }; }); })
      .then(function (res) {
        if (!res.ok || String(res.body.success) !== 'true') throw new Error(res.body.message || 'Submission failed');
        form.reset();
        status.className = 'form__status is-success';
        status.textContent = 'Thank you! Your enquiry has been sent. Our team will contact you shortly.';
      })
      .catch(function () {
        status.className = 'form__status is-error';
        status.innerHTML = 'Sorry, something went wrong. Please call or WhatsApp us at <a href="tel:+919769364691"><strong>+91 97693 64691</strong></a>.';
      })
      .then(function () { submit.classList.remove('is-loading'); label.textContent = 'Send Enquiry'; });
  });
})();

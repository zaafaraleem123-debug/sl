/* SL Skyline Construction - site behaviour */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.remove('no-js');
  doc.classList.add('js');
  var S = window.SITE || {};
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var params = new URLSearchParams(location.search);

  /* year */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* header shadow */
  var hdr = $('.hdr');
  var onScroll = function () { if (hdr) hdr.classList.toggle('scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* mobile menu */
  var burger = $('.burger'), nav = $('#nav');
  function setMenu(open) {
    if (!burger || !nav) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('open', open);
  }
  if (burger) {
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* reveal on scroll */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  /* existing / proposed slider */
  var cmp = $('.cmp');
  if (cmp) {
    var stage = $('.cmp-stage', cmp), range = $('.cmp-range', cmp), tabs = $$('.cmp-tabs button', cmp);
    var tEl = $('[data-t]', cmp), pEl = $('[data-p]', cmp), aEl = $('[data-a]', cmp);
    var touched = false, demo = null;
    var setPos = function (v) {
      v = Math.max(0, Math.min(100, v));
      stage.style.setProperty('--pos', v + '%');
      range.value = Math.round(v);
      range.setAttribute('aria-valuetext', Math.round(100 - v) + '% proposed');
    };
    var stopDemo = function () { touched = true; if (demo) { cancelAnimationFrame(demo); demo = null; } };
    range.addEventListener('input', function () { stopDemo(); setPos(+range.value); });
    range.addEventListener('pointerdown', stopDemo);
    var pick = function (btn) {
      tabs.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      stage.setAttribute('data-sc', btn.getAttribute('data-sc'));
      if (tEl) tEl.textContent = btn.getAttribute('data-title');
      if (pEl) pEl.textContent = btn.getAttribute('data-text');
      if (aEl) aEl.href = 'quote.html?service=' + encodeURIComponent(btn.getAttribute('data-key')) + '&note=' + encodeURIComponent(btn.getAttribute('data-issue'));
    };
    tabs.forEach(function (b) { b.addEventListener('click', function () { stopDemo(); pick(b); setPos(35); }); });
    pick(tabs[0]);
    /* one gentle sweep so people see it moves; stops the moment they touch it */
    if (!reduce) {
      var t0 = null;
      var frames = function (ts) {
        if (touched) return;
        if (t0 === null) t0 = ts;
        var t = (ts - t0) / 1000;
        var v;
        if (t < 0.9) v = 50;
        else if (t < 2.1) v = 50 - 32 * Math.sin(((t - 0.9) / 1.2) * Math.PI / 2);
        else if (t < 3.9) v = 18 + 60 * (0.5 - 0.5 * Math.cos(((t - 2.1) / 1.8) * Math.PI));
        else if (t < 4.9) v = 78 - 43 * Math.sin(((t - 3.9) / 1.0) * Math.PI / 2);
        else { setPos(35); demo = null; return; }
        setPos(v);
        demo = requestAnimationFrame(frames);
      };
      demo = requestAnimationFrame(frames);
    }
  }

  /* tabs */
  $$('[role="tablist"]').forEach(function (list) {
    var btns = $$('[role="tab"]', list), ind = $('.ind', list);
    var moveInd = function (btn) {
      if (!ind || !btn) return;
      ind.style.width = btn.offsetWidth + 'px';
      ind.style.transform = 'translateX(' + (btn.offsetLeft - 6) + 'px)';
    };
    var show = function (btn, focus) {
      btns.forEach(function (b) {
        var on = b === btn;
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.tabIndex = on ? 0 : -1;
        var p = document.getElementById(b.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
      });
      moveInd(btn);
      if (focus) btn.focus();
    };
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { show(b); });
      b.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = btns[(i + 1) % btns.length];
        if (e.key === 'ArrowLeft') n = btns[(i - 1 + btns.length) % btns.length];
        if (e.key === 'Home') n = btns[0];
        if (e.key === 'End') n = btns[btns.length - 1];
        if (n) { e.preventDefault(); show(n, true); }
      });
    });
    var want = params.get('tab'), start = btns[0];
    var hashEl = location.hash ? document.getElementById(location.hash.slice(1)) : null;
    btns.forEach(function (b) {
      if (want && b.getAttribute('data-id') === want) start = b;
      var p = document.getElementById(b.getAttribute('aria-controls'));
      if (hashEl && p && p.contains(hashEl)) start = b;
    });
    show(start);
    if (hashEl) setTimeout(function () { hashEl.scrollIntoView({ block: 'start' }); }, 60);
    window.addEventListener('resize', function () { moveInd($('[aria-selected="true"]', list)); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { moveInd($('[aria-selected="true"]', list)); });
  });

  /* prefill the quote form from links (?service=ext&note=...) */
  var qf = $('#quote-form');
  if (qf) {
    var svc = params.get('service');
    if (svc) svc.split(',').forEach(function (k) {
      var box = $('input[data-key="' + k.replace(/[^a-z]/g, '') + '"]', qf);
      if (box) box.checked = true;
    });
    var note = params.get('note');
    if (note) { var d = $('#q-details'); if (d && !d.value) d.value = note.slice(0, 300) + ' '; }
  }

  /* forms: write the message, then open WhatsApp or Messages */
  var LABELS = { service: 'Services', topic: 'Property', plans: 'Drawings', when: 'Start', details: 'Details', postcode: 'Postcode', subject: 'About', message: 'Message', name: 'Name' };
  var ORDER = ['service', 'subject', 'topic', 'plans', 'when', 'details', 'message', 'postcode', 'name'];
  var PC = /^[A-Z]{1,2}[0-9][A-Z0-9]?\s*[0-9][A-Z]{2}$/i;
  function fieldErr(input, msg) {
    var f = input.closest('.f');
    if (!f) return;
    f.classList.toggle('bad', !!msg);
    var e = $('.err', f);
    if (e) e.textContent = msg || '';
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function check(input) {
    var v = input.value.trim(), n = input.name, msg = '';
    if (input.required && !v) msg = n === 'postcode' ? 'Please add your postcode.' : n === 'name' ? 'Please add your name.' : 'Please fill this in.';
    else if (n === 'postcode' && v && !PC.test(v)) msg = 'That doesn’t look like a UK postcode.';
    else if (n === 'name' && v.length < 2) msg = 'Please add your name.';
    else if (n === 'details' && v.length < 10) msg = 'A few more words, please. What’s the job?';
    else if (n === 'message' && v.length < 5) msg = 'Please write a short message.';
    fieldErr(input, msg);
    return !msg;
  }
  function buildMessage(form) {
    var fd = new FormData(form), lines = [];
    ORDER.forEach(function (k) {
      var vals = fd.getAll(k).map(function (v) { return String(v).trim(); }).filter(Boolean);
      if (!vals.length) return;
      var v = vals.join(', ');
      if (k === 'postcode') v = v.toUpperCase().replace(/\s+/g, ' ');
      lines.push(LABELS[k] + ': ' + v);
    });
    return 'Hi ' + (S.name || 'there') + ', ' + (form.getAttribute('data-send') || 'a message') + ' from your website.\n\n' + lines.join('\n');
  }
  function urlFor(via, text) {
    if (via === 'sms') {
      var ios = /iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document;
      return 'sms:' + (S.phoneIntl || '') + (ios ? '&' : '?') + 'body=' + encodeURIComponent(text);
    }
    return 'https://wa.me/' + (S.whatsapp || '') + '?text=' + encodeURIComponent(text);
  }
  $$('form[data-send]').forEach(function (form) {
    var inputs = $$('input[required], textarea[required], input[name="postcode"]', form);
    inputs.forEach(function (i) {
      i.addEventListener('blur', function () { if (i.value.trim()) check(i); });
      i.addEventListener('input', function () { if (i.closest('.f.bad')) check(i); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = $('.status', form);
      var honey = $('input[name="_honey"]', form);
      if (honey && honey.value) return;
      var ok = true, first = null;
      inputs.forEach(function (i) { if (!check(i)) { ok = false; first = first || i; } });
      if (!ok) {
        status.className = 'status bad';
        status.textContent = 'Please check the highlighted fields.';
        first.focus();
        return;
      }
      var via = (e.submitter && e.submitter.value) || 'wa';
      var text = buildMessage(form), url = urlFor(via, text);
      form.setAttribute('data-last', url);
      var app = via === 'sms' ? 'Messages' : 'WhatsApp';
      var nameIn = $('input[name="name"]', form);
      var who = nameIn && nameIn.value.trim() ? ', ' + nameIn.value.trim().split(/\s+/)[0] : '';
      status.className = 'status';
      status.innerHTML = '';
      var b = document.createElement('b'); b.textContent = 'Thanks' + who + '. ';
      status.appendChild(b);
      status.appendChild(document.createTextNode('Your message is ready in ' + app + '. Press send there and ' + (S.contact || 'we') + ' will get back to you. Nothing opened? '));
      var a = document.createElement('a'); a.href = url; a.textContent = 'Open ' + app; a.setAttribute('data-open', via);
      if (via === 'wa') { a.target = '_blank'; a.rel = 'noopener'; }
      status.appendChild(a);
      status.appendChild(document.createTextNode(' or call '));
      var c = document.createElement('a'); c.href = S.phoneHref || '#'; c.textContent = S.phone || '';
      status.appendChild(c);
      status.appendChild(document.createTextNode('.'));
      if (via === 'wa') { var w = window.open(url, '_blank', 'noopener'); if (w) w.opener = null; }
      else location.href = url;
    });
  });

  /* cookie notice */
  var ck = $('.cookie');
  try {
    if (ck && !localStorage.getItem('sls-cookie-ok')) ck.hidden = false;
  } catch (e) { if (ck) ck.hidden = false; }
  if (ck) $('button', ck).addEventListener('click', function () {
    ck.hidden = true;
    try { localStorage.setItem('sls-cookie-ok', '1'); } catch (e) {}
  });
})();

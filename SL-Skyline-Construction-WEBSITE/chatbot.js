/* "Ask us" chat: set answers about the business, no AI and nothing sent anywhere */
(function () {
  'use strict';
  var S = window.SITE || {};
  var phone = S.phone || '07305 502441';
  var who = S.contact || 'us';
  var tel = '<a href="' + (S.phoneHref || '#') + '">' + phone + '</a>';
  var wa = '<a href="https://wa.me/' + (S.whatsapp || '') + '" target="_blank" rel="noopener">WhatsApp</a>';
  var quote = '<a href="quote.html">quote form</a>';

  var A = [
    [/price|cost|how much|quote|estimate|budget|cheap|expensive|£/i, 'Every house is different, so we don’t put prices online. Send a few photos on ' + wa + ' or use the ' + quote + ', and we’ll arrange to come out and give you a written price.'],
    [/area|cover|where.*(work|based)|locat|travel|birmingham|sandwell|walsall|wolverhampton|dudley|postcode|near me/i, 'We’re based in ' + (S.area || 'West Bromwich') + '. Send your postcode on ' + wa + ' or call ' + tel + ' and ' + who + ' will tell you straight away if we can take it on.'],
    [/planning|permitted|permission|council/i, 'It depends on the house and the project. Many single-storey extensions and loft conversions are permitted development, but not all. The Planning Portal and your council are the place to check, and we’ll talk it through when we visit. <a href="process.html">More on how we work</a>.'],
    [/regs|regulation|building control|sign.?off|certificate/i, 'Extensions, lofts, garage conversions and new builds almost always need building regulations approval. We’ll explain what yours needs at the site visit.'],
    [/party wall|neighbou?r/i, 'If the work is on or near a shared wall or boundary, you may need to give your neighbours notice under the Party Wall Act. Worth sorting early. Ask us when we visit.'],
    [/loft|dormer|attic|velux|hip/i, 'Yes, we do loft conversions: dormer, hip-to-gable and Velux. <a href="services.html?tab=build#loft">Loft conversions</a> or <a href="quote.html?service=loft">get a quote</a>.'],
    [/new.?build|new home|new house|plot|annex/i, 'Yes, we build new homes and annexes, from foundations to finish. <a href="services.html?tab=build#newbuild">New-build homes</a> or <a href="quote.html?service=newbuild">get a quote</a>.'],
    [/garage/i, 'Yes, garage conversions: a bedroom, office or extra living space. <a href="quote.html?service=garage">Get a quote</a>.'],
    [/extension|extend|kitchen extension|rear|side return|wrap|two.?storey|single.?storey|orangery/i, 'Yes, house extensions are a big part of what we do: single and two-storey, rear, side and wrap-around. <a href="services.html?tab=build#ext">Extensions</a> or <a href="quote.html?service=ext">get a quote</a>.'],
    [/kitchen|bathroom|tiling|tile|shower/i, 'Yes, we strip out, fit and finish kitchens and bathrooms. <a href="quote.html?service=kitchen">Get a quote</a>.'],
    [/renovat|refurb|knock|strip|plaster|modern/i, 'Yes, whole-house and room-by-room renovations, including knock-throughs. <a href="quote.html?service=refurb">Get a quote</a>.'],
    [/brick|wall|steel|rsj|point|structur/i, 'Yes, brickwork and structural work: new walls, openings, steels and repointing. <a href="quote.html?service=brick">Get a quote</a>.'],
    [/ground|drive|patio|drain|footing|foundation|slab/i, 'Yes, groundworks, drainage, driveways and patios. <a href="quote.html?service=ground">Get a quote</a>.'],
    [/roof/i, 'Roofs come as part of our extensions, lofts and new builds. For a roof-only job, ask ' + who + ' on ' + tel + '.'],
    [/how long|time ?scale|weeks|months|start|when can|availability|busy/i, 'It depends on the size of the job and approvals. ' + who + ' can give you an idea of timing and the next start date at the site visit. Call ' + tel + '.'],
    [/insur|guarantee|warrant|accredit|certif|fmb|trustmark/i, 'Good question to ask any builder. Please ask ' + who + ' directly on ' + tel + ', who can go through it with you.'],
    [/review|photo|picture|previous|past work|portfolio|example|gallery/i, 'Ask ' + who + ' on ' + wa + ' for photos of recent jobs.'],
    [/drawing|architect|plans|design/i, 'We can work from your architect’s drawings. Send them over with your enquiry. If you don’t have any yet, tell us and we’ll talk you through the next step.'],
    [/who|pardeep|owner|director|company|limited|ltd|registered/i, (S.name || 'SL Skyline Construction') + ' is a limited company registered in England and Wales in 2018. You’ll deal with ' + who + ' directly.'],
    [/whatsapp|photo/i, 'Send photos and a few words on ' + wa + '. It’s the quickest way to get started.'],
    [/call|phone|number|contact|speak|talk|email|text/i, 'Call or text ' + who + ' on ' + tel + ', or message on ' + wa + '.'],
    [/^(hi|hello|hey|hiya|good (morning|afternoon|evening)|salaam|sat sri akal)\b/i, 'Hello! What are you thinking of building? An extension, a loft, a new build?'],
    [/thank|cheers|ta\b|great|perfect/i, 'You’re welcome. When you’re ready, call ' + tel + ' or use the ' + quote + '.']
  ];
  var FALLBACK = 'I’m not sure about that one. ' + who + ' will know: call ' + tel + ' or message on ' + wa + '.';
  var CHIPS = ['Extensions', 'Loft conversions', 'How much?', 'Do I need planning?', 'Areas you cover'];

  var mk = document.querySelector('.logo .mk');
  var mkHtml = mk ? mk.outerHTML : '';
  var btn = document.createElement('button');
  btn.className = 'cb-btn';
  btn.type = 'button';
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'cb-box');
  btn.innerHTML = '<span class="cb-av"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg></span><span class="cb-l">Ask us</span>';
  var box = document.createElement('div');
  box.className = 'cb-box';
  box.id = 'cb-box';
  box.hidden = true;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'Questions for ' + (S.name || 'us'));
  box.innerHTML = '<div class="cb-head">' + mkHtml + '<div><b>' + (S.name || '') + '</b><small>Quick answers · or call ' + phone + '</small></div><button class="cb-x" type="button" aria-label="Close">×</button></div>' +
    '<div class="cb-log" aria-live="polite"></div><div class="cb-chips"></div>' +
    '<form class="cb-form"><label class="sr" for="cb-in">Your question</label><input id="cb-in" autocomplete="off" maxlength="200" placeholder="Type a question…"><button type="submit" aria-label="Send"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>';
  document.body.appendChild(box);
  document.body.appendChild(btn);
  var log = box.querySelector('.cb-log'), input = box.querySelector('#cb-in'), chips = box.querySelector('.cb-chips');

  function add(html, me) {
    var m = document.createElement('div');
    m.className = 'cb-msg ' + (me ? 'cb-me' : 'cb-bot');
    if (me) m.textContent = html; else m.innerHTML = html;
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    return m;
  }
  function answer(q) {
    for (var i = 0; i < A.length; i++) if (A[i][0].test(q)) return A[i][1];
    return FALLBACK;
  }
  function ask(q) {
    q = q.trim();
    if (!q) return;
    add(q, true);
    var t = add('<span class="cb-typing"><span></span><span></span><span></span></span>');
    setTimeout(function () { t.innerHTML = answer(q); log.scrollTop = log.scrollHeight; }, 420);
  }
  CHIPS.forEach(function (c) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = c;
    b.addEventListener('click', function () { ask(c); });
    chips.appendChild(b);
  });
  var greeted = false;
  function open(on) {
    box.hidden = !on;
    btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (on && !greeted) { greeted = true; add('Hi, thanks for stopping by. Ask about extensions, lofts, new builds, planning or pricing, and I’ll point you the right way.'); }
    if (on) setTimeout(function () { input.focus(); }, 50); else btn.focus();
  }
  btn.addEventListener('click', function () { open(box.hidden); });
  box.querySelector('.cb-x').addEventListener('click', function () { open(false); });
  box.addEventListener('keydown', function (e) { if (e.key === 'Escape') open(false); });
  box.querySelector('.cb-form').addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); input.value = ''; });
})();

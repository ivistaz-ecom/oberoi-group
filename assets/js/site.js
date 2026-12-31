/* The Oberoi Group — shared behaviour */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* Entrance: one quiet fade once the first screen is ready */
  const start = () => requestAnimationFrame(() => document.body.classList.add('ready'));
  const heroImg = $('.enter-img img');
  if (heroImg && !heroImg.complete) {
    heroImg.addEventListener('load', start, { once: true });
    heroImg.addEventListener('error', start, { once: true });
    setTimeout(start, 1200);
  } else start();

  /* Header shadow on scroll */
  const hdr = $('.hdr');
  const onScroll = () => hdr && hdr.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Reveal on scroll */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .08 }) : null;
  $$('.rv').forEach(el => io ? io.observe(el) : el.classList.add('in'));

  /* Overlays: menu + search */
  let lastFocus = null;
  const openOv = (id) => {
    const ov = document.getElementById(id); if (!ov) return;
    lastFocus = document.activeElement;
    ov.classList.add('open'); ov.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
    setTimeout(() => (ov.querySelector('input') || ov.querySelector('.close')).focus(), 60);
  };
  const closeOv = () => {
    $$('.overlay.open').forEach(o => { o.classList.remove('open'); o.setAttribute('aria-hidden', 'true'); });
    document.documentElement.style.overflow = '';
    lastFocus && lastFocus.focus();
  };
  $$('[data-open]').forEach(b => b.addEventListener('click', () => openOv(b.dataset.open)));
  $$('.overlay .close').forEach(b => b.addEventListener('click', closeOv));
  $$('.overlay a').forEach(a => a.addEventListener('click', () => closeOv()));
  addEventListener('keydown', e => { if (e.key === 'Escape') closeOv(); });

  /* Search across the site's pages and sections */
  const index = [
    ['A culture built on excellence', 'Home', 'index.html'],
    ['Our story', 'Home', 'index.html#our-story'],
    ['Hotel brands — Oberoi Hotels & Resorts, Trident Hotels, Maidens Hotel', 'Home', 'index.html#hotel-brands'],
    ['Group companies — EIH Limited, EIH Associated Hotels, EIH Aviation, Oberoi Flight Services', 'Home', 'index.html#group-companies'],
    ['Our initiatives — Saksham, Elements by Oberoi', 'Home', 'index.html#initiatives'],
    ['Careers', 'Home', 'index.html#careers'],
    ['Awards & recognition', 'Home', 'index.html#awards'],
    ['News & media — press room', 'Home', 'index.html#news'],
    ['Our history — High in the hills', 'Legacy & Culture', 'our-history.html'],
    ['Timeline 1922 to 2022 — Shimla, Calcutta, New Delhi, Udaipur', 'Our history', 'our-history.html#timeline'],
    ['Leadership — Three generations, one standard', 'Our history', 'our-history.html#leadership'],
    ['Mission, Vision & Dharma — What we stand for', 'Legacy & Culture', 'mission-vision-dharma.html'],
    ['Mission — Where every day begins', 'Mission, Vision & Dharma', 'mission-vision-dharma.html#mission'],
    ['Vision — What we are building towards', 'Mission, Vision & Dharma', 'mission-vision-dharma.html#vision'],
    ['Dharma — What guides every action', 'Mission, Vision & Dharma', 'mission-vision-dharma.html#dharma'],
    ['People philosophy — It begins with how we treat our own', 'Legacy & Culture', 'people-philosophy.html'],
    ['The ten principles — a career, not just a job', 'People philosophy', 'people-philosophy.html#principles'],
    ['Our commitment — training, environment, community', 'People philosophy', 'people-philosophy.html#commitment'],
  ];
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sIn = $('#q'), sOut = $('#results');
  const runSearch = () => {
    const q = sIn.value.trim().toLowerCase();
    const hits = q ? index.filter(r => (r[0] + ' ' + r[1]).toLowerCase().includes(q)) : index.slice(0, 6);
    sOut.innerHTML = hits.length
      ? hits.map(r => `<li><a href="${r[2]}">${esc(r[0])}<span>${esc(r[1])}</span></a></li>`).join('')
      : '<li class="pending" style="padding:16px 0">No matches. Try “history”, “dharma” or “careers”.</li>';
    $$('a', sOut).forEach(a => a.addEventListener('click', closeOv));
  };
  if (sIn) { sIn.addEventListener('input', runSearch); runSearch(); }

  /* Hover/focus lists that swap a picture (hotel brands, group companies) */
  $$('[data-swap]').forEach(list => {
    const img = document.getElementById(list.dataset.swap);
    const items = $$('[data-img]', list);
    const pick = it => {
      if (it.classList.contains('on')) return;
      items.forEach(i => { i.classList.toggle('on', i === it); i.setAttribute('aria-expanded', i === it); });
      if (img) {
        img.style.opacity = 0;
        setTimeout(() => { img.src = it.dataset.img; img.alt = it.dataset.alt || ''; img.style.opacity = 1; }, 180);
      }
    };
    items.forEach(it => {
      it.addEventListener('mouseenter', () => pick(it));
      it.addEventListener('focus', () => pick(it));
      it.addEventListener('click', () => pick(it));
    });
  });

  /* Accordions */
  $$('[data-acc]').forEach(acc => {
    const single = acc.dataset.acc === 'single';
    $$('.acc-btn', acc).forEach(b => b.addEventListener('click', () => {
      const open = b.getAttribute('aria-expanded') === 'true';
      if (single) $$('.acc-btn', acc).forEach(o => { o.setAttribute('aria-expanded', 'false'); document.getElementById(o.getAttribute('aria-controls')).hidden = true; });
      b.setAttribute('aria-expanded', String(!open));
      document.getElementById(b.getAttribute('aria-controls')).hidden = open;
      const ph = acc.dataset.photo && document.getElementById(acc.dataset.photo);
      if (ph && b.dataset.img && !open) ph.src = b.dataset.img;
    }));
  });

  /* Tabs (timeline, principles, leadership) */
  $$('[role=tablist]').forEach(list => {
    const tabs = $$('[role=tab]', list);
    const show = t => {
      tabs.forEach(x => {
        const on = x === t;
        x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; x.classList.toggle('past', tabs.indexOf(x) < tabs.indexOf(t));
        const p = document.getElementById(x.getAttribute('aria-controls'));
        if (p) { p.hidden = !on; if (on) { p.classList.remove('in'); requestAnimationFrame(() => p.classList.add('in')); } }
      });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => show(t));
      t.addEventListener('keydown', e => {
        const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (k) { e.preventDefault(); const n = tabs[(i + k + tabs.length) % tabs.length]; n.focus(); show(n); }
      });
    });
  });

  /* Sideways carousels */
  $$('[data-car]').forEach(car => {
    const track = $('.track', car);
    const step = d => {
      const card = track.firstElementChild; if (!card) return;
      track.scrollBy({ left: d * (card.getBoundingClientRect().width + 24), behavior: 'smooth' });
    };
    $$('[data-dir]', car).forEach(b => b.addEventListener('click', () => step(+b.dataset.dir)));
    track.addEventListener('keydown', e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
  });

}

/* Rev 2: founders crossfade + split-menu sections */
{
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  $$('[data-duo]').forEach(duo => {
    const figs = $$(':scope > figure, :scope > .who', duo), dots = $$('.duo-dots button', duo);
    let i = 0, timer = null;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const show = n => {
      i = (n + figs.length) % figs.length;
      figs.forEach((f, k) => { f.classList.toggle('on', k === i); f.setAttribute('aria-hidden', k !== i); });
      dots.forEach((d, k) => d.setAttribute('aria-pressed', k === i));
    };
    const play = () => { if (!still) { clearInterval(timer); timer = setInterval(() => show(i + 1), 5000); } };
    dots.forEach((d, k) => d.addEventListener('click', () => { show(k); play(); }));
    duo.addEventListener('mouseenter', () => clearInterval(timer));
    duo.addEventListener('mouseleave', play);
    duo.addEventListener('focusin', () => clearInterval(timer));
    play();
  });

  const items = $$('.mlist li');
  const openItem = li => {
    items.forEach(x => {
      const on = x === li, b = x.querySelector('button.mi'), sub = x.querySelector('.sub');
      x.classList.toggle('open', on && !!sub);
      if (b) b.setAttribute('aria-expanded', on && !!sub);
      if (sub) { sub.classList.remove('show'); if (on) requestAnimationFrame(() => requestAnimationFrame(() => sub.classList.add('show'))); }
    });
  };
  const wide = () => matchMedia('(min-width: 901px)').matches;
  items.forEach(li => {
    const b = li.querySelector('button.mi');
    li.addEventListener('mouseenter', () => { if (wide()) openItem(li); });
    if (b) b.addEventListener('click', () => openItem(li.classList.contains('open') && !wide() ? null : li));
  });
  const nav = document.querySelector('.mlist');
  if (nav) nav.addEventListener('mouseleave', () => { if (wide()) openItem(null); });
  document.querySelectorAll('[data-open="menu"]').forEach(b => b.addEventListener('click', () => openItem(null)));
}

/* Rev 7: Ten Principles — scrolling steps through the tabs (desktop) */
{
  const wrap = document.querySelector('[data-pp-scroll]');
  if (wrap) {
    const tabs = [...wrap.querySelectorAll('[role=tab]')];
    const bar = wrap.querySelector('.pp-progress i');
    wrap.style.setProperty('--steps', tabs.length);
    const wide = matchMedia('(min-width: 901px)');
    let cur = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
    const sticky = wrap.querySelector('.pp-sticky');
    const stickTop = () => parseFloat(getComputedStyle(sticky).top) || 0;
    /* Scroll length: the pinned block's own height plus a short stretch per tab */
    const size = () => { wrap.style.height = wide.matches ? (sticky.offsetHeight + (tabs.length - 1) * 170 + 40) + 'px' : ''; };
    const range = () => Math.max(1, wrap.offsetHeight - sticky.offsetHeight);
    const top = () => wrap.getBoundingClientRect().top + scrollY - stickTop();
    let ticking = false, driving = false;
    const onScroll = () => {
      ticking = false;
      if (!wide.matches) return;
      const r = Math.max(1, range());
      const p = Math.min(1, Math.max(0, (scrollY - top()) / r));
      if (bar) bar.style.width = (p * 100) + '%';
      const i = Math.min(tabs.length - 1, Math.floor(p * tabs.length));
      if (i !== cur) { cur = i; driving = true; tabs[i].click(); driving = false; }
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    addEventListener('resize', () => { size(); onScroll(); });
    size();
    /* A click on a tab (not from scrolling) moves the page to that tab's stretch */
    tabs.forEach((t, i) => t.addEventListener('click', () => {
      if (driving || !wide.matches) { cur = i; return; }
      cur = i;
      const r = range();
      scrollTo({ top: top() + (r * (i + 0.5)) / tabs.length, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }));
    onScroll();
  }
}

/* Rev 14: Vision statements — move one every 5 s until the last; edges blur */
{
  const car = document.querySelector('[data-vcar]');
  if (car) {
    const track = car.querySelector('.vtrack'), items = [...track.children];
    const prev = car.querySelector('[data-dir="-1"]'), next = car.querySelector('[data-dir="1"]');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const step = () => items[1].offsetLeft - items[0].offsetLeft;
    const max = () => track.scrollWidth - track.clientWidth;
    const maxK = () => Math.ceil(max() / step() - 0.01);
    const k = () => track.scrollLeft >= max() - 4 ? maxK() : Math.round(track.scrollLeft / step());
    const mark = () => {
      const w = car.getBoundingClientRect(); const L = w.left, R = w.right;
      items.forEach(it => { const r = it.getBoundingClientRect(); it.classList.toggle('partial', r.left < L - 2 || r.right > R + 2); });
      prev.disabled = track.scrollLeft < 4;
      next.disabled = track.scrollLeft > track.scrollWidth - track.clientWidth - 4;
    };
    /* Measure the page margin and card width in px: % inside a scroller resolves against the scroller itself */
    const size = () => {
      const r = car.getBoundingClientRect(), gap = 28, w = car.clientWidth;
      const bleed = Math.max(0, r.left), cw = innerWidth <= 800 ? innerWidth * 0.78 : (w - 3 * gap) / 3.45;
      car.style.setProperty('--bleed', bleed + 'px'); car.style.setProperty('--cw', cw + 'px');
    };
    size();
    const go = i => track.scrollTo({ left: Math.min(max(), Math.max(0, i) * step()), behavior: still ? 'auto' : 'smooth' });
    let timer = null, seen = false;
    const tick = () => { if (k() >= maxK()) { clearInterval(timer); timer = null; return; } go(k() + 1); };
    const play = () => { if (!still && !timer && k() < maxK()) timer = setInterval(tick, 5000); };
    const stop = () => { clearInterval(timer); timer = null; };
    prev.addEventListener('click', () => { stop(); go(k() - 1); });
    next.addEventListener('click', () => { stop(); go(k() + 1); });
    car.addEventListener('mouseenter', stop); car.addEventListener('mouseleave', () => { if (seen) play(); });
    track.addEventListener('scroll', () => requestAnimationFrame(mark), { passive: true });
    addEventListener('resize', () => { const i = k(); size(); track.scrollLeft = i * step(); mark(); });
    track.scrollLeft = 0;
    /* Start the 5 s rhythm once the statements come into view */
    new IntersectionObserver(([e]) => { if (e.isIntersecting && !seen) { seen = true; play(); } }, { threshold: .35 }).observe(car);
    mark();
  }
}

/* Rev 16: chapter player + paged chapter list */
(function(){
  document.querySelectorAll('[data-chapters]').forEach(function(sec){
    var items=[].slice.call(sec.querySelectorAll('.chap-list li')), per=6, page=0, pages=Math.ceil(items.length/per);
    var player=sec.querySelector('.chap-player'), title=sec.querySelector('.chap-title'), desc=sec.querySelector('.chap-desc'), yt=sec.querySelector('.chap-yt');
    var up=sec.querySelector('.chap-up'), down=sec.querySelector('.chap-down'), more=sec.querySelector('.chap-more'), range=sec.querySelector('.chap-range');
    var cur=items[0].querySelector('button');
    function show(p){
      page=Math.max(0,Math.min(pages-1,p));
      items.forEach(function(li,i){li.hidden=Math.floor(i/per)!==page});
      var a=page*per+1,b=Math.min(items.length,a+per-1);
      range.textContent='Showing chapters '+a+'–'+b;
      up.disabled=page===0; down.disabled=page===pages-1;
      var last=page===pages-1; more.textContent=last?'Earlier chapters':'Later chapters'; more.classList.toggle('up',last);
    }
    function poster(b){
      player.innerHTML='';
      var btn=document.createElement('button');btn.type='button';btn.className='chap-poster';
      btn.setAttribute('aria-label','Play Chapter '+b.dataset.n+': '+b.dataset.t);
      btn.innerHTML='<span class="ytc lg" aria-hidden="true"><b>'+b.dataset.t+'</b><i>'+b.dataset.s+'</i></span><span class="chap-play"><span aria-hidden="true"></span><em>Play Chapter '+b.dataset.n+'</em></span>';
      btn.addEventListener('click',function(){play(b)});
      player.appendChild(btn);
    }
    function play(b){
      var f=document.createElement('iframe');
      f.src='https://www.youtube-nocookie.com/embed/'+b.dataset.vid+'?autoplay=1&rel=0&modestbranding=1';
      f.title='Chapter '+b.dataset.n+': '+b.dataset.t;
      f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;
      player.innerHTML='';player.appendChild(f);
    }
    function select(b,autoplay){
      items.forEach(function(li){li.classList.remove('on');li.querySelector('button').removeAttribute('aria-current')});
      b.parentNode.classList.add('on');b.setAttribute('aria-current','true');cur=b;
      title.textContent='Chapter '+b.dataset.n+': '+b.dataset.t;
      desc.textContent=b.dataset.d;
      yt.href='https://www.youtube.com/watch?v='+b.dataset.vid;
      if(autoplay)play(b);else poster(b);
    }
    items.forEach(function(li){var b=li.querySelector('button');b.addEventListener('click',function(){select(b,true)})});
    player.querySelector('.chap-poster').addEventListener('click',function(){play(cur)});
    up.addEventListener('click',function(){show(page-1)});
    down.addEventListener('click',function(){show(page+1)});
    more.addEventListener('click',function(){show(page===pages-1?page-1:page+1)});
    show(0);
  });
})();

/* Rev 17: option B video slider + zoom-open player */
(function(){
  document.querySelectorAll('[data-v2]').forEach(function(sec){
    var track=sec.querySelector('.v2-track'), prev=sec.querySelector('.v2-prev'), next=sec.querySelector('.v2-next');
    var modal=sec.querySelector('.v2-modal'), box=sec.querySelector('.v2-box'), frame=sec.querySelector('.v2-frame'), close=sec.querySelector('.v2-close');
    var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches, from=null, busy=false;
    function step(){var c=track.querySelector('.vs2');return c?c.getBoundingClientRect().width+parseFloat(getComputedStyle(track).columnGap||0):300}
    function arrows(){var m=track.scrollWidth-track.clientWidth;prev.disabled=track.scrollLeft<4;next.disabled=track.scrollLeft>m-4}
    prev.addEventListener('click',function(){track.scrollBy({left:-step(),behavior:'smooth'})});
    next.addEventListener('click',function(){track.scrollBy({left:step(),behavior:'smooth'})});
    track.addEventListener('scroll',arrows,{passive:true});addEventListener('resize',arrows);arrows();
    function target(){var w=Math.min(innerWidth*.9,1280,(innerHeight*.86)*16/9),h=w*9/16;return{l:(innerWidth-w)/2,t:(innerHeight-h)/2,w:w,h:h}}
    function place(r){box.style.left=r.l+'px';box.style.top=r.t+'px';box.style.width=r.w+'px';box.style.height=r.h+'px'}
    function fromRect(b){var r=b.getBoundingClientRect();return{l:r.left,t:r.top,w:r.width,h:r.height}}
    function flip(a,z){var sx=a.w/z.w,sy=a.h/z.h;return 'translate('+(a.l-z.l)+'px,'+(a.t-z.t)+'px) scale('+sx+','+sy+')'}
    var D=reduce?0:650, E='cubic-bezier(.22,.61,.36,1)';
    function open(b){
      if(busy)return;busy=true;from=b;
      var a=fromRect(b),z=target();
      frame.innerHTML='<span class="ytc lg" aria-hidden="true"><b>'+b.dataset.t+'</b><i>'+b.dataset.s+'</i></span>';
      modal.hidden=false;document.documentElement.style.overflow='hidden';
      place(z);box.style.transition='none';box.style.transform=flip(a,z);box.style.borderRadius='24px';
      box.getBoundingClientRect();
      box.style.transition='transform '+D+'ms '+E+', border-radius '+D+'ms '+E;
      box.style.transform='none';box.style.borderRadius='16px';modal.classList.add('open');
      setTimeout(function(){
        var f=document.createElement('iframe');
        f.src='https://www.youtube-nocookie.com/embed/'+b.dataset.vid+'?autoplay=1&rel=0&modestbranding=1';
        f.title='Chapter '+b.dataset.n+': '+b.dataset.t;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;
        frame.appendChild(f);close.focus();busy=false;
      },D);
    }
    function shut(){
      if(busy||modal.hidden)return;busy=true;
      frame.innerHTML='<span class="ytc lg" aria-hidden="true"><b>'+from.dataset.t+'</b><i>'+from.dataset.s+'</i></span>';
      var z=target(),a=fromRect(from);
      box.style.transform=flip(a,z);box.style.borderRadius='24px';modal.classList.remove('open');
      setTimeout(function(){modal.hidden=true;frame.innerHTML='';box.style.transition='none';document.documentElement.style.overflow='';from.focus({preventScroll:true});busy=false},D);
    }
    sec.querySelectorAll('.v2card').forEach(function(b){b.addEventListener('click',function(){open(b)})});
    close.addEventListener('click',shut);sec.querySelector('.v2-scrim').addEventListener('click',shut);
    addEventListener('keydown',function(e){if(e.key==='Escape')shut()});
    addEventListener('resize',function(){if(!modal.hidden&&!busy)place(target())});
  });
})();

const menu = document.getElementById('menu');
const ouv = document.querySelector('.ouv');
const seuil = () => ouv ? Math.max(40, ouv.offsetTop + ouv.offsetHeight - 90) : 40;
const etatMenu = () => menu.classList.toggle('fond', scrollY > seuil());
addEventListener('scroll', etatMenu, { passive: true }); etatMenu();

// sous-menu : section en cours
const liens = [...document.querySelectorAll('.sommaire a')];
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  liens.forEach(a => {
    const on = a.getAttribute('href') === '#' + e.target.id;
    a.classList.toggle('actif', on);
    if (on) { const ul = a.closest('ul'); if (ul) ul.scrollTo({ left: a.offsetLeft - ul.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' }); }
  });
}), { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('.bloc').forEach(s => io.observe(s));

// visionneuse : une image, ou une petite galerie (data-suite="url::légende|url::légende")
const vue = document.getElementById('vue'), vImg = vue.querySelector('img'), vTxt = vue.querySelector('p');
vue.querySelectorAll('button').forEach((b, k) => k ? b.remove() : b.classList.add('fermer'));
const prec = Object.assign(document.createElement('button'), { type: 'button', className: 'nav prec', textContent: '←' });
const suiv = Object.assign(document.createElement('button'), { type: 'button', className: 'nav suiv', textContent: '→' });
const cpt = Object.assign(document.createElement('span'), { className: 'cpt' });
const T = window.t || (x => x); prec.setAttribute('aria-label', T('Image précédente')); suiv.setAttribute('aria-label', T('Image suivante'));
vue.append(prec, suiv, cpt);
// une vidéo de la page est déplacée dans la visionneuse : elle garde ce qu'elle a déjà chargé, donc elle démarre tout de suite
let pretee = null, place = null;
const rend = () => {
  if (!pretee) return;
  pretee.controls = false; pretee.muted = true; pretee.classList.remove('vue-vid');
  place.parent.insertBefore(pretee, place.suite); pretee.play().catch(() => {});
  pretee = null;
};
let liste = [], pos = 0;
const affiche = () => {
  const [src, alt, video] = liste[pos];
  vTxt.textContent = alt;
  rend();
  if (video) {
    vImg.hidden = true; vImg.removeAttribute('src');
    pretee = video; place = { parent: video.parentNode, suite: video.nextSibling };
    video.classList.add('vue-vid'); video.controls = true; vImg.after(video);
    video.muted = false; video.play().catch(() => { video.muted = true; video.play().catch(() => {}); });
  } else {
    vImg.hidden = false; vImg.src = src; vImg.alt = alt;
    [-1, 1].forEach(d => { const n = liste[(pos + d + liste.length) % liste.length]; if (n && !n[2]) new Image().src = n[0]; });
  }
  const plusieurs = liste.length > 1;
  prec.hidden = suiv.hidden = cpt.hidden = !plusieurs;
  cpt.textContent = (pos + 1) + ' / ' + liste.length;
};
const bouge = d => { if (liste.length > 1) { pos = (pos + d + liste.length) % liste.length; affiche(); } };
document.querySelectorAll('a.zoom').forEach(a => {
  const suite = (a.dataset.suite || '').split('|').filter(Boolean).map(x => x.split('::'));
  if (suite.length) { a.classList.add('serie'); a.dataset.n = '1 / ' + (suite.length + 1); }
  a.addEventListener('click', ev => {
    ev.preventDefault();
    const i = a.querySelector('img');
    const gal = !suite.length && a.closest('.photos, .panorama');
    if (gal) {
      const tous = [...gal.querySelectorAll('a.zoom')];
      liste = tous.map(x => [x.href, (x.querySelector('img') || {}).alt || '']); pos = tous.indexOf(a);
    } else { liste = [[a.href, i.alt], ...suite.map(([u, t]) => [u, t || i.alt])]; pos = 0; }
    affiche(); vue.showModal();
  });
});
prec.addEventListener('click', () => bouge(-1));
suiv.addEventListener('click', () => bouge(1));
vue.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') bouge(-1); if (e.key === 'ArrowRight') bouge(1); });
let x0 = null;
vue.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
vue.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) bouge(dx < 0 ? 1 : -1); x0 = null; });
vue.addEventListener('close', rend);
// sur téléphone, toucher un montage vidéo l'ouvre en grand, avec le son, et on glisse vers les autres
if (!matchMedia('(hover: hover)').matches) document.querySelectorAll('.mv-courts, .mv-longs').forEach(zone => {
  const figs = [...zone.querySelectorAll('figure')];
  figs.forEach((f, k) => f.addEventListener('click', ev => {
    if (ev.target.closest('button')) return;
    liste = figs.map(x => { const v = x.querySelector('video'); return [v.currentSrc || v.src, (x.querySelector('figcaption') || {}).textContent || v.getAttribute('aria-label') || '', v]; });
    pos = k;
    affiche(); vue.showModal();
  }));
  zone.classList.add('ouvrable');
});
vue.addEventListener('click', ev => { if (ev.target === vue || ev.target === vImg || ev.target.classList.contains('fermer')) vue.close(); });

// réels : le son sur chacun, et celui qu'on survole passe devant
document.querySelectorAll('.reels').forEach(zone => {
  const figs = [...zone.querySelectorAll('figure')];
  const coupe = (sauf) => figs.forEach(f => { if (f !== sauf) { const v = f.querySelector('video'); v.muted = true; f.classList.remove('son'); } });
  const son = (f, on) => {
    const v = f.querySelector('video');
    if (on) { coupe(f); v.muted = false; v.play().catch(() => { v.muted = true; f.classList.remove('son'); v.play(); }); }
    else v.muted = true;
    f.classList.toggle('son', on && !v.muted);
  };
  figs.forEach(f => {
    const b = f.querySelector('.son-bt'), v = f.querySelector('video');
    b.addEventListener('click', e => { e.stopPropagation(); son(f, v.muted); });
    const r = document.createElement('button');
    r.type = 'button'; r.className = 'revoir-bt'; r.setAttribute('aria-label', (window.t || (x => x))('Revoir depuis le début')); r.textContent = '↺';
    r.addEventListener('click', e => { e.stopPropagation(); v.currentTime = 0; v.play().catch(() => {}); });
    b.before(r);
    if (matchMedia('(hover: hover)').matches) {
      f.addEventListener('mouseenter', () => { v.currentTime = 0; son(f, true); });
      f.addEventListener('mouseleave', () => son(f, false));
    }
  });
});

// vidéos en lecture auto : elles repartent du début quand elles arrivent à l'écran, et se mettent en pause en dehors
const vuVid = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target;
  if (e.isIntersecting) { v.currentTime = 0; v.play().catch(() => {}); }
  else v.pause();
}), { threshold: 0.35 });
document.querySelectorAll('video[autoplay]').forEach(v => vuVid.observe(v));

// sous-menu : on arrive bien sur la section, même si des images se chargent pendant le défilement
document.querySelectorAll('.sommaire a[href^="#"]').forEach(a => a.addEventListener('click', ev => {
  const cible = document.querySelector(a.getAttribute('href'));
  if (!cible) return;
  ev.preventDefault();
  history.replaceState(null, '', a.getAttribute('href'));
  const marge = parseFloat(getComputedStyle(cible).scrollMarginTop) || 0;
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let essais = 0;
  const va = (doux) => scrollTo({ top: cible.getBoundingClientRect().top + scrollY - marge, behavior: doux && !calme ? 'smooth' : 'auto' });
  const verifie = () => {
    const ecart = Math.abs(cible.getBoundingClientRect().top - marge);
    if (ecart > 4 && essais++ < 6) { va(essais < 2); setTimeout(verifie, 450); }
  };
  va(true); setTimeout(verifie, 700);
}));

// carrousels à faire défiler
document.querySelectorAll('.caro').forEach(c => {
  const p = c.querySelector('.caro-piste'), n = c.querySelector('.caro-n'), [g, d] = c.querySelectorAll('.caro-bt'), tot = p.children.length;
  const maj = () => { const i = Math.round(p.scrollLeft / (p.clientWidth || 1)); n.textContent = (i + 1) + ' / ' + tot; g.disabled = i === 0; d.disabled = i === tot - 1; };
  g.addEventListener('click', () => p.scrollBy({ left: -p.clientWidth }));
  d.addEventListener('click', () => p.scrollBy({ left: p.clientWidth }));
  p.addEventListener('keydown', e => { if (e.key === 'ArrowRight') d.click(); if (e.key === 'ArrowLeft') g.click(); });
  p.addEventListener('scroll', maj, { passive: true }); maj();
});

// galeries défilantes sur téléphone : des petits points qui montrent qu'on peut glisser
document.querySelectorAll('.g3, .g4, .g5, .notices .pages, .ecrans').forEach(g => {
  const items = [...g.children]; if (items.length < 2) return;
  const pts = document.createElement('div'); pts.className = 'points-g'; pts.setAttribute('aria-hidden', 'true');
  pts.innerHTML = items.map(() => '<i></i>').join(''); g.after(pts);
  const maj = () => {
    if (g.scrollWidth <= g.clientWidth + 4) { pts.style.display = 'none'; return; } pts.style.display = '';
    const c = g.scrollLeft + g.clientWidth / 2; let k = 0, d = 1e9;
    items.forEach((it, i) => { const m = it.offsetLeft + it.offsetWidth / 2 - g.offsetLeft; const e = Math.abs(m - c); if (e < d) { d = e; k = i; } });
    if (g.scrollLeft < 8) k = 0; if (g.scrollLeft + g.clientWidth >= g.scrollWidth - 8) k = items.length - 1;
    [...pts.children].forEach((p, i) => p.classList.toggle('on', i === k));
  };
  g.addEventListener('scroll', maj, { passive: true }); addEventListener('resize', maj); addEventListener('load', maj); maj();
});

// le petit soleil de la bio tourne aussi quand on le touche sur téléphone
document.querySelectorAll('.accroche-bio').forEach(p => p.addEventListener('click', () => p.classList.toggle('tourne')));

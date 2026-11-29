{
  const pied = document.querySelector('footer');
  const titre = pied && pied.querySelector('h2');
  if (titre) {
    titre.setAttribute('aria-label', titre.textContent);
    titre.innerHTML = [...titre.textContent].map((c, i) => c === ' ' ? ' ' : `<span class="l" aria-hidden="true" style="--i:${i}">${c}</span>`).join('');
    new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) pied.classList.add('joue'); }), { threshold: 0.35 }).observe(pied);
  }
}

// pas de clic droit ni de glisser-déposer sur les images et les vidéos
document.addEventListener('contextmenu', e => { if (e.target.closest('img, video, picture, .zoom, .caro, .vid')) e.preventDefault(); });
document.addEventListener('dragstart', e => { if (e.target.closest('img, video, a')) e.preventDefault(); });

// menu téléphone
{
  const m = document.getElementById('menu'), nav = m && m.querySelector('nav');
  if (nav) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'burger'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'nav-principale');
    b.innerHTML = '<span>' + (window.t || (x => x))('Menu') + '</span><i aria-hidden="true"></i>';
    nav.id = 'nav-principale'; m.appendChild(b);
    const bascule = on => { m.classList.toggle('ouvert', on); document.body.classList.toggle('menu-ouvert', on); b.setAttribute('aria-expanded', on); b.firstChild.textContent = (window.t || (x => x))(on ? 'Fermer' : 'Menu'); };
    b.addEventListener('click', () => bascule(!m.classList.contains('ouvert')));
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => bascule(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape') bascule(false); });
  }
}

// « Mon CV » : une fenêtre avec l'aperçu du CV ATS, et les boutons pour l'ouvrir ou le télécharger
{
  const liens = document.querySelectorAll('a[data-cv]');
  if (liens.length) {
    const T = window.t || (x => x), pdf = liens[0].getAttribute('href');
    const d = document.createElement('dialog');
    d.className = 'fen-cv'; d.setAttribute('aria-labelledby', 'fen-cv-titre');
    d.innerHTML = `<div class="fen-cv-boite">
      <button type="button" class="fen-cv-x" aria-label="${T('Fermer')}">×</button>
      <div class="fen-cv-tete"><span class="fen-cv-tag">${T('Version ATS')}</span><h2 id="fen-cv-titre">${T('Mon CV')}</h2>
      <p>${T("C'est mon CV ATS : sobre et sans fioritures, pour être bien lu par les logiciels de recrutement. Les couleurs, les visuels et les projets, c'est tout le reste du site !")}</p></div>
      <div class="fen-cv-page"><img src="assets/cv/cv-apercu.webp" alt="${T('Aperçu du CV de Cloé Pérot')}" loading="lazy"></div>
      <div class="fen-cv-btns"><a class="b plein" href="${pdf}" download="CV_Cloe_Perot.pdf">${T('Télécharger le PDF')}</a><a class="b ligne" href="${pdf}" target="_blank" rel="noopener">${T('Ouvrir dans un onglet')}</a></div>
    </div>`;
    document.body.appendChild(d);
    liens.forEach(a => a.addEventListener('click', e => { e.preventDefault(); d.showModal(); }));
    d.querySelector('.fen-cv-x').addEventListener('click', () => d.close());
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
  }
}

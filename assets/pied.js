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

// « Mon CV » : une fenêtre avec deux versions, la créative et l'ATS, à voir, ouvrir ou télécharger
{
  const liens = document.querySelectorAll('a[data-cv]');
  if (liens.length) {
    const T = window.t || (x => x), en = window.langue === 'en';
    const V = {
      crea: en ? { pdf: 'assets/cv/CV_creatif_Cloe_Perot_EN.pdf', img: 'assets/cv/cv-creatif-apercu-en.webp', nom: 'Creative_Resume_Cloe_Perot.pdf', txt: T('Mon CV créatif, en PDF.') }
               : { pdf: 'assets/cv/CV_creatif_Cloe_Perot.pdf', img: 'assets/cv/cv-creatif-apercu.webp', nom: 'CV_creatif_Cloe_Perot.pdf', txt: T('Mon CV créatif, en PDF.') },
      ats: en ? { pdf: 'assets/cv/CV_Cloe_Perot_EN.pdf', img: 'assets/cv/cv-apercu-en.webp', nom: 'Resume_ATS_Cloe_Perot.pdf', txt: T('Mon CV au format ATS, en PDF.') }
              : { pdf: 'assets/cv/CV_Cloe_Perot.pdf', img: 'assets/cv/cv-apercu.webp', nom: 'CV_ATS_Cloe_Perot.pdf', txt: T('Mon CV au format ATS, en PDF.') }
    };
    const d = document.createElement('dialog');
    d.className = 'fen-cv'; d.setAttribute('aria-labelledby', 'fen-cv-titre');
    d.innerHTML = `<div class="fen-cv-boite">
      <button type="button" class="fen-cv-x" aria-label="${T('Fermer')}">×</button>
      <div class="fen-cv-tete"><div class="fen-cv-choix" role="tablist"><button type="button" role="tab" data-v="crea">${T('Version créative')}</button><button type="button" role="tab" data-v="ats">${T('Version ATS')}</button></div><h2 id="fen-cv-titre">${T('Mon CV')}</h2>
      <p class="fen-cv-txt"></p></div>
      <div class="fen-cv-page"><img alt="${T('Aperçu du CV de Cloé Pérot')}" loading="lazy"></div>
      <div class="fen-cv-btns"><a class="b plein fen-cv-dl">${T('Télécharger le PDF')}</a><a class="b ligne fen-cv-ou" target="_blank" rel="noopener">${T('Ouvrir dans un onglet')}</a></div>
    </div>`;
    document.body.appendChild(d);
    const montre = k => {
      const v = V[k];
      d.querySelectorAll('.fen-cv-choix button').forEach(b => b.setAttribute('aria-selected', b.dataset.v === k));
      d.querySelector('.fen-cv-txt').textContent = v.txt;
      d.querySelector('.fen-cv-page img').src = v.img;
      const dl = d.querySelector('.fen-cv-dl'); dl.href = v.pdf; dl.setAttribute('download', v.nom);
      d.querySelector('.fen-cv-ou').href = v.pdf;
    };
    d.querySelectorAll('.fen-cv-choix button').forEach(b => b.addEventListener('click', () => montre(b.dataset.v)));
    montre('crea');
    liens.forEach(a => a.addEventListener('click', e => { e.preventDefault(); d.showModal(); }));
    d.querySelector('.fen-cv-x').addEventListener('click', () => d.close());
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
  }
}

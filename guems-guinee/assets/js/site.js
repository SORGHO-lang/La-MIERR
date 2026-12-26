// Menu mobile
const bouton = document.querySelector('.ouvrir');
const menu = document.querySelector('.menu');
function basculer(ouvert) {
  menu.classList.toggle('ouvert', ouvert);
  bouton.setAttribute('aria-expanded', ouvert);
}
bouton.addEventListener('click', () => basculer(!menu.classList.contains('ouvert')));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.classList.contains('ouvert')) { basculer(false); bouton.focus(); }
});

// Formulaire : prépare le message dans WhatsApp ou dans les SMS du visiteur (aucun serveur requis)
const form = document.querySelector('form');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(form);
    const texte = `Bonjour GSE Guinée,\n\n${d.get('message')}\n\nBesoin : ${d.get('besoin')}\nNom : ${d.get('nom')}\nContact : ${d.get('coordonnees')}`;
    if (e.submitter && e.submitter.value === 'sms') {
      location.href = `sms:+${form.dataset.numero}?body=${encodeURIComponent(texte)}`;
    } else {
      window.open(`https://wa.me/${form.dataset.numero}?text=${encodeURIComponent(texte)}`, '_blank', 'noopener');
    }
  });
}

// En-tête réduit dès qu'on défile
const defile = () => document.documentElement.classList.toggle('bas', scrollY > 60);
addEventListener('scroll', defile, { passive: true });
defile();

// Apparition des blocs
const guetteur = new IntersectionObserver((vus) => {
  for (const v of vus) if (v.isIntersecting) { v.target.classList.add('vu'); guetteur.unobserve(v.target); }
}, { rootMargin: '0px 0px -12% 0px' });
document.querySelectorAll('[data-r]').forEach((e) => guetteur.observe(e));

// La pelle : articulations calculées à chaque image, vérins compris
const scene = document.querySelector('.scene');
if (scene) {
  const $ = (s) => scene.querySelector(s);
  const fleche = $('.fleche'), balancier = $('.balancier'), godet = $('.godet'), charge = $('.charge');
  const grains = [...scene.querySelectorAll('.terre circle')];
  const A = [342, 422], B = [216, 212], C = [136, 392]; // pivots
  // instant (0 à 1), angle de la flèche, du balancier, du godet, terre dans le godet
  const POSES = [[0, 0, 8, 10, 0], [.2, -13, 12, 18, 0], [.42, -13, -16, -28, 1], [.62, 6, -8, -42, 1], [.76, 6, 14, -30, 1], [.86, 5, 16, 34, 0], [1, 0, 8, 10, 0]];
  const CYCLE = 9000;
  const rad = Math.PI / 180;
  const tourner = ([x, y], [cx, cy], a) => {
    const c = Math.cos(a * rad), s = Math.sin(a * rad);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  };
  const verin = (n, p, q) => {
    const m = [p[0] + (q[0] - p[0]) * .56, p[1] + (q[1] - p[1]) * .56];
    for (const [cl, u, v] of [['a', p, m], ['b', m, q]]) {
      const l = $('.' + n + cl);
      l.setAttribute('x1', u[0]); l.setAttribute('y1', u[1]); l.setAttribute('x2', v[0]); l.setAttribute('y2', v[1]);
    }
  };
  const dessiner = (t) => {
    let i = 1;
    while (POSES[i][0] < t) i++;
    const p = POSES[i - 1], q = POSES[i];
    let k = (t - p[0]) / (q[0] - p[0]);
    k = k * k * (3 - 2 * k);
    const [, f, b, g, c] = p.map((v, n) => v + (q[n] - v) * k);
    fleche.setAttribute('transform', `rotate(${f} ${A})`);
    balancier.setAttribute('transform', `rotate(${b} ${B})`);
    godet.setAttribute('transform', `rotate(${g} ${C})`);
    charge.setAttribute('opacity', c);
    verin('v1', [318, 452], tourner([276, 290], A, f));
    verin('v2', tourner([296, 262], A, f), tourner(tourner([236, 188], B, b), A, f));
    // Terre qui tombe quand le godet se vide
    const bout = tourner(tourner([84, 452], B, b), A, f);
    grains.forEach((r, n) => {
      const z = (t - .8 - n * .012) / .1;
      r.setAttribute('opacity', z > 0 && z < 1 ? 1 : 0);
      if (z > 0 && z < 1) { r.setAttribute('cx', bout[0] - 24 + n * 9); r.setAttribute('cy', bout[1] + (512 - bout[1]) * z * z); }
    });
  };
  const calme = matchMedia('(prefers-reduced-motion: reduce)');
  const arret = document.querySelector('.pause');
  let visible = false, pause = false, temps = 0, avant = 0, tour = 0;
  const image = (maintenant) => {
    temps += Math.min(maintenant - avant, 50);
    avant = maintenant;
    dessiner((temps % CYCLE) / CYCLE);
    tour = requestAnimationFrame(image);
  };
  const regler = () => {
    cancelAnimationFrame(tour);
    scene.classList.toggle('fige', pause || !visible);
    if (visible && !pause && !calme.matches) { avant = performance.now(); tour = requestAnimationFrame(image); }
  };
  arret.addEventListener('click', () => {
    pause = !pause;
    arret.textContent = pause ? 'Relancer l’animation' : 'Mettre l’animation en pause';
    regler();
  });
  calme.addEventListener('change', regler);
  new IntersectionObserver(([v]) => { visible = v.isIntersecting; regler(); }).observe(scene);
  dessiner(0);
}

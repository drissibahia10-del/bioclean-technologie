// Génère toutes les pages HTML du site à partir de produits.json et secteurs.json.
// Usage, depuis la racine du dépôt : node outils/construire.mjs
import fs from 'node:fs';
import path from 'node:path';

const RACINE = path.resolve(import.meta.dirname, '..');
const lire = f => JSON.parse(fs.readFileSync(path.join(import.meta.dirname, f), 'utf8'));
const config = lire('config.json');
const secteurs = lire('secteurs.json');
const produits = lire('produits.json');

const existe = f => fs.existsSync(path.join(RACINE, f));
const icone = n => fs.readFileSync(path.join(import.meta.dirname, 'icones', n + '.svg'), 'utf8').trim()
  .replace('<svg', '<svg class="ic" aria-hidden="true" focusable="false"');
const ech = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Espaces insécables devant la ponctuation double, **gras** en <strong>
const typo = s => ech(s).replace(/ ([;:?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (L|litres)\b/g, '$1\u00a0$2').replace(/n° /g, 'n°\u00a0');
const t = s => typo(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
const tel = n => 'tel:+213' + n.replace(/\s/g, '').slice(1);
const joli = n => n.replace(/ /g, '\u00a0');
const wa = msg => `https://wa.me/${config.whatsapp}?text=${encodeURIComponent(msg)}`;
const MSG_DEVIS = 'Bonjour BCTA, je souhaite une demande de devis.';
const secteurDe = p => secteurs.find(s => s.slug === p.cat);
const parAlpha = [...produits].sort((a, b) => a.nom.localeCompare(b.nom, 'fr', { sensitivity: 'base' }));

// Une copie locale du document est utilisée si elle existe, sinon le fichier du site d’origine.
const doc = (r, f) => existe(`assets/documents/${f}`) ? `${r}assets/documents/${f}` : `${config.origine}/wp-content/uploads/2026/11/${f}`;
const estLocal = f => existe(`assets/documents/${f}`);
const lienDoc = (r, f, libelle, classe) =>
  `<a class="${classe}" href="${doc(r, f)}"${estLocal(f) ? '' : ' target="_blank" rel="noopener"'}>${icone('download')}<span>${libelle}</span></a>`;

const pages = [];

function page({ chemin, titre, description, actif = '', corps, image = 'assets/img/site/partage.jpg', index = true }) {
  const niveau = chemin ? chemin.split('/').filter(Boolean).length : 0;
  const r = '../'.repeat(niveau);
  const url = config.url + chemin;
  const lien = (href, texte, cle) => `<a href="${r}${href}"${actif === cle ? ' aria-current="page"' : ''}>${texte}</a>`;
  const accueil = r || './';
  const rubrique = chemin.startsWith('product/') || secteurs.some(s => s.slug === actif);
  const html = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${typo(titre)}</title>
<meta name="description" content="${ech(description)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="Bio Clean Technologie Algérie">
<meta property="og:title" content="${ech(titre)}">
<meta property="og:description" content="${ech(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${config.url}${image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#005b68">
<link rel="icon" href="${r}assets/img/site/favicon.svg" type="image/svg+xml">
<link rel="preload" href="${r}assets/polices/commissioner.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${r}assets/css/site.css">
<script src="${r}assets/js/site.js" defer></script>
</head>
<body>
<a class="evitement" href="#contenu">Aller au contenu</a>
<header class="entete">
<div class="cadre entete-ligne">
<a class="logo" href="${accueil}"><img src="${r}assets/img/site/logo-bcta.svg" width="126" height="90" alt="B.C.T.A – Bio Clean Technologie Algérie, accueil"></a>
<button class="menu-bouton" type="button" aria-expanded="false" aria-controls="menu"><span class="barres" aria-hidden="true"></span><span>Menu</span></button>
<nav class="menu" id="menu" aria-label="Navigation principale">
<ul>
<li><a href="${accueil}"${actif === 'accueil' ? ' aria-current="page"' : ''}>Accueil</a></li>
<li>${lien('a-propos/', 'À propos', 'a-propos')}</li>
<li class="a-sous-menu${rubrique ? ' actif' : ''}">${lien('nos-produits/', 'Nos produits', 'produits')}
<ul class="sous-menu">
${secteurs.map(s => `<li>${lien(s.slug + '/', typo(s.nom), s.slug)}</li>`).join('\n')}
</ul></li>
<li>${lien('nous-contacter/', 'Nous contacter', 'contact')}</li>
</ul>
<a class="bouton entete-tel" href="${tel(config.telephones[0])}">${icone('phone')}<span>${joli(config.telephones[0])}</span></a>
</nav>
</div>
</header>
<main id="contenu">
${corps(r)}
</main>
<footer class="pied">
<div class="cadre pied-grille">
<div class="pied-marque"><img src="${r}assets/img/site/logo-bcta-blanc.svg" width="154" height="110" alt="B.C.T.A – Bio Clean Technologie Algérie" loading="lazy"></div>
<div>
<h2>Nous retrouver</h2>
<ul class="pied-liste">
<li>${icone('map-pin')}<a href="${config.siege.maps}" target="_blank" rel="noopener"><strong>Siège social${'\u00a0'}:</strong> ${typo(config.siege.court)}</a></li>
<li>${icone('factory')}<a href="${config.production.maps}" target="_blank" rel="noopener"><strong>Production${'\u00a0'}:</strong> ${ech(config.production.adresse)}</a></li>
<li>${icone('mail')}<a href="mailto:${config.email}">${config.email}</a></li>
</ul>
</div>
<div>
<h2>Contact</h2>
<ul class="pied-liste">
${config.telephones.map(n => `<li>${icone('phone')}<a href="${tel(n)}">${joli(n)}</a></li>`).join('\n')}
</ul>
<a class="bouton bouton-clair" href="${r}nous-contacter/">Envoyer un message</a>
</div>
</div>
<div class="cadre pied-bas"><p>© ${config.annee} Bio Clean Technologie Algérie</p></div>
</footer>
<a class="whatsapp" href="${wa(MSG_DEVIS)}" target="_blank" rel="noopener" aria-label="Contactez-nous sur WhatsApp">${icone('whatsapp')}</a>
</body>
</html>
`;
  const f = path.join(RACINE, chemin, 'index.html');
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, html);
  if (index) pages.push(url);
}

const carteProduit = (r, p, niveau = 'h3') => `<li class="carte">
<img src="${r}assets/img/produits/${p.slug}.webp" width="266" height="198" alt="" loading="lazy">
<${niveau}><a href="${r}product/${p.slug}/">${typo(p.nom)}</a></${niveau}>
<span class="suite" aria-hidden="true">Lire la suite ${icone('arrow-right')}</span>
</li>`;

const grille = (r, liste, niveau) => `<ul class="grille-produits">\n${liste.map(p => carteProduit(r, p, niveau)).join('\n')}\n</ul>`;

const fil = (r, etapes) => `<nav class="fil" aria-label="Fil d’Ariane"><ol><li><a href="${r}">Accueil</a></li>${etapes.map(([nom, href]) =>
  href ? `<li><a href="${r}${href}">${typo(nom)}</a></li>` : `<li aria-current="page">${typo(nom)}</li>`).join('')}</ol></nav>`;

const TEXTE_APROPOS = `<p><strong>BIO CLEAN TECHNOLOGIE ALGÉRIE</strong> est une entreprise spécialisée dans la <strong>fabrication de solutions professionnelles d’entretien, de désinfection et de nettoyage</strong>.</p>
<p>Nous développons des produits efficaces, sûrs et conformes aux normes d’hygiène, destinés aussi bien aux professionnels qu’aux particuliers.</p>
<ul class="coches"><li>${icone('check')}Excellent rapport qualité–prix</li><li>${icone('check')}Produits testés et contrôlés</li></ul>`;

const collage = r => `<div class="collage">
<span class="forme forme-1"></span><span class="forme forme-2"></span>
<img class="collage-1" src="${r}assets/img/site/desinfection-bassin.webp" width="700" height="781" alt="Bidons et doseurs de produits de traitement posés au bord d’un bassin" loading="lazy">
<img class="collage-2" src="${r}assets/img/site/hygiene-atelier.webp" width="586" height="667" alt="Lavage des bottes à l’entrée d’un atelier alimentaire" loading="lazy">
<img class="collage-3" src="${r}assets/img/site/fromagerie-laiterie.webp" width="586" height="667" alt="Cuve de lait en fromagerie" loading="lazy">
</div>`;

const engagements = `<section class="engagements" aria-label="Nos engagements">
<div class="cadre"><ul>
<li><span>BCTA</span><strong>Disponibilité</strong> assurée</li>
<li><span>BCTA</span><strong>Produits</strong> variés</li>
<li><span>BCTA</span><strong>Qualité</strong> approuvée</li>
</ul></div>
</section>`;

/* ---------- Accueil ---------- */
page({
  chemin: '', actif: 'accueil',
  titre: 'Bio Clean Algérie | Désinfection & Nettoyage Industriel Agroalimentaire',
  description: 'Fabricant algérien de détergents et désinfectants professionnels pour l’agroalimentaire, les laiteries et fromageries, l’élevage et le traitement des eaux.',
  corps: r => `<section class="hero">
<div class="cadre hero-grille">
<div class="hero-texte">
<p class="surtitre">Fabricant algérien</p>
<h1>Détergents et désinfectants professionnels pour l’agroalimentaire</h1>
<p class="chapeau">Laiteries, fromageries, élevage, traitement des eaux${'\u00a0'}: des solutions de nettoyage et de désinfection fabriquées en Algérie, avec fiche technique et conseil de notre service technique.</p>
<p class="actions"><a class="bouton" href="${r}nous-contacter/">Demander un devis</a><a class="bouton bouton-contour" href="#secteurs">Voir les produits par secteur</a></p>
</div>
<div class="hero-image"><img src="${r}assets/img/site/cuves-inox.webp" width="1024" height="682" alt="Cuves en acier inoxydable dans une installation de production agroalimentaire" fetchpriority="high"></div>
</div>
</section>
<section class="reperes" aria-label="En bref">
<div class="cadre"><ul>
<li><a href="${r}a-propos/">${icone('factory')}Fabriqué en Algérie</a></li>
<li><a href="${r}nos-produits/">${icone('package-check')}${produits.length} références professionnelles</a></li>
<li><a href="#produits">${icone('file-text')}Fiches techniques disponibles</a></li>
<li><a href="${tel(config.telephones[0])}">${icone('headset')}<span>Conseil${'\u00a0'}: ${joli(config.telephones[0])}</span></a></li>
</ul></div>
</section>
<section class="section">
<div class="cadre duo">
${collage(r)}
<div class="duo-texte">
<p class="surtitre">À propos de Bio Clean Technologie Algérie</p>
<h2>Fabricant de produits d’entretien, de désinfection et de nettoyage</h2>
${TEXTE_APROPOS}
<p><a class="bouton" href="${r}nous-contacter/">Contact</a></p>
</div>
</div>
</section>
${engagements}
<section class="section section-teinte" id="secteurs">
<div class="cadre">
<p class="surtitre">Bio Clean Technologie Algérie</p>
<h2>Secteurs d’activité</h2>
<ul class="grille-secteurs">
${secteurs.map(s => carteSecteur(r, s)).join('\n')}
</ul>
</div>
</section>
<section class="section" id="produits">
<div class="cadre">
<p class="surtitre">Bio Clean Technologie Algérie</p>
<h2>Nos produits</h2>
${grille(r, parAlpha)}
</div>
</section>`
});

function carteSecteur(r, s, compte = false) {
  const n = produits.filter(p => p.cat === s.slug).length;
  return `<li class="secteur"><a href="${r}${s.slug}/">
<img src="${r}assets/img/secteurs/${s.slug}.webp" width="807" height="667" alt="" loading="lazy">
<span class="secteur-pied"><span class="secteur-icone">${icone(s.icone)}</span><strong>${typo(s.nom)}${compte ? `\u00a0(${n})` : ''}</strong><span class="secteur-lien">Voir les produits ${icone('arrow-right')}</span></span>
</a></li>`;
}

/* ---------- À propos ---------- */
page({
  chemin: 'a-propos/', actif: 'a-propos',
  titre: 'À propos – Bio Clean Technologie Algérie',
  description: 'Bio Clean Technologie Algérie fabrique des solutions professionnelles d’entretien, de désinfection et de nettoyage, testées et contrôlées.',
  corps: r => `<div class="cadre">${fil(r, [['À propos']])}</div>
<section class="section section-serree">
<div class="cadre duo">
${collage(r)}
<div class="duo-texte">
<p class="surtitre">BCTA | Bio Clean Technologie Algérie</p>
<h1 class="titre-page">Fabricant de produits d’entretien, de désinfection et de nettoyage</h1>
${TEXTE_APROPOS}
<p><a class="bouton" href="${r}nous-contacter/">Contact</a></p>
</div>
</div>
</section>
${engagements}`
});

/* ---------- Nos produits ---------- */
page({
  chemin: 'nos-produits/', actif: 'produits',
  titre: 'Nos produits – Bio Clean Technologie Algérie',
  description: `${produits.length} références professionnelles de nettoyage et de désinfection : agro-alimentaire, traitement des eaux, vétérinaire, laiterie et fromagerie.`,
  corps: r => `<div class="cadre">${fil(r, [['Nos produits']])}</div>
<section class="section section-serree">
<div class="cadre">
<h1 class="titre-page">Nos produits</h1>
<ul class="grille-secteurs">
${['agro-alimentaire', 'traitement-des-eaux', 'veterinaire', 'laiterie-et-fromagerie'].map(c => carteSecteur(r, secteurs.find(s => s.slug === c), true)).join('\n')}
</ul>
<p class="centre"><a class="bouton bouton-whatsapp" href="${wa(MSG_DEVIS)}" target="_blank" rel="noopener">${icone('whatsapp')}<span>Contactez-nous sur WhatsApp</span></a></p>
</div>
</section>`
});

/* ---------- Secteurs ---------- */
for (const s of secteurs) {
  const liste = parAlpha.filter(p => p.cat === s.slug);
  page({
    chemin: s.slug + '/', actif: s.slug,
    titre: `${s.nom} – Bio Clean Technologie Algérie`,
    description: s.fin,
    corps: r => `<div class="cadre">${fil(r, [['Nos produits', 'nos-produits/'], [s.nom]])}</div>
<section class="section section-serree">
<div class="cadre duo duo-secteur">
<div class="photo-secteur"><img src="${r}assets/img/secteurs/${s.slug}.webp" width="807" height="667" alt="${ech(s.alt)}" fetchpriority="high"></div>
<div class="duo-texte">
<h1 class="titre-page">${typo(s.h1)}</h1>
${s.intro.map(p => `<p>${t(p)}</p>`).join('\n')}
${s.sousTitre ? `<h2 class="petit-titre">${typo(s.sousTitre)}</h2>` : ''}
<ul class="coches">${s.points.map(p => `<li>${icone('check')}${typo(p)}</li>`).join('')}</ul>
<p>${typo(s.fin)}</p>
<p>${lienDoc(r, s.catalogue, 'Télécharger le catalogue du secteur (PDF)', 'bouton')}</p>
</div>
</div>
</section>
<section class="section section-teinte">
<div class="cadre">
<p class="surtitre">${typo(s.nom)}</p>
<h2>Découvrez nos produits du secteur</h2>
${grille(r, liste)}
</div>
</section>`
  });
  // Anciennes adresses de catégorie du site WordPress
  const d = path.join(RACINE, 'product-category', s.slug);
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, 'index.html'), `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><title>${typo(s.nom)}</title><meta name="robots" content="noindex"><link rel="canonical" href="${config.url}${s.slug}/"><meta http-equiv="refresh" content="0; url=../../${s.slug}/"></head>
<body><p><a href="../../${s.slug}/">Voir la page ${typo(s.nom)}</a></p></body></html>
`);
}

/* ---------- Fiches produit ---------- */
const DILUTION = {
  A: 'La dilution, la température et le temps de contact doivent respecter la notice d’utilisation et les performances validées pour l’application concernée. Notre service technique vous accompagne dans le choix du protocole.',
  B: 'La dilution, la température et le temps de contact doivent respecter la notice et les performances validées pour l’application concernée.',
  C: 'La dilution, la température, le temps de contact et les modalités de rinçage doivent respecter la notice et les performances validées pour l’application concernée.'
};
const PRECAUTIONS = {
  A: ['Consulter l’étiquette et la fiche de données de sécurité (FDS) avant utilisation. Porter les équipements de protection adaptés. Ne pas mélanger avec d’autres produits. Respecter les consignes de stockage dans l’emballage d’origine.'],
  B: ['Usage professionnel uniquement. Consulter l’étiquette et la fiche de données de sécurité (FDS) avant utilisation. Porter les équipements de protection adaptés. Ne pas mélanger avec d’autres produits. Respecter les consignes de stockage dans l’emballage d’origine.'],
  C: ['Usage professionnel uniquement. Consulter l’étiquette et la fiche de données de sécurité (FDS) avant utilisation. Porter les équipements de protection adaptés. Ne pas mélanger avec d’autres produits.',
    'Conserver dans l’emballage d’origine fermé, conformément aux conditions de stockage indiquées dans la fiche technique et la FDS.']
};
const CONSEIL = {
  A: 'Contactez notre équipe pour obtenir la fiche technique, la FDS et une recommandation adaptée à votre activité.',
  B: 'Notre service technique vous accompagne pour choisir le protocole et le conditionnement adaptés. La fiche technique et la FDS sont disponibles auprès de notre équipe.',
  C: 'Notre service technique vous accompagne dans le choix du protocole et du conditionnement adaptés.'
};
const SECTEUR_A = { 'laiterie-et-fromagerie': 'Laiteries et fromageries.', veterinaire: 'vétérinaire.' };

function corpsFiche(p) {
  if (p.modele === 'libre') return p.corps;
  const m = p.modele, blocs = [];
  if (m === 'C') blocs.push(['p', `**${p.titre}.** ${p.texte}`], ['h3', 'Domaines d’application']);
  else blocs.push(['p', `**${p.marque}** — ${p.texte}`], ['h3', 'Domaine d’application']);
  if (m === 'A') blocs.push(['p', `**Secteur :** ${SECTEUR_A[p.cat]}`]);
  blocs.push(['p', p.domaine || 'Industrie agroalimentaire — équipements, matériaux et usages compatibles selon la notice.']);
  blocs.push(['h3', 'Utilisation'], ['p', p.utilisation], ['p', DILUTION[m]]);
  if (p.cond) blocs.push(['h3', 'Conditionnement'], ['p', `${p.cond} — Usage professionnel uniquement.`]);
  blocs.push(['h3', 'Précautions et stockage']);
  const prec = [...PRECAUTIONS[m]];
  if (p.precautions) prec[0] = p.precautions;
  prec.forEach(x => blocs.push(['p', x]));
  blocs.push(['h3', 'Documentation et conseil'], ['p', CONSEIL[m]]);
  return blocs;
}
const rendu = blocs => blocs.map(([b, c]) => b === 'ul' ? `<ul>${c.map(x => `<li>${t(x)}</li>`).join('')}</ul>` : `<${b}>${t(c)}</${b}>`).join('\n');

for (const p of produits) {
  const s = secteurDe(p);
  const url = config.url + `product/${p.slug}/`;
  const e = encodeURIComponent;
  const partages = [
    ['Facebook', 'facebook', `https://www.facebook.com/sharer/sharer.php?u=${e(url)}`],
    ['X (Twitter)', 'x', `https://twitter.com/intent/tweet?url=${e(url)}&text=${e(p.nom)}`],
    ['Pinterest', 'pinterest', `https://pinterest.com/pin/create/button/?url=${e(url)}&description=${e(p.nom)}`],
    ['LinkedIn', 'linkedin', `https://www.linkedin.com/sharing/share-offsite/?url=${e(url)}`]
  ];
  const memes = parAlpha.filter(x => x.cat === p.cat);
  const i = memes.indexOf(p);
  const voisins = [...memes.slice(i + 1), ...memes.slice(0, i)].slice(0, 4);
  const pdf = `FT_PUBLIQUE_${p.pdf}.pdf`;
  const hdLocal = ['webp', 'png'].map(x => `assets/img/produits/hd/${p.slug}.${x}`).find(existe);
  page({
    chemin: `product/${p.slug}/`, actif: '',
    titre: `${p.nom} – Bio Clean Technologie Algérie`,
    description: `${p.titre}. ${p.texte}`,
    corps: r => {
      const petite = `${r}assets/img/produits/${p.slug}.webp`;
      const visuel = hdLocal
        ? `<img src="${r}${hdLocal}" width="800" height="1000" alt="Bidon ${ech(p.nom)} de Bio Clean Technologie Algérie">`
        : `<img src="${petite}" data-hd="${config.origine}/wp-content/uploads/${p.hd}" width="266" height="198" alt="Bidon ${ech(p.nom)} de Bio Clean Technologie Algérie">`;
      return `<div class="cadre">${fil(r, [['Nos produits', 'nos-produits/'], [s.nom, s.slug + '/'], [p.nom]])}</div>
<section class="section section-serree">
<div class="cadre fiche">
<div class="fiche-visuel">${visuel}</div>
<div class="fiche-resume">
<h1 class="titre-page">${typo(p.nom)}</h1>
<p class="chapeau"><strong>${typo(p.titre)}.</strong> ${t(p.texte)} Usage professionnel${p.slug === 'bio-pera-clean' ? ' uniquement' : ''}.</p>
<dl class="reference"><div><dt>UGS</dt><dd>${p.ugs}</dd></div><div><dt>Catégorie</dt><dd><a href="${r}${s.slug}/">${typo(s.nom)}</a></dd></div></dl>
<p class="actions"><a class="bouton" href="${r}nous-contacter/?produit=${e(p.nom)}&amp;secteur=${s.slug}">Demander un devis</a>${lienDoc(r, pdf, 'Télécharger la fiche technique (PDF)', 'bouton bouton-contour')}</p>
<p class="partage"><span>Partager${'\u00a0'}:</span>${partages.map(([n, ic, u]) => `<a href="${ech(u)}" target="_blank" rel="noopener" aria-label="Partager sur ${n}">${icone(ic)}</a>`).join('')}</p>
</div>
</div>
</section>
<section class="section section-teinte">
<div class="cadre">
<article class="description">
<h2>${typo(p.titreCorps || (p.modele === 'C' ? p.marque : p.titre))}</h2>
${rendu(corpsFiche(p))}
<p class="fiche-contact"><a href="${r}nous-contacter/?produit=${e(p.nom)}&amp;secteur=${s.slug}">Demander un devis</a> · <a href="mailto:${config.email}?subject=${e(p.nom)}">Contacter le service technique</a></p>
<p>Tél. / WhatsApp${'\u00a0'}: ${config.telephones.map(n => `<a href="${tel(n)}">${joli(n)}</a>`).join(' / ')}</p>
</article>
</div>
</section>
${voisins.length ? `<section class="section">
<div class="cadre">
<h2>Produits de même type</h2>
${grille(r, voisins)}
</div>
</section>` : ''}`;
    }
  });
}

/* ---------- Contact ---------- */
const lieu = (ic, titre, adresse, maps, carte, nomCarte) => `<li class="lieu">
<div class="lieu-texte"><span class="pastille">${icone(ic)}</span><div><h2>${titre}</h2><p>${typo(adresse)}</p>
<p><a href="${maps}" target="_blank" rel="noopener">Ouvrir dans Maps</a></p></div></div>
<iframe src="${ech(carte)}" title="${nomCarte}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
</li>`;
page({
  chemin: 'nous-contacter/', actif: 'contact',
  titre: 'Nous contacter – Bio Clean Technologie Algérie',
  description: 'Demande de devis, d’information ou d’assistance : téléphones, WhatsApp, e-mail et adresses de Bio Clean Technologie Algérie.',
  corps: r => `<div class="cadre">${fil(r, [['Nous contacter']])}</div>
<section class="section section-serree">
<div class="cadre contact-grille">
<div class="contact-intro">
<p class="surtitre">Informations de contact</p>
<h1 class="titre-page">Contactez-nous pour toute demande d’information ou d’assistance.</h1>
<div class="contact-directs">
<div><span class="pastille">${icone('phone')}</span><div><h2>Téléphones</h2>${config.telephones.map(n => `<p><a href="${tel(n)}">${joli(n)}</a></p>`).join('')}</div></div>
<div><span class="pastille">${icone('mail')}</span><div><h2>E-mail</h2><p><a href="mailto:${config.email}">${config.email}</a></p></div></div>
</div>
</div>
<form class="formulaire" id="formulaire" data-email="${config.email}" data-whatsapp="${config.whatsapp}" action="mailto:${config.email}" method="post" enctype="text/plain">
<h2>Formulaire de contact</h2>
<div class="champs">
<p><label for="nom">Nom et prénom</label><input id="nom" name="nom" type="text" autocomplete="name" maxlength="400" required></p>
<p><label for="telephone">Téléphone</label><input id="telephone" name="telephone" type="tel" autocomplete="tel" maxlength="40" required></p>
<p><label for="email">Adresse e-mail</label><input id="email" name="email" type="email" autocomplete="email" maxlength="400" required></p>
<p><label for="secteur">Secteur d’activité</label><select id="secteur" name="secteur" required><option value="">Choisir un secteur</option>${['agro-alimentaire', 'laiterie-et-fromagerie', 'traitement-des-eaux', 'veterinaire'].map(c => secteurs.find(s => s.slug === c)).map(s => `<option value="${s.slug}">${typo(s.nom)}</option>`).join('')}</select></p>
<p class="large"><label for="message">Votre message</label><textarea id="message" name="message" rows="6" maxlength="1500" required></textarea></p>
</div>
<p class="actions"><button class="bouton" type="submit" value="email">${icone('mail')}<span>Envoyer la demande</span></button><button class="bouton bouton-whatsapp" type="submit" value="whatsapp">${icone('whatsapp')}<span>Envoyer par WhatsApp</span></button></p>
<p class="aide">La demande s’ouvre toute prête dans votre messagerie ou dans WhatsApp${'\u00a0'}; il ne reste qu’à l’envoyer.</p>
<p class="etat" role="status"></p>
</form>
</div>
</section>
<section class="section section-teinte">
<div class="cadre"><ul class="lieux">
${lieu('map-pin', 'Siège social', config.siege.adresse, config.siege.maps, config.siege.carte, 'Carte du secteur du siège social, Boumerdès')}
${lieu('factory', 'Production', config.production.adresse, config.production.maps, config.production.carte, 'Carte d’Oued El Alleug, Blida')}
</ul></div>
</section>`
});

/* ---------- 404, sitemap, robots ---------- */
fs.writeFileSync(path.join(RACINE, '404.html'), `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page introuvable – Bio Clean Technologie Algérie</title>
<style>body{margin:0;min-height:100vh;display:grid;place-content:center;padding:24px;font:18px/1.6 system-ui,sans-serif;color:#10323a;background:#eef7f5}h1{margin:0 0 8px;font-size:32px;line-height:1.2;color:#005b68}p{margin:0 0 24px;max-width:46ch}a{display:inline-block;padding:13px 22px;background:#005b68;color:#fff;text-decoration:none;border-radius:0 18px 18px 0;font-weight:600}</style></head>
<body><main><h1>Cette page n’existe pas</h1><p>L’adresse a peut-être changé. Tous les produits et les coordonnées sont accessibles depuis l’accueil.</p><a href="/">Revenir à l’accueil</a></main>
<script>if(/\\.github\\.io$/.test(location.hostname))document.querySelector('a').href='/'+location.pathname.split('/')[1]+'/';</script></body></html>
`);
fs.writeFileSync(path.join(RACINE, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(u => `<url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(RACINE, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${config.url}sitemap.xml\n`);
fs.writeFileSync(path.join(RACINE, '.nojekyll'), '');
const distants = produits.filter(p => !estLocal(`FT_PUBLIQUE_${p.pdf}.pdf`)).length + secteurs.filter(s => !estLocal(s.catalogue)).length;
console.log(`${pages.length} pages générées. ${distants} PDF encore servis par ${config.origine}.`);

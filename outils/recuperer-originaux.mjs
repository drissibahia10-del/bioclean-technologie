// Copie dans le dépôt les 33 PDF et les photos haute définition encore hébergés sur l'ancien site,
// puis régénère les pages. À lancer tant que l'ancien site est en ligne : node outils/recuperer-originaux.mjs
import fs from 'node:fs';
import path from 'node:path';

const ici = import.meta.dirname;
const racine = path.resolve(ici, '..');
const lire = f => JSON.parse(fs.readFileSync(path.join(ici, f), 'utf8'));
const origine = process.env.ORIGINE || lire('config.json').origine;
const produits = lire('produits.json');
const pdfs = [...produits.map(p => `FT_PUBLIQUE_${p.pdf}.pdf`), ...lire('secteurs.json').map(s => s.catalogue)];

const aCopier = [
  ...pdfs.map(f => [`2026/11/${f}`, `assets/documents/${f}`, '%PDF']),
  ...produits.filter(p => !fs.existsSync(path.join(racine, `assets/img/produits/hd/${p.slug}.webp`)))
    .map(p => [p.hd, `assets/img/produits/hd/${p.slug}.png`, '\x89PNG'])
].filter(([, cible]) => !fs.existsSync(path.join(racine, cible)));

let echecs = 0;
for (const [source, cible, signature] of aCopier) {
  try {
    const rep = await fetch(`${origine}/wp-content/uploads/${source}`);
    if (!rep.ok) throw new Error(`réponse ${rep.status}`);
    const octets = Buffer.from(await rep.arrayBuffer());
    if (!octets.subarray(0, signature.length).equals(Buffer.from(signature, 'latin1'))) throw new Error('contenu inattendu');
    fs.mkdirSync(path.dirname(path.join(racine, cible)), { recursive: true });
    fs.writeFileSync(path.join(racine, cible), octets);
    console.log(`copié   ${cible}`);
  } catch (e) {
    echecs++;
    console.error(`ÉCHEC   ${source} : ${e.message}`);
  }
}
console.log(`${aCopier.length - echecs} fichiers copiés, ${echecs} en échec.`);
await import('./construire.mjs');
if (echecs) process.exitCode = 1;

// Menu mobile
const boutonMenu = document.querySelector('.menu-bouton');
const menu = document.getElementById('menu');
document.documentElement.classList.add('js');
const basculer = ouvert => {
  boutonMenu.setAttribute('aria-expanded', ouvert);
  menu.classList.toggle('ouvert', ouvert);
};
boutonMenu.addEventListener('click', () => basculer(boutonMenu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('ouvert')) { basculer(false); boutonMenu.focus(); }
});

// Photo produit : la vignette locale s'affiche d'abord, la version haute définition la remplace si elle est joignable
const photo = document.querySelector('img[data-hd]');
if (photo) {
  const hd = new Image();
  hd.onload = () => { photo.src = hd.src; photo.classList.add('nette'); };
  hd.src = photo.dataset.hd;
}

// Formulaire de contact : prépare un e-mail ou un message WhatsApp
const formulaire = document.getElementById('formulaire');
if (formulaire) {
  const { nom, telephone, email, secteur, message } = formulaire.elements;
  const infos = new URLSearchParams(location.search);
  if (infos.get('produit')) message.value = `Bonjour, je souhaite un devis pour ${infos.get('produit')}.\n`;
  if (infos.get('secteur')) secteur.value = infos.get('secteur');

  formulaire.addEventListener('submit', e => {
    e.preventDefault();
    const nomSecteur = secteur.selectedOptions[0].textContent;
    const texte = [
      message.value.trim(), '',
      `Nom et prénom : ${nom.value.trim()}`,
      `Téléphone : ${telephone.value.trim()}`,
      `E-mail : ${email.value.trim()}`,
      `Secteur d’activité : ${nomSecteur}`
    ].join('\n');
    const etat = formulaire.querySelector('.etat');
    if (e.submitter?.value === 'whatsapp') {
      window.open(`https://wa.me/${formulaire.dataset.whatsapp}?text=${encodeURIComponent(texte)}`, '_blank', 'noopener');
      etat.textContent = 'WhatsApp s’ouvre avec votre demande. Appuyez sur Envoyer dans la conversation.';
    } else {
      const objet = `Demande de devis – ${nomSecteur} – ${nom.value.trim()}`;
      location.href = `mailto:${formulaire.dataset.email}?subject=${encodeURIComponent(objet)}&body=${encodeURIComponent(texte.replace(/\n/g, '\r\n'))}`;
      etat.textContent = `Votre messagerie s’ouvre avec la demande. Si rien ne s’ouvre, écrivez à ${formulaire.dataset.email} ou utilisez WhatsApp.`;
    }
  });
}

import { Fragment } from 'react'
import type { CSSProperties } from 'react'

/* Deux grands titres en contour. Au survol (ou au focus clavier), une photo remplit les lettres
   de bas en haut. Un clic télécharge le PDF correspondant. */
const DOCUMENTS = [
  {
    id: 'boissons',
    lignes: ['La carte', 'des boissons'],
    img: '/mojito.jpg',
    fichier: '/pdf/carte-des-boissons.pdf',
    nomDownload: 'carte-des-boissons-le-bistrot-des-nuances.pdf',
    libelle: 'Télécharger la carte des boissons au format PDF',
    variante: '',
  },
  {
    id: 'menu',
    lignes: ['Le menu'],
    img: '/img/grill.jpg',
    fichier: '/pdf/menu.pdf',
    nomDownload: 'menu-le-bistrot-des-nuances.pdf',
    libelle: 'Télécharger le menu au format PDF',
    variante: ' carte-dl__item--menu',
  },
]

export default function Carte() {
  return (
    <section className="carte" id="carte" data-ground="creme" aria-labelledby="carte-titre">
      <div className="carte__inner">
        <header className="carte__head" data-reveal>
          <p className="eyebrow">Cuisine maison</p>
          <h2 id="carte-titre" className="sr-only">La carte</h2>
          <p className="lede carte__lede">
            Des produits frais, une cuisine généreuse qui change avec l’humeur du chef.
            Comptez 20 à 30 € par personne.
          </p>
        </header>

        <div className="carte-dl" data-reveal>
          {DOCUMENTS.map(d => (
            <a key={d.id} href={d.fichier} download={d.nomDownload} aria-label={d.libelle}
               className={`carte-dl__item${d.variante}`}
               style={{ '--img': `url('${d.img}')` } as CSSProperties}>
              <span className="carte-dl__word">
                <span className="carte-dl__outline">
                  {d.lignes.map((l, i) => <Fragment key={l}>{i > 0 && <br />}{l}</Fragment>)}
                </span>
                <span className="carte-dl__fill" aria-hidden="true">
                  {d.lignes.map((l, i) => <Fragment key={l}>{i > 0 && <br />}{l}</Fragment>)}
                </span>
              </span>
              <span className="carte-dl__cta">
                Télécharger au format PDF <span aria-hidden="true">↓</span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

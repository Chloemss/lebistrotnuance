import { useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { CARTE } from '../data'

/* La carte, écrite sur la page : un tableau sombre façon ardoise.
   À gauche l'index des catégories (onglets), à droite les plats avec leurs prix
   et une photo qui suit la catégorie. Navigation au clavier : flèches, Début, Fin. */
const PHOTOS: Record<string, { src: string; alt: string }> = {
  entrees:  { src: '/img/planche-burrata.webp', alt: 'Planche de burrata et antipasti du bistrot' },
  planches: { src: '/img/planche-melon.webp',   alt: 'Planche gourmande au melon' },
  salades:  { src: '/img/cesar-soleil.webp',    alt: 'La César du Bistrot, au soleil' },
  pates:    { src: '/img/planche-burrata.webp', alt: 'Burrata, pignons de pin et pistou' },
  mer:      { src: '/img/poulpe.webp',          alt: 'Fricassée de poulpes à la provençale' },
  terre:    { src: '/img/cote-boeuf.webp',      alt: 'Côte de bœuf grillée' },
  plats:    { src: '/img/bistrotier.webp',      alt: 'Le Bistrotier de bœuf' },
  douceurs: { src: '/img/terrasse-soir.webp',   alt: 'La terrasse du bistrot le soir' },
}

const euros = (p?: string) => (p ? `${p}\u00a0€` : '')

export default function Carte() {
  const [actif, setActif] = useState(0)
  const onglets = useRef<(HTMLButtonElement | null)[]>([])
  const cat = CARTE[actif]
  const photo = PHOTOS[cat.id] ?? { src: '/img/grill.webp', alt: 'Cuisine du bistrot' }

  const aller = (i: number) => {
    const n = (i + CARTE.length) % CARTE.length
    setActif(n)
    onglets.current[n]?.focus()
  }
  const touche = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); aller(actif + 1) }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); aller(actif - 1) }
    else if (e.key === 'Home') { e.preventDefault(); aller(0) }
    else if (e.key === 'End') { e.preventDefault(); aller(CARTE.length - 1) }
  }

  return (
    <section className="carte" id="carte" data-ground="creme" aria-labelledby="carte-titre">
      <div className="carte__inner">
        <header className="carte__head" data-reveal>
          <p className="eyebrow">Cuisine maison</p>
          <h2 id="carte-titre" className="titre">La carte <em>du bistrot.</em></h2>
          <p className="lede carte__lede">
            Des produits frais, une cuisine généreuse qui change avec l’humeur du chef.
            Comptez 20 à 30 € par personne.
          </p>
        </header>

        <div className="carte__board" data-reveal>
          <div className="carte__index" role="tablist" aria-label="Catégories de la carte"
               aria-orientation="vertical" onKeyDown={touche}>
            {CARTE.map((c, i) => (
              <button key={c.id} type="button" role="tab" id={`carte-tab-${c.id}`}
                      ref={el => { onglets.current[i] = el }}
                      aria-selected={i === actif} aria-controls="carte-panneau"
                      tabIndex={i === actif ? 0 : -1}
                      className="carte__tab" onClick={() => setActif(i)}>
                <span className="carte__num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <span className="carte__tab-t">{c.titre}</span>
              </button>
            ))}
          </div>

          <div className="carte__panneau" id="carte-panneau" role="tabpanel"
               aria-labelledby={`carte-tab-${cat.id}`} tabIndex={0}>
            <div className="carte__panneau-in" key={cat.id}>
              <div className="carte__liste">
                <h3 className="carte__cat">{cat.titre}</h3>
                {cat.note && <p className="carte__note">{cat.note}</p>}
                <ul>
                  {cat.plats.map(p => (
                    <li key={p.nom} className="carte__plat">
                      <div className="carte__ligne">
                        <span className="carte__nom">{p.nom}</span>
                        <span className="carte__pointilles" aria-hidden="true" />
                        <span className="carte__prix">{euros(p.prix)}</span>
                      </div>
                      {p.desc && <p className="carte__desc">{p.desc}</p>}
                    </li>
                  ))}
                </ul>
              </div>
              <figure className="carte__photo">
                <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async" width="800" height="1000" />
              </figure>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

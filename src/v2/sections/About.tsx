import { HORAIRES_AFFICHAGE } from '../data'
import './About.css'

/* À propos : le lieu en une phrase, trois portes d'entrée en photo (comme des cartes de visite),
   puis les horaires (aujourd'hui mis en avant). */
const PORTES = [
  { img: 'planche-entrees', titre: 'La cuisine maison', lien: '#carte', alt: 'Assiette d’entrées maison' },
  { img: 'lounge',          titre: 'Le bar & lounge',   lien: '#galerie', alt: 'Le coin lounge sous la pergola' },
  { img: 'devanture-nuit',  titre: 'Nous trouver',      lien: '#localisation', alt: 'La devanture du Bistrot des Nuances, le soir' },
]

export default function About() {
  const aujourdhui = (new Date().getDay() + 6) % 7

  return (
    <section className="About" id="a-propos" data-ground="sable" aria-labelledby="about-titre">
      <div className="About__content">
        <header className="About__header" data-reveal>
          <div>
            <p className="eyebrow">À propos</p>
            <h2 id="about-titre" className="titre" data-split>L’art du <br /><em>bien-recevoir</em></h2>
          </div>
          <p className="About__desc">
            Niché au cœur de Villeneuve-Loubet, à deux pas du Loup, ce lieu de vie hybride
            mise sur l’essentiel : cuisine maison généreuse, cocktails signatures, un grand parking
            et un accueil qui donne envie de revenir.
          </p>
        </header>

        <ul className="About__portes">
          {PORTES.map(p => (
            <li key={p.img} data-reveal="media">
              <a className="About__porte" href={p.lien}>
                <img src={`/img/${p.img}.webp`} alt={p.alt} loading="lazy" decoding="async" width="800" height="1000" />
                <span className="About__porte-titre">{p.titre}</span>
                <span className="About__porte-fleche" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </span>
              </a>
            </li>
          ))}
        </ul>

        <div className="About__pratique">
          <div className="About__horaires" data-reveal>
            <h3 className="About__label">Horaires d’ouverture</h3>
            <dl className="About__creneaux">
              {HORAIRES_AFFICHAGE.map(h => {
                const auj = h.idx.includes(aujourdhui)
                return (
                  <div key={h.jours} className={`About__creneau${auj ? ' is-today' : ''}`}>
                    <dt>{h.jours}{auj && <span className="About__auj">Aujourd’hui</span>}</dt>
                    <dd>{h.services.map(sv => <span key={sv}>{sv}</span>)}</dd>
                  </div>
                )
              })}
            </dl>
          </div>

        </div>
      </div>
    </section>
  )
}

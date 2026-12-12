import { HORAIRES_AFFICHAGE } from '../data'
import './About.css'

const ATOUTS = [
  {
    label: 'Restaurant & Bar',
    sub: 'Cuisine maison & cocktails',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 2v6a3 3 0 003 3h0a3 3 0 003-3V2M6 11v11M18 2c0 5-3 5-3 8v10"/>
      </svg>
    ),
  },
  {
    label: 'Sans réservation',
    sub: "Aucune réservation, l'impulsion du moment",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="M9 15l2 2 4-4"/>
      </svg>
    ),
  },
  {
    label: 'Parking',
    sub: 'À deux pas',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 17V7h4a3 3 0 010 6H9"/>
      </svg>
    ),
  },
  {
    label: 'Terrasse ombragée',
    sub: 'Les beaux jours à l\'ombre',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M23 12a11 11 0 00-22 0z"/><path d="M12 12v6a3 3 0 006 0"/>
      </svg>
    ),
  },
]

export default function About() {
  const aujourdhui = (new Date().getDay() + 6) % 7

  return (
    <section className="About" id="a-propos" data-ground="creme" aria-labelledby="about-titre">
      <div className="About__content">
        <header className="About__header">
          <p className="eyebrow">Le bistrot des nuances · Villeneuve-Loubet</p>
          <h2 id="about-titre" className="titre">Restaurant, bar <br />&amp; <em>lounge</em></h2>
        </header>

        <div className="About__grid">
          <div className="About__apropos">
            <h3 className="About__section-label">À propos</h3>
            <p className="About__desc">
              Restaurant, bar &amp; lounge pensé comme une guinguette contemporaine. Niché au cœur de Villeneuve-Loubet,
              ce lieu de vie hybride cultive l&apos;art du bien-recevoir : cuisine maison généreuse, cocktails signatures
              et atmosphère chaleureuse.
            </p>
            <div className="About__location">
              <span className="About__location-dot" aria-hidden="true" />
              <div>
                <strong className="About__location-name">Villeneuve-Loubet</strong>
                <span className="About__location-coords">43°37′N · 7°07′E</span>
              </div>
            </div>
          </div>

          <div className="About__schedule">
            <h3 className="About__section-label">Ouverture</h3>
            <dl className="About__schedule-timeline">
              {HORAIRES_AFFICHAGE.map(h => (
                <div key={h.jours} className={`About__schedule-slot${h.idx.includes(aujourdhui) ? ' is-today' : ''}`}>
                  <dt className="About__schedule-days">{h.jours}</dt>
                  <dd className="About__schedule-hours">
                    {h.services.map(sv => <span key={sv}>{sv}</span>)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <ul className="About__features">
          {ATOUTS.map(a => (
            <li className="About__feature" key={a.label}>
              <span className="About__feature-icon" aria-hidden="true">{a.icon}</span>
              <div className="About__feature-text">
                <strong className="About__feature-label">{a.label}</strong>
                <span className="About__feature-sub">{a.sub}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

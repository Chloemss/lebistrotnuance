import { CONTACT, HORAIRES_AFFICHAGE } from '../data'
import { useStatut } from '../lib'
import Guirlande from './Guirlande'

/* Réservation (bloc terracotta du site déployé) : titre centré, deux cartes (téléphone, e-mail),
   horaires en lignes, puis « Nous contacter ». Les horaires viennent de HORAIRES_AFFICHAGE. */
const IconTel = () => (
  <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
    <path fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"
      d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
  </svg>
)
const IconMail = () => (
  <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <path d="M3.5 6.5 12 13l8.5-6.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
)

export default function Contact() {
  const statut = useStatut()

  return (
    <section className="contact" id="contact" aria-labelledby="contact-titre">
      <Guirlande />

      <div className="contact__inner">
        <header className="contact__head" data-reveal>
          <p className="eyebrow">Réservation</p>
          <h2 id="contact-titre" className="titre">Réservez<br /><em>votre table</em></h2>
          <p className="lede">
            Réservez votre table et laissez-vous séduire par une cuisine authentique, dans un cadre chaleureux et élégant.
          </p>
          <p className={`status contact__status ${statut.ouvert ? 'status--open' : ''}`}>
            <span className="status__dot" aria-hidden="true" />{statut.texte}
          </p>
        </header>

        <div className="contact__cards" data-reveal>
          <div className="contact__card">
            <span className="contact__icon"><IconTel /></span>
            <span className="contact__k">Appelez-nous</span>
            {CONTACT.tel.map(t => (
              <a key={t.href} className="contact__val" href={t.href}>{t.label}</a>
            ))}
          </div>
          <a className="contact__card" href="mailto:lebistrotdesnuances@gmail.com">
            <span className="contact__icon"><IconMail /></span>
            <span className="contact__k">Écrivez-nous</span>
            <span className="contact__val">lebistrotdesnuances@gmail.com</span>
          </a>
        </div>

        <dl className="contact__horaires" data-reveal>
          {HORAIRES_AFFICHAGE.map(h => (
            <div key={h.jours} className="contact__hrow">
              <dt>{h.jours}</dt>
              <dd>{h.services.map(s => <strong key={s}>{s}</strong>)}</dd>
            </div>
          ))}
        </dl>

        <div className="contact__nous" data-reveal>
          <p className="eyebrow">Nous contacter</p>
          <div className="contact__grid">
            <a href={CONTACT.instagram} target="_blank" rel="noopener noreferrer">
              <span className="contact__k">Instagram</span>@lebistrotdesnuances
            </a>
            <a href={CONTACT.facebook} target="_blank" rel="noopener noreferrer">
              <span className="contact__k">Facebook</span>Le Bistrot des Nuances
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

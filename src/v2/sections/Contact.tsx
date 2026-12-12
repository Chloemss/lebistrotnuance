import { CONTACT } from '../data'
import { useStatut } from '../lib'

/* Réservation : à gauche le titre et le statut en direct, à droite trois grandes lignes d'action
   (téléphone, mobile, e-mail). Les horaires sont dans « À propos », les réseaux dans le pied de page. */
const MAIL = 'lebistrotdesnuances@gmail.com'

const Fleche = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export default function Contact() {
  const statut = useStatut()
  const actions = [
    { k: 'Téléphone', val: CONTACT.tel[0].label, href: CONTACT.tel[0].href },
    { k: 'Mobile', val: CONTACT.tel[1].label, href: CONTACT.tel[1].href },
    { k: 'E-mail', val: MAIL, href: `mailto:${MAIL}` },
  ]

  return (
    <section className="contact" id="contact" data-ground="olive" aria-labelledby="contact-titre">
      <div className="contact__inner">
        <header className="contact__head" data-reveal>
          <p className="eyebrow">Réservation</p>
          <h2 id="contact-titre" className="titre" data-split>Réservez <br /><em>votre table</em></h2>
          <p className="contact__lede">
            Avec ou sans réservation, vous êtes les bienvenus. Pour une table de plus de six personnes
            ou un soir d’affluence, mieux vaut nous appeler.
          </p>
          <p className={`status contact__status ${statut.ouvert ? 'status--open' : ''}`}>
            <span className="status__dot" aria-hidden="true" />{statut.texte}
          </p>
        </header>

        <ul className="contact__actions">
          {actions.map(a => (
            <li key={a.href} data-reveal>
              <a className="contact__action" href={a.href}>
                <span className="contact__k">{a.k}</span>
                <span className="contact__val">{a.val}</span>
                <span className="contact__fleche"><Fleche /></span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

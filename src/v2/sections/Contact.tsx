import { CONTACT } from '../data'
import { useStatut } from '../lib'
import Guirlande from './Guirlande'

/* Dernière étape du parcours, sous les guirlandes du soir : appeler, écrire, suivre.
   (Reprend « Nous contacter » du site déployé ; horaires et adresse vivent plus haut.) */
export default function Contact() {
  const statut = useStatut()

  return (
    <section className="contact" id="contact" data-ground="espresso" aria-labelledby="contact-titre">
      <Guirlande />

      <div className="contact__inner">
        <header className="contact__head">
          <div data-reveal>
            <p className="eyebrow">Nous contacter</p>
            <h2 id="contact-titre" className="titre">Une table<br /><em>ce soir ?</em></h2>
          </div>
          <div data-reveal>
            <p className="lede">
              On vous accueille avec ou sans réservation. Pour les groupes ou les soirs
              d’affluence, un simple coup de fil suffit.
            </p>
            <p className={`status contact__status ${statut.ouvert ? 'status--open' : ''}`}>
              <span className="status__dot" aria-hidden="true" />{statut.texte}
            </p>
          </div>
        </header>

        <div className="contact__grid" data-reveal>
          {CONTACT.tel.map(t => (
            <a key={t.href} className="contact__tel" href={t.href}>
              <span className="contact__k">Téléphone</span>{t.label}
            </a>
          ))}
          <a href={CONTACT.instagram} target="_blank" rel="noopener noreferrer">
            <span className="contact__k">Instagram</span>@lebistrotdesnuances
          </a>
          <a href={CONTACT.facebook} target="_blank" rel="noopener noreferrer">
            <span className="contact__k">Facebook</span>Le Bistrot des Nuances
          </a>
        </div>
      </div>
    </section>
  )
}

import { CONTACT } from '../data'
import { useHeure, useStatut } from '../lib'

/* Pied de page : l'essentiel en colonnes, puis le mot de la fin en très grand
   et l'heure qu'il est au bistrot, en direct. */
export default function Footer() {
  const annee = new Date().getFullYear()
  const heure = useHeure()
  const statut = useStatut()

  return (
    <footer className="ft" data-ground="blanc">
      <div className="ft__base">
        <div className="ft__brand">
          <img src="/logo-bn.png" alt="Le Bistrot des Nuances" width="130" height="62" loading="lazy" />
          <p className="ft__adresse">{CONTACT.adresse}<br />{CONTACT.ville}</p>
        </div>

        <div className="ft__cols">
          <nav className="ft__col" aria-label="Pied de page">
            <span className="ft__k">Le restaurant</span>
            <a href="#carte">La carte</a>
            <a href="#visit">Nous contacter</a>
            <a href="#a-propos">Horaires</a>
            <a href="#avis">Avis</a>
          </nav>
          <div className="ft__col">
            <span className="ft__k">Contact</span>
            {CONTACT.tel.map(t => <a key={t.href} href={t.href}>{t.label}</a>)}
            <a href={CONTACT.maps} target="_blank" rel="noopener noreferrer">Itinéraire <span aria-hidden="true">↗</span></a>
          </div>
          <div className="ft__col">
            <span className="ft__k">Suivez-nous</span>
            <a href={CONTACT.instagram} target="_blank" rel="noopener noreferrer">Instagram <span aria-hidden="true">↗</span></a>
            <a href={CONTACT.facebook} target="_blank" rel="noopener noreferrer">Facebook <span aria-hidden="true">↗</span></a>
            <a href={CONTACT.avisGoogle} target="_blank" rel="noopener noreferrer">Google <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </div>

      <div className="ft__fin">
        <p className="ft__mot" data-split>À tout à l’heure</p>
        <p className="ft__maintenant">
          <span>Il est <strong>{heure}</strong> à Villeneuve-Loubet</span>
          <span className={`status ${statut.ouvert ? 'status--open' : ''}`}>
            <span className="status__dot" aria-hidden="true" />{statut.texte}
          </span>
        </p>
      </div>

      <div className="ft__legal">
        <span>© {annee} Le Bistrot des Nuances</span>
        <span>L’abus d’alcool est dangereux pour la santé, à consommer avec modération.</span>
      </div>
    </footer>
  )
}

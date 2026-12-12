import { HORAIRES_AFFICHAGE } from '../data'
import { useStatut } from '../lib'

const POINTS = [
  { titre: 'Restaurant & Bar', texte: 'Cuisine maison & cocktails' },
  { titre: 'Sans réservation', texte: 'Aucune réservation, l’impulsion du moment' },
  { titre: 'Parking', texte: 'À deux pas' },
  { titre: 'Terrasse ombragée', texte: 'Les beaux jours à l’ombre' },
]

export default function APropos() {
  const statut = useStatut()

  return (
    <section className="apropos" id="a-propos" data-ground="creme" aria-labelledby="apropos-titre">
      <div className="apropos__grid">
        <div>
          <header data-reveal>
            <p className="eyebrow">À propos</p>
            <h2 id="apropos-titre" className="titre">Une guinguette <em>contemporaine.</em></h2>
            <p className="lede apropos__lede">
              Restaurant, bar & lounge pensé comme une guinguette contemporaine. Niché au cœur de
              Villeneuve-Loubet, ce lieu de vie hybride cultive l’art du bien-recevoir : cuisine maison
              généreuse, cocktails signatures et atmosphère chaleureuse.
            </p>
          </header>
          <ul className="apropos__points" data-reveal>
            {POINTS.map(p => (
              <li key={p.titre}><strong>{p.titre}</strong><span>{p.texte}</span></li>
            ))}
          </ul>
        </div>

        {/* Carte des horaires : vert olive, l'heure de Villeneuve-Loubet en direct */}
        <div className="apropos__hours g-olive" data-reveal>
          <p className="eyebrow">Ouverture</p>
          <p className={`status ${statut.ouvert ? 'status--open' : ''}`}>
            <span className="status__dot" aria-hidden="true" />{statut.texte}
          </p>
          <dl className="horaires">
            {HORAIRES_AFFICHAGE.map(h => {
              const auj = h.idx.includes(statut.jour)
              return (
                <div key={h.jours} className={auj ? 'is-today' : undefined}>
                  <dt>{h.jours}{auj && <em> · aujourd’hui</em>}</dt>
                  <dd>{h.services.map(s => <span key={s}>{s}</span>)}</dd>
                </div>
              )
            })}
          </dl>
          <p className="apropos__coords">Villeneuve-Loubet · 43°37′N · 7°07′E</p>
        </div>
      </div>
    </section>
  )
}

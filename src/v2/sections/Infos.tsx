import { CONTACT, HORAIRES_AFFICHAGE } from '../data'
import { useStatut } from '../lib'

/* Guirlande : courbe en chaînette + ampoules, comme sous les voiles de la terrasse */
function Guirlande() {
  const W = 1440, N = 22
  const y = (x: number) => 18 + 70 * Math.sin((Math.PI * x) / W)
  const path = Array.from({ length: 49 }, (_, k) => {
    const x = (k / 48) * W
    return `${k ? 'L' : 'M'}${x.toFixed(1)},${y(x).toFixed(1)}`
  }).join(' ')
  return (
    <svg className="guirlande" viewBox={`0 0 ${W} 120`} preserveAspectRatio="none" aria-hidden="true">
      <path d={path} />
      {Array.from({ length: N }, (_, k) => {
        const x = ((k + 0.5) / N) * W
        return (
          <g key={k} transform={`translate(${x.toFixed(1)} ${y(x).toFixed(1)})`}>
            <line y2="10" />
            <circle cy="16" r="6" style={{ animationDelay: `${(k * 0.37) % 3}s` }} />
          </g>
        )
      })}
    </svg>
  )
}

export default function Infos() {
  const statut = useStatut()

  return (
    <section className="infos" id="infos" aria-labelledby="infos-titre">
      <Guirlande />

      <div className="infos__inner">
        <header className="infos__head" data-reveal>
          <p className="eyebrow eyebrow--clair">Réserver · Venir</p>
          <h2 id="infos-titre" className="display">Une table<br /><em>ce soir ?</em></h2>
          <p className="infos__lede">
            On vous accueille avec ou sans réservation. Pour les groupes ou les soirs
            d’affluence, un simple coup de fil suffit.
          </p>
          <div className="infos__tels">
            {CONTACT.tel.map(t => (
              <a key={t.href} href={t.href} className="infos__tel">
                <span className="infos__tel-k">Appeler</span>{t.label}
              </a>
            ))}
          </div>
        </header>

        <div className="infos__cols">
          <div className="infos__col" data-reveal>
            <h3>Horaires</h3>
            <p className={`status status--clair ${statut.ouvert ? 'status--open' : ''}`}>
              <span className="status__dot" aria-hidden="true" />{statut.texte}
            </p>
            <dl className="horaires">
              {HORAIRES_AFFICHAGE.map(h => (
                <div key={h.jours} className={h.idx.includes(statut.jour) ? 'is-today' : ''}>
                  <dt>{h.jours}{h.idx.includes(statut.jour) && <em> · aujourd’hui</em>}</dt>
                  <dd>{h.services.map(s => <span key={s}>{s}</span>)}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="infos__col" data-reveal>
            <h3>Adresse</h3>
            <address>
              Le Bistrot des Nuances<br />
              {CONTACT.adresse}<br />
              {CONTACT.ville}
            </address>
            <p className="infos__small">Parkings gratuits à moins de 5 minutes à pied.</p>
            <a className="lien lien--clair" href={CONTACT.maps} target="_blank" rel="noopener noreferrer">
              Itinéraire <span aria-hidden="true">↗</span>
            </a>
          </div>

          <div className="infos__col" data-reveal>
            <h3>Nous suivre</h3>
            <ul className="infos__social">
              <li><a href={CONTACT.instagram} target="_blank" rel="noopener noreferrer">Instagram <span aria-hidden="true">↗</span></a></li>
              <li><a href={CONTACT.facebook} target="_blank" rel="noopener noreferrer">Facebook <span aria-hidden="true">↗</span></a></li>
              <li><a href={CONTACT.avisGoogle} target="_blank" rel="noopener noreferrer">Google <span aria-hidden="true">↗</span></a></li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

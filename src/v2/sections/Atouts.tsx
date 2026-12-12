/* Les atouts du lieu : quatre cases encadrées d'un filet, icône, titre et précision */
const Icone = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
)

const ATOUTS = [
  { label: 'Restaurant & Bar', sub: 'Cuisine maison & cocktails', d: 'M3 2v6a3 3 0 003 3h0a3 3 0 003-3V2M6 11v11M18 2c0 5-3 5-3 8v10' },
  { label: 'Sans réservation', sub: 'Aucune réservation, l’impulsion du moment', d: 'M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2zM16 2v4M8 2v4M3 10h18M9 15l2 2 4-4' },
  { label: 'Parking', sub: 'À deux pas', d: 'M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2zM9 17V7h4a3 3 0 010 6H9' },
  { label: 'Terrasse ombragée', sub: 'Les beaux jours à l’ombre', d: 'M23 12a11 11 0 00-22 0zM12 12v6a3 3 0 006 0' },
]

export default function Atouts() {
  return (
    <section className="atouts" id="atouts" data-ground="creme" aria-label="Nos atouts">
      <ul className="atouts__grille">
        {ATOUTS.map(a => (
          <li className="atouts__case" key={a.label} data-reveal>
            <span className="atouts__icone" aria-hidden="true"><Icone d={a.d} /></span>
            <strong className="atouts__titre">{a.label}</strong>
            <span className="atouts__sub">{a.sub}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* Guirlande guinguette — le motif signature de la terrasse.
   Le fil (SVG étiré) et les ampoules (éléments ronds positionnés en %) partagent
   la même courbe : les ampoules restent rondes quelle que soit la largeur d'écran.
   variante « defilement » : les ampoules s'allument au scroll (piloté par la section).
   variante « scintille »  : elles brillent doucement, en continu. */
const W = 1440
const H = 120
const N = 22
const fy = (x: number) => 14 + 64 * Math.sin((Math.PI * x) / W)

const FIL = Array.from({ length: 49 }, (_, k) => {
  const x = (k / 48) * W
  return `${k ? 'L' : 'M'}${x.toFixed(1)},${fy(x).toFixed(1)}`
}).join(' ')

export default function Guirlande({ variante = 'scintille' }: { variante?: 'scintille' | 'defilement' }) {
  return (
    <div className={`guirlande guirlande--${variante}`} aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <path d={FIL} />
      </svg>
      {Array.from({ length: N }, (_, k) => {
        const x = ((k + 0.5) / N) * W
        return (
          <span
            key={k}
            className="bulb"
            style={{
              left: `${((x / W) * 100).toFixed(2)}%`,
              top: `${((fy(x) / H) * 100).toFixed(2)}%`,
              animationDelay: `${((k * 0.37) % 3).toFixed(2)}s`,
            }}
          />
        )
      })}
    </div>
  )
}

import { useId } from 'react'

/* Guirlande guinguette : un fil en feston, des ampoules accrochées dessous à intervalles réguliers.
   Fil, ampoules et halos sont dessinés dans un seul SVG : tout reste aligné à toutes les largeurs.
   variante « defilement » : l'allumage est piloté par la section (--on).
   variante « scintille » : chaque halo respire doucement, à son propre rythme. */
const W = 1440
const H = 160
const BORD = 6     // hauteur des points d'accroche du fil
const CREUX = 96   // profondeur du feston
const N = 15       // nombre d'ampoules

// point du feston : même courbe que le fil (parabole), paramétrée de 0 à 1
const point = (t: number) => ({ x: W * t, y: BORD + 4 * CREUX * t * (1 - t) })

export default function Guirlande({ variante = 'scintille' }: { variante?: 'scintille' | 'defilement' }) {
  const id = useId().replace(/:/g, '')
  const ampoules = Array.from({ length: N }, (_, k) => point((k + 1) / (N + 1)))

  return (
    <div className={`guirlande guirlande--${variante}`} aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <radialGradient id={`verre-${id}`} cx="50%" cy="42%" r="62%">
            <stop offset="0" stopColor="#FFF7DF" />
            <stop offset="0.42" stopColor="#F7C67A" />
            <stop offset="1" stopColor="#D9822E" />
          </radialGradient>
          <radialGradient id={`halo-${id}`}>
            <stop offset="0" stopColor="#F2AE4B" stopOpacity="0.5" />
            <stop offset="0.55" stopColor="#F2AE4B" stopOpacity="0.14" />
            <stop offset="1" stopColor="#F2AE4B" stopOpacity="0" />
          </radialGradient>
        </defs>

        <path className="guirlande__fil" d={`M0,${BORD} Q${W / 2},${BORD + 2 * CREUX} ${W},${BORD}`} />

        {ampoules.map((p, k) => (
          <g key={k} className="bulb"
             transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`}
             style={{
               ['--delai' as string]: `${(-k * 0.83).toFixed(2)}s`,
               ['--duree' as string]: `${(3.6 + (k % 4) * 0.45).toFixed(2)}s`,
             }}>
            <line className="guirlande__cordon" x1="0" y1="0" x2="0" y2="15" />
            <circle className="halo" cy="32" r="30" fill={`url(#halo-${id})`} />
            <rect className="guirlande__douille" x="-4" y="14" width="8" height="7" rx="1.6" />
            <circle className="guirlande__verre" cy="31" r="8" fill={`url(#verre-${id})`} />
          </g>
        ))}
      </svg>
    </div>
  )
}

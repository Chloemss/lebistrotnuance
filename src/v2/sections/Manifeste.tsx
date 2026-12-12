import { useLayoutEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../lib'
import Guirlande from './Guirlande'

const TEXTE =
  "Du premier café de 7h30 aux dernières guirlandes de minuit, une terrasse sous les voiles où l’on vient comme on est — et où l’on reste toujours un peu plus longtemps que prévu."
const ACCENTS = new Set(['café', 'guirlandes', 'voiles'])

/* La nuit tombe : le fond passe à l'espresso, les mots et les ampoules s'allument ensemble */
export default function Manifeste() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 75%', end: 'bottom 85%', scrub: true } })
        .fromTo('.manifeste__w', { opacity: 0.14 }, { opacity: 1, ease: 'none', duration: 0.5, stagger: { amount: 2.8 } }, 0)
        .fromTo('.bulb', { '--on': 0.1 }, { '--on': 1, ease: 'none', duration: 0.5, stagger: { amount: 2.8 } }, 0)
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section className="manifeste" ref={root} data-ground="espresso" aria-labelledby="manifeste-titre">
      <Guirlande variante="defilement" />
      <div className="manifeste__inner">
        <h2 id="manifeste-titre" className="sr-only">Notre esprit</h2>
        <p className="manifeste__text">
          {TEXTE.split(' ').map((w, i) => (
            <span className="manifeste__w" key={i}>
              {ACCENTS.has(w.replace(/[^\p{L}]/gu, '')) ? <em>{w}</em> : w}{' '}
            </span>
          ))}
        </p>
      </div>
    </section>
  )
}

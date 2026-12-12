import { Fragment, useLayoutEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../lib'

/* Section qui suit la scène d'ouverture (vidéo, ~9 s) : petit sur-titre,
   titre qui s'écrit mot par mot (flou → net), puis une grande photo large
   aux coins arrondis qui monte, avec une bulle. */
const LIGNES = [['Du', 'café', 'du', 'matin'], ['aux', 'guirlandes', 'du', 'soir.']]

export default function Seconde() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    if (prefersReducedMotion() || !root.current) return
    const ctx = gsap.context(() => {
      const st = { trigger: root.current, start: 'top 80%', end: 'top 25%', scrub: 0.6 }
      gsap.fromTo('.seconde__mot', { opacity: 0.08, filter: 'blur(8px)' },
        { opacity: 1, filter: 'blur(0px)', ease: 'none', stagger: 0.1, scrollTrigger: st })
      gsap.from('.seconde__eyebrow', { opacity: 0, y: 12, scrollTrigger: st })
      gsap.fromTo('.seconde__photo', { y: 160, scale: 0.94 },
        { y: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'top 15%', scrub: 0.6 } })
      gsap.fromTo('.seconde__bulle', { scale: 0, opacity: 0 },
        { scale: 1, opacity: 1, ease: 'back.out(2)', duration: 0.6, scrollTrigger: { trigger: root.current, start: 'top 40%' } })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section className="seconde" id="seconde" ref={root} data-ground="espresso" aria-labelledby="seconde-titre">
      <div className="seconde__inner">
        <p className="eyebrow seconde__eyebrow">Sous les voiles et les guirlandes</p>
        <h2 id="seconde-titre" className="seconde__titre">
          {LIGNES.map((l, k) => (
            <span key={k} className="seconde__ligne">
              {l.map((m, i) => (
                <Fragment key={i}>
                  <span className="seconde__mot">{m}</span>
                  {i < l.length - 1 ? ' ' : null}
                </Fragment>
              ))}
            </span>
          ))}
        </h2>
        <span className="seconde__bulle" aria-hidden="true">apéro</span>
        <div className="seconde__photo">
          <img src="/img/terrasse-soir.webp" alt="La terrasse du Bistrot des Nuances le soir, sous les guirlandes" loading="lazy" />
        </div>
      </div>
    </section>
  )
}

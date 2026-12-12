import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '../lib'

/* Une journée au bistrot : la scène reste à l'écran pendant qu'on défile.
   L'horloge avance de 7h30 à 00h30, la photo passe du jour au soir puis à la nuit,
   et toute la page bascule dans le vert de nuit au moment de l'apéro. */
const MOMENTS = [
  { h: '7h30', titre: 'Le café du matin', texte: 'En terrasse, à l’ombre des platanes' },
  { h: '12h', titre: 'Le déjeuner', texte: 'Cuisine maison, produits frais, 20 à 30 €' },
  { h: '18h', titre: 'L’apéro', texte: 'Planches à partager et cocktails, du jeudi au samedi' },
  { h: '23h', titre: 'Le dernier verre', texte: 'Sous l’enseigne allumée, jusqu’à 00h30' },
]

/* chaque moment occupe un quart du défilement ; l'horloge suit ces repères (en minutes) */
const REPERES = [450, 720, 1080, 1380, 1470]
const minutesA = (p: number) => {
  const x = Math.min(Math.max(p, 0), 1) * 4
  const i = Math.min(Math.floor(x), 3)
  return REPERES[i] + (REPERES[i + 1] - REPERES[i]) * (x - i)
}
const lireHeure = (m: number) => {
  const t = Math.round(m / 5) * 5 % 1440
  const h = Math.floor(t / 60), min = t % 60
  return `${h === 0 ? '00' : h}h${String(min).padStart(2, '0')}`
}
const NUIT = 0.46    // vers 17h30, la page passe au vert de nuit

export default function Seconde() {
  const root = useRef<HTMLElement>(null)
  const horloge = useRef<HTMLSpanElement>(null)
  const [actif, setActif] = useState(0)

  useLayoutEffect(() => {
    const el = root.current
    if (!el || prefersReducedMotion()) return
    const html = document.documentElement

    // le fond de la page suit l'heure : la section change sa nuance, et la pose si elle est au milieu de l'écran
    const poserFond = (nuit: boolean) => {
      const g = nuit ? 'espresso' : 'sable'
      if (el.dataset.ground === g) return
      el.dataset.ground = g
      const r = el.getBoundingClientRect(), mi = window.innerHeight / 2
      if (r.top <= mi && r.bottom > mi) html.dataset.ground = g
    }
    let affichee = ''
    const appliquer = (p: number) => {
      const texte = lireHeure(minutesA(p))
      if (texte !== affichee && horloge.current) { affichee = texte; horloge.current.textContent = texte }
      setActif(Math.min(3, Math.floor(Math.min(Math.max(p, 0), 0.999) * 4)))
      poserFond(p >= NUIT)
    }

    const ctx = gsap.context(() => {
      const t = { p: 0 }
      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.8,
          onRefresh: self => { t.p = self.progress; appliquer(self.progress) },
        },
      })
        .to(t, { p: 1, duration: 1, onUpdate: () => appliquer(t.p) }, 0)
        // jour → soir → nuit (fondus courts, posés sur l'heure)
        .to('.jour__photo--soir', { opacity: 1, duration: 0.08 }, 0.42)
        .to('.jour__photo--nuit', { opacity: 1, duration: 0.08 }, 0.74)
        // la photo se pose lentement pendant toute la scène
        .fromTo('.jour__photo', { scale: 1.1 }, { scale: 1, duration: 1 }, 0)
        .fromTo('.jour__fil-in', { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0)
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <section className="jour" id="journee" ref={root} data-ground="sable" aria-labelledby="jour-titre">
      <div className="jour__scene">
        <div className="jour__inner">
          <div className="jour__texte">
            <p className="eyebrow jour__eyebrow">Une journée au bistrot</p>
            <h2 id="jour-titre" className="jour__titre" data-split>Du café du matin <br />au dernier verre du soir</h2>
            <p className="jour__horloge" aria-hidden="true"><span ref={horloge}>7h30</span></p>
            <ol className="jour__moments">
              {MOMENTS.map((m, i) => (
                <li key={m.h} className={`jour__moment${i === actif ? ' is-on' : ''}`}>
                  <span className="jour__h">{m.h}</span>
                  <span className="jour__quoi"><strong>{m.titre}</strong><span>{m.texte}</span></span>
                </li>
              ))}
            </ol>
          </div>

          <div className="jour__cadre">
            <img className="jour__photo jour__photo--jour" src="/img/terrasse-voiles.webp" loading="lazy" decoding="async"
                 alt="La terrasse en journée, sous les voiles blanches" />
            <img className="jour__photo jour__photo--soir" src="/img/terrasse-soir.webp" loading="lazy" decoding="async"
                 alt="La terrasse le soir, éclairée sous les voiles" />
            <img className="jour__photo jour__photo--nuit" src="/img/devanture-nuit.webp" loading="lazy" decoding="async"
                 alt="La devanture du Bistrot des Nuances, l’enseigne allumée" />
            <span className="jour__fil" aria-hidden="true"><span className="jour__fil-in" /></span>
          </div>
        </div>
      </div>
    </section>
  )
}

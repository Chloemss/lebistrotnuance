import { useLayoutEffect, useRef } from 'react'
import type React from 'react'
import { gsap, prefersReducedMotion } from '../lib'

/* Chaque moment porte sa couleur : le fond glisse de l'une à l'autre au défilement */
const MOMENTS = [
  {
    heure: '7h30', titre: 'Le premier café',
    texte: 'Le village s’éveille, le soleil passe à peine les platanes. Un café, le journal, la terrasse encore fraîche.',
    bg: '#EFE8DC', fg: '#1E1A16', images: [],
  },
  {
    heure: '12h', titre: 'Midi sous les voiles',
    texte: 'Les voiles blanches filtrent la lumière. Salades gourmandes, planches à partager, verre de rosé bien frais.',
    bg: '#E6DCC7', fg: '#1E1A16',
    images: [
      { src: 'terrasse-voiles', alt: 'La terrasse en journée, sous les voiles blanches et les arbres' },
      { src: 'cesar-soleil', alt: 'La César du Bistrot servie en terrasse, au soleil' },
    ],
  },
  {
    heure: '18h30', titre: 'L’heure dorée',
    texte: 'La lumière devient ambre. On s’attarde, on commande un tartare, on refait le monde.',
    bg: '#D9A77C', fg: '#1E1A16',
    images: [
      { src: 'tartare', alt: 'Tartare de bœuf au couteau, frites maison et verre de rosé' },
      { src: 'planche-melon', alt: 'Assiette de jambon cru, melon, mozzarella et tomates' },
    ],
  },
  {
    heure: '21h', titre: 'Sous les guirlandes',
    texte: 'Les ampoules s’allument sous les voiles. Le dîner s’étire jusqu’à 00h30, les jeudis, vendredis et samedis.',
    bg: '#1B2230', fg: '#F3ECE1',
    images: [
      { src: 'terrasse-soir', alt: 'La terrasse le soir, éclairée par les guirlandes et les suspensions en rotin' },
    ],
  },
  {
    heure: 'Au feu', titre: 'La braise, en cuisine',
    texte: 'Poulpe, magret, côte de bœuf : tout passe par la braise. Une cuisine franche, faite maison.',
    bg: '#141922', fg: '#F3ECE1',
    images: [
      { src: 'grill', alt: 'Poulpe et magret de canard grillés sur la braise' },
    ],
  },
]

export default function Journee() {
  const root  = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const mm = gsap.matchMedia()
    mm.add('(min-width: 900px)', () => {
      const el = track.current!
      const distance = () => el.scrollWidth - window.innerWidth

      // 1. déplacement horizontal, section épinglée
      const move = gsap.to(el, {
        x: () => -distance(), ease: 'none',
        scrollTrigger: {
          trigger: root.current, pin: true, scrub: 0.8,
          start: 'top top', end: () => `+=${distance()}`,
          invalidateOnRefresh: true,
        },
      })

      // 2. couleur de fond : glisse d'un moment à l'autre + progression horaire
      const n = MOMENTS.length
      const colors = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: 'top top', end: () => `+=${distance()}`, scrub: true },
      })
      MOMENTS.forEach((m, i) => {
        if (i === 0) return
        colors.to(root.current, { backgroundColor: m.bg, color: m.fg, ease: 'none', duration: 1 }, i - 1)
      })
      colors.fromTo('.journee__progress span', { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: n - 1 }, 0)

      // 3. parallaxe des photos dans leur cadre, pilotée par le défilement horizontal
      gsap.utils.toArray<HTMLElement>('.journee__img img').forEach(img => {
        gsap.fromTo(img, { xPercent: -7 }, {
          xPercent: 7, ease: 'none',
          scrollTrigger: {
            trigger: img.closest('.journee__img'), containerAnimation: move,
            start: 'left right', end: 'right left', scrub: true,
          },
        })
      })
    })
    return () => mm.revert()
  }, [])

  return (
    <section className="journee" id="journee" ref={root} aria-labelledby="journee-titre"
             style={{ backgroundColor: MOMENTS[0].bg, color: MOMENTS[0].fg }}>
      <div className="journee__track" ref={track}>
        <header className="journee__intro">
          <p className="eyebrow">Le lieu</p>
          <h2 id="journee-titre" className="display">Une journée<br /><em>aux Nuances</em></h2>
          <p className="journee__hint" aria-hidden="true">Faites défiler <span>→</span></p>
        </header>

        {MOMENTS.map((m, i) => (
          <article className={`journee__panel journee__panel--${m.images.length}`} key={m.heure}
                   style={{ '--bg': m.bg, '--fg': m.fg } as React.CSSProperties}>
            <div className="journee__text">
              <span className="journee__heure">{m.heure}</span>
              <h3 className="journee__titre">{m.titre}</h3>
              <p>{m.texte}</p>
              <span className="journee__index">0{i + 1} / 0{MOMENTS.length}</span>
            </div>
            {m.images.map((im, k) => (
              <figure className={`journee__img journee__img--${k}`} key={im.src}>
                <picture>
                  <source srcSet={`/img/${im.src}.webp`} type="image/webp" />
                  <img src={`/img/${im.src}.jpg`} alt={im.alt} loading="lazy" decoding="async" />
                </picture>
              </figure>
            ))}
          </article>
        ))}
      </div>

      <div className="journee__progress" aria-hidden="true">
        <small>7h30</small><span /><small>00h30</small>
      </div>
    </section>
  )
}

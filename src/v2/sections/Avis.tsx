import { useLayoutEffect, useRef } from 'react'
import { AVIS, CONTACT, NOTE } from '../data'
import { gsap } from '../lib'

const Etoiles = () => (
  <span className="etoiles" aria-label="5 étoiles sur 5">
    {Array.from({ length: 5 }).map((_, i) => (
      <svg key={i} viewBox="0 0 24 24" width="13" height="13" aria-hidden="true">
        <path fill="currentColor" d="M12 2.5l2.8 6.1 6.7.7-5 4.5 1.4 6.6L12 17l-5.9 3.4 1.4-6.6-5-4.5 6.7-.7z" />
      </svg>
    ))}
  </span>
)

// valeur pseudo-aléatoire déterministe (même disposition à chaque chargement)
const alea = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x) }

/* Les avis arrivent en désordre, flous et en mouvement, puis se rangent en ligne et s'immobilisent.
   Sur les écrans trop petits, ils sont simplement rangés, sans mouvement. */
export default function Avis() {
  const root = useRef<HTMLElement>(null)
  const grille = useRef<HTMLUListElement>(null)

  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(min-width: 1200px) and (min-height: 760px) and (prefers-reduced-motion: no-preference)', () => {
      const el = root.current!, g = grille.current!
      const cartes = gsap.utils.toArray<HTMLElement>('.avis__card', g)

      // position naturelle de chaque carte, par rapport au centre de la grille (qui est le centre de la scène)
      const naturel = (c: HTMLElement) => ({
        x: c.offsetLeft + c.offsetWidth / 2 - g.offsetWidth / 2,
        y: c.offsetTop + c.offsetHeight / 2 - g.offsetHeight / 2,
      })
      // position dispersée, dans la scène
      const disperse = (i: number) => ({
        x: (alea(i + 1) - 0.5) * el.clientWidth * 0.78,
        y: (alea(i + 11) - 0.5) * el.clientHeight * 0.72,
      })

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el, start: 'top top', end: () => `+=${window.innerHeight * 1.6}`,
          pin: true, scrub: 1, invalidateOnRefresh: true,
          // l'amplitude du flottement s'éteint en même temps que les cartes se rangent
          onUpdate: self => el.style.setProperty('--amp', (1 - self.progress).toFixed(3)),
        },
      })
      tl.fromTo(cartes, {
        x: i => disperse(i).x - naturel(cartes[i]).x,
        y: i => disperse(i).y - naturel(cartes[i]).y,
        rotate: i => (alea(i + 5) - 0.5) * 26,
        scale: 0.72, opacity: 0.2, filter: 'blur(6px)',
      }, {
        x: 0, y: 0, rotate: 0, scale: 1, opacity: 1, filter: 'blur(0px)',
        ease: 'power3.inOut', duration: 1, stagger: { each: 0.1, from: 'random' },
      })
    })
    return () => mm.revert()
  }, [])

  return (
    <section className="avis" id="avis" ref={root} data-ground="olive" aria-labelledby="avis-titre">
      <header className="avis__head">
        <div data-reveal>
          <p className="eyebrow">Ils en parlent</p>
          <h2 id="avis-titre" className="titre">Vos avis,<br /><em>notre fierté.</em></h2>
        </div>
        <div className="avis__note-line" data-reveal>
          <span className="avis__note"><strong>{NOTE.valeur}</strong><small>/5</small></span>
          <Etoiles />
          <span className="avis__total">{NOTE.total} avis sur Google</span>
          <a className="lien" href={CONTACT.avisGoogle} target="_blank" rel="noopener noreferrer">Tous les avis <span aria-hidden="true">↗</span></a>
        </div>
      </header>

      <ul className="avis__grille" ref={grille}>
        {AVIS.map((a, i) => {
          // chaque carte flotte à son propre rythme
          const style = {
            '--d': `${5.5 + alea(i + 3) * 3}s`,
            '--delai': `${-alea(i + 7) * 6}s`,
            '--ax': `${(alea(i + 13) - 0.5) * 22}px`,
            '--ay': `${-8 - alea(i + 17) * 14}px`,
            '--ar': `${(alea(i + 19) - 0.5) * 3}deg`,
          } as React.CSSProperties
          return (
            <li className="avis__card" key={a.nom}>
              <div className="avis__card-in" style={style}>
                <span className="avis__avatar" aria-hidden="true">{a.nom.charAt(0)}</span>
                <Etoiles />
                <p className="avis__texte">{a.texte}</p>
                <p className="avis__auteur"><strong>{a.nom}</strong><span>{a.quand}</span></p>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

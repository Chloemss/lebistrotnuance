import { useLayoutEffect, useRef } from 'react'
import { gsap, prefersReducedMotion, quandPret, useStatut } from '../lib'
import { NOTE } from '../data'

/* Paraphe calligraphique — écho au long trait de plume du logo « bn » */
const PARAPHE =
  'M6 62C70 76 140 70 200 50C250 33 278 12 254 8C228 4 214 46 256 58C320 76 430 68 520 42C556 32 580 28 596 33'

export default function Hero() {
  const statut = useStatut()
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    let annuler = () => {}
    const ctx = gsap.context(() => {
      // ouverture : jouée à l'instant où la loading page s'efface (aucun temps mort)
      const intro = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
        .from('.hero__media', { scale: 1.12, duration: 2.6, ease: 'power3.out' }, 0)
        .from('.hero__word > span', { yPercent: 105, duration: 1.5, stagger: 0.1 }, 0.1)
        .from('.hero__trait path', { strokeDashoffset: 1, duration: 1.8, ease: 'power2.inOut' }, 0.8)
        .from('.hero__rule', { scaleX: 0, duration: 1.4, ease: 'power3.inOut' }, 0.7)
        .from('.hero__fade', { y: 18, opacity: 0, duration: 1.1, stagger: 0.08 }, 0.8)
      annuler = quandPret(() => intro.play())

      // au défilement : la photo glisse plus lentement que le texte
      const scrub = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true }
      gsap.to('.hero__media', { yPercent: 14, ease: 'none', scrollTrigger: scrub })
      gsap.to('.hero__content', { yPercent: -12, opacity: 0.2, ease: 'none', scrollTrigger: { ...scrub } })
    }, root)

    return () => { annuler(); ctx.revert() }
  }, [])

  return (
    <section className="hero" ref={root} id="top" data-ground="espresso" aria-labelledby="hero-titre">
      <div className="hero__media" aria-hidden="true">
        <picture className="hero__img">
          <source srcSet="/img/terrasse-soir.webp" type="image/webp" />
          <img src="/img/terrasse-soir.jpg" alt="" {...{ fetchpriority: 'high' }} />
        </picture>
        <div className="hero__veil" />
      </div>

      <div className="hero__content">
        <p className="eyebrow hero__fade">Villeneuve-Loubet · Restaurant, bar & lounge</p>

        <h1 id="hero-titre" className="hero__title">
          <span className="hero__word"><span>Le bistrot</span></span>
          <span className="hero__word"><span>des <em>nuances</em></span></span>
          <svg className="hero__trait" viewBox="0 0 600 90" aria-hidden="true">
            <path d={PARAPHE} pathLength="1" />
          </svg>
        </h1>

        <div className="hero__foot">
          <span className="hero__rule" aria-hidden="true" />
          <p className="hero__lede hero__fade">
            Une terrasse sous les voiles, une cuisine maison généreuse,
            du café du matin aux guirlandes du soir.
          </p>
          <div className="hero__actions hero__fade">
            <a href="#carte" className="btn">Voir la carte</a>
            <a href="#localisation" className="btn btn--ghost">Venir nous voir</a>
          </div>
          <div className="hero__meta hero__fade">
            <span className={`status ${statut.ouvert ? 'status--open' : ''}`} role="status">
              <span className="status__dot" aria-hidden="true" />{statut.texte}
            </span>
            <a className="hero__rating" href="#avis"><strong>{NOTE.valeur}</strong> / 5 · {NOTE.total} avis Google</a>
          </div>
        </div>
      </div>
    </section>
  )
}

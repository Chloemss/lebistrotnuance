import { useLayoutEffect, useRef } from 'react'
import { CONTACT } from '../data'
import { gsap, prefersReducedMotion, ScrollTrigger } from '../lib'

/* Rangée de photos Polaroid, coupée par la ligne de séparation (comme la référence) */
const RANGEE = [
  { src: 'terrasse-soir', alt: 'La terrasse le soir sous les guirlandes', cls: 'ft__pol--1' },
  { src: 'tartare', alt: 'Tartare de bœuf au couteau', cls: 'ft__pol--2' },
  { src: 'cesar-soleil', alt: 'La César du Bistrot en terrasse', cls: 'ft__pol--3' },
  { src: 'grill', alt: 'Poulpe et magret grillés sur la braise', cls: 'ft__pol--4' },
]

export default function Footer() {
  const annee = new Date().getFullYear()
  const root = useRef<HTMLElement>(null)

  // séquence d'arrivée : chaque photo tombe, se redresse et se pose ; l'adresse arrive en dernier
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
      tl.fromTo('.ft__pol', { yPercent: 130, rotate: (i: number) => [-14, 10, -18, 16][i], scale: 0.92, opacity: 0 },
                            { yPercent: 0, rotate: (i: number) => [-3, 2, -1.5, 3][i], scale: 1, opacity: 1, duration: 1.3, stagger: 0.55 })
        .fromTo('.ft__card', { yPercent: 120, rotate: -6, opacity: 0 },
                             { yPercent: 0, rotate: 1, opacity: 1, duration: 1.2 }, '>-0.25')
      ScrollTrigger.create({
        trigger: root.current, start: 'top 80%', once: true,
        onEnter: () => tl.play(),
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <footer className="ft" ref={root} data-ground="blanc">
      <div className="ft__hero">
        <div className="ft__head" data-reveal>
          <h2 className="titre titre--md">Passez boire<br />un verre. <em>À tout moment.</em></h2>
          <p className="ft__intro">
            Une terrasse sous les voiles, une cuisine maison généreuse, et des tables
            où l’on reste plus longtemps que prévu. Sans réservation, ou sur appel.
          </p>
        </div>

        <div className="ft__strip" aria-hidden="true">
          {RANGEE.map(p => (
            <figure key={p.src} className={`ft__pol ${p.cls}`}>
              <picture>
                <source srcSet={`/img/${p.src}.webp`} type="image/webp" />
                <img src={`/img/${p.src}.jpg`} alt="" loading="lazy" decoding="async" />
              </picture>
            </figure>
          ))}
          <div className="ft__card">
            <span>{CONTACT.adresse}</span>
            <span>{CONTACT.ville}</span>
            <span>{CONTACT.tel[0].label}</span>
          </div>
        </div>
      </div>

      <div className="ft__base">
        <div className="ft__brand">
          <img src="/logo-bn.png" alt="Le Bistrot des Nuances" width="130" height="62" />
          <p className="ft__tag">Déjeuner.<br />Dîner.<br /><span>Revenir.</span></p>
        </div>

        <div className="ft__cols">
          <nav className="ft__col" aria-label="Navigation">
            <span className="ft__k">Le restaurant</span>
            <a href="#carte">La carte</a>
            <a href="#avis">Avis</a>
            <a href="#a-propos">Horaires</a>
          </nav>
          <div className="ft__col">
            <span className="ft__k">Contact</span>
            {CONTACT.tel.map(t => <a key={t.href} href={t.href}>{t.label}</a>)}
            <a href={CONTACT.maps} target="_blank" rel="noopener noreferrer">Itinéraire ↗</a>
          </div>
          <div className="ft__col">
            <span className="ft__k">Suivez-nous</span>
            <a href={CONTACT.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
            <a href={CONTACT.facebook} target="_blank" rel="noopener noreferrer">Facebook</a>
            <a href={CONTACT.avisGoogle} target="_blank" rel="noopener noreferrer">Google</a>
          </div>
        </div>
      </div>

      <div className="ft__legal">
        <span>© {annee} Le Bistrot des Nuances</span>
        <span>L’abus d’alcool est dangereux pour la santé, à consommer avec modération.</span>
      </div>
    </footer>
  )
}

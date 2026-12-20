import { useLayoutEffect, useRef } from 'react'
import { gsap, prefersReducedMotion, quandPret, SCRUB, useStatut } from '../lib'
import { CONTACT, NOTE } from '../data'
import { srcSet, src } from '../photos'
import type { Photo } from '../photos'

/* Le diaporama raconte une journée : la terrasse au soleil, les cocktails, le lounge,
   la terrasse aux guirlandes. Cadrage paysage sur ordinateur, portrait sur téléphone. */
const DIAPOS: { l: Photo; p: Photo }[] = [
  { l: 'terrasse-l', p: 'terrasse-p' },
  { l: 'cocktails-l', p: 'cocktails-p' },
  { l: 'lounge-l', p: 'lounge-p' },
  { l: 'soir-l', p: 'soir-p' },
]

/* Ouverture : le diaporama en plein écran sous un voile, le nom, une phrase, deux boutons
   et une ligne d'infos pratiques. Au chargement, le texte monte en fondu ;
   au défilement, le fond glisse moins vite que la page et le texte s'efface. */
export default function Ouverture() {
  const root = useRef<HTMLElement>(null)
  const statut = useStatut()

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    let annuler = () => {}
    const ctx = gsap.context(() => {
      gsap.set('.ouv__anim', { autoAlpha: 0, y: 28 })
      gsap.set('.ouv__fond', { scale: 1.06 })
      const intro = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
        .to('.ouv__fond', { scale: 1, duration: 2.6, ease: 'power3.out' }, 0)
        .to('.ouv__anim', { autoAlpha: 1, y: 0, duration: 1.4, stagger: 0.12 }, 0.15)
      annuler = quandPret(() => intro.play())

      const sortie = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: SCRUB }
      gsap.to('.ouv__diapos', { yPercent: 16, ease: 'none', scrollTrigger: sortie })
      gsap.to('.ouv__bas', { y: -70, opacity: 0, ease: 'none', scrollTrigger: { ...sortie, end: 'bottom 35%' } })
    }, root)
    return () => { annuler(); ctx.revert() }
  }, [])

  return (
    <section className="ouv" ref={root} id="top" data-ground="espresso" aria-labelledby="ouv-titre">
      <div className="ouv__fond" role="img" aria-label="La terrasse du Bistrot des Nuances, de jour sous les voiles et le soir sous les guirlandes">
        <div className="ouv__diapos">
          {DIAPOS.map((d, i) => (
            <picture className="ouv__diapo" key={d.l}>
              <source media="(orientation: portrait)" srcSet={srcSet(d.p)} sizes="100vw" />
              {/* fetchpriority en minuscules : React 18 ne connaît pas encore la forme camelCase */}
              <img src={src(d.l, 1600)} srcSet={srcSet(d.l)} sizes="100vw" alt=""
                   decoding={i === 0 ? 'sync' : 'async'} {...({ fetchpriority: i === 0 ? 'high' : 'low' } as object)} />
            </picture>
          ))}
        </div>
      </div>

      <div className="ouv__bas">
        <div className="ouv__contenu">
          <p className="ouv__sur ouv__anim">Restaurant, bar & lounge · Villeneuve-Loubet</p>
          <h1 id="ouv-titre" className="ouv__titre ouv__anim">Le Bistrot <br /><em>des Nuances</em></h1>
          <p className="ouv__phrase ouv__anim">
            Une terrasse sous les voiles, une cuisine maison généreuse,
            du café du matin aux cocktails du soir.
          </p>
          <div className="ouv__actions ouv__anim">
            <a href="#contact" className="btn ouv__btn">Réserver une table</a>
            <a href="#carte" className="btn btn--ghost ouv__btn-ghost">Voir la carte</a>
          </div>
        </div>

        <ul className="ouv__infos ouv__anim">
          <li>
            <span className={`status ${statut.ouvert ? 'status--open' : ''}`} role="status">
              <span className="status__dot" aria-hidden="true" />{statut.texte}
            </span>
          </li>
          <li>{CONTACT.adresse}, Villeneuve-Loubet</li>
          <li><a href="#avis"><strong>{NOTE.valeur}</strong> / 5 · {NOTE.total} avis Google</a></li>
        </ul>
      </div>
    </section>
  )
}

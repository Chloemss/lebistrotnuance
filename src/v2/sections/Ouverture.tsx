import { useLayoutEffect, useRef } from 'react'
import { gsap, prefersReducedMotion, quandPret, useStatut } from '../lib'
import { CONTACT, NOTE } from '../data'

/* Ouverture classique : la terrasse en plein écran sous un voile sombre,
   le nom, une phrase, deux boutons et une ligne d'infos pratiques.
   Au chargement, la photo se pose doucement et le texte monte en fondu ;
   au défilement, la photo glisse moins vite que la page et le texte s'efface. */
export default function Ouverture() {
  const root = useRef<HTMLElement>(null)
  const statut = useStatut()

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    let annuler = () => {}
    const ctx = gsap.context(() => {
      gsap.set('.ouv__anim', { autoAlpha: 0, y: 24 })
      gsap.set('.ouv__img', { scale: 1.12 })
      const intro = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })
        .to('.ouv__img', { scale: 1, duration: 2.4, ease: 'power2.out' }, 0)
        .to('.ouv__anim', { autoAlpha: 1, y: 0, duration: 1, stagger: 0.12 }, 0.3)
      annuler = quandPret(() => intro.play())

      const sortie = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true }
      gsap.to('.ouv__fond', { yPercent: 18, ease: 'none', scrollTrigger: sortie })
      gsap.to('.ouv__bas', { y: -70, opacity: 0, ease: 'none', scrollTrigger: { ...sortie, end: 'bottom 35%' } })
    }, root)
    return () => { annuler(); ctx.revert() }
  }, [])

  return (
    <section className="ouv" ref={root} id="top" data-ground="espresso" aria-labelledby="ouv-titre">
      <div className="ouv__fond">
        <img className="ouv__img" src="/img/terrasse-hero.webp"
             alt="La terrasse du Bistrot des Nuances sous les voiles blanches, à l’ombre des platanes"
             width="1980" height="1480" decoding="async" {...{ fetchpriority: 'high' }} />
      </div>

      <div className="ouv__bas">
      <div className="ouv__contenu">
        <p className="ouv__sur ouv__anim">Restaurant, bar & lounge · Villeneuve-Loubet</p>
        <h1 id="ouv-titre" className="ouv__titre ouv__anim">Le Bistrot <br />des Nuances</h1>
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

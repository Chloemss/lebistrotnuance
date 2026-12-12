import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../lib'

/* Galerie « à la Apple » : la terrasse s'ouvre en plein écran, puis recule au défilement
   jusqu'à la case centrale d'une grille ; les autres photos arrivent des bords pour la compléter. */
const PHOTOS = [
  { src: 'cesar-soleil', alt: 'La César du Bistrot en terrasse' },
  { src: 'tartare', alt: 'Tartare de bœuf au couteau' },
  { src: 'poulpe', alt: 'Fricassée de poulpes à la provençale' },
  { src: 'grill', alt: 'Poulpe et magret grillés sur la braise' },
  { src: 'terrasse-soir', alt: 'La terrasse le soir sous les guirlandes' },
  { src: 'bistrotier', alt: 'Le Bistrotier, burger de bœuf et frites' },
  { src: 'saumon-tresse', alt: 'Saumon tressé rôti' },
  { src: 'cote-boeuf', alt: 'Côte de bœuf sur planche' },
  { src: 'terrasse-voiles', alt: 'La terrasse en journée sous les voiles' },
]
const CENTRE = 4

export default function Galerie() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const stage = root.current!.querySelector<HTMLElement>('.gal__stage')!
      const grille = root.current!.querySelector<HTMLElement>('.gal__grid')!
      const tiles = gsap.utils.toArray<HTMLElement>('.gal__tile', root.current)
      const centre = tiles[CENTRE]
      const autres = tiles.filter((_, i) => i !== CENTRE)

      // géométrie lue sur les offsets (insensibles aux transforms en cours)
      const milieu = (el: HTMLElement) => ({
        x: grille.offsetLeft + el.offsetLeft + el.offsetWidth / 2,
        y: grille.offsetTop + el.offsetTop + el.offsetHeight / 2,
      })
      const plein = () => Math.max(stage.clientWidth / centre.offsetWidth, stage.clientHeight / centre.offsetHeight) * 1.002
      const ecart = (el: HTMLElement, axe: 'x' | 'y') => {
        const m = milieu(el), c = milieu(centre)
        return (m[axe] - c[axe]) * 0.85
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current, start: 'top top', end: () => `+=${window.innerHeight * 1.9}`,
          pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true,
        },
      })
      // 1. la photo du centre recule depuis le plein écran
      tl.fromTo(centre, {
        x: () => stage.clientWidth / 2 - milieu(centre).x,
        y: () => stage.clientHeight / 2 - milieu(centre).y,
        scale: plein, borderRadius: 0,
      }, { x: 0, y: 0, scale: 1, borderRadius: 18, ease: 'power2.inOut', duration: 1 }, 0)
        .fromTo('.gal__shade', { opacity: 1 }, { opacity: 0, ease: 'none', duration: 0.6 }, 0)
        .fromTo('.gal__intro', { opacity: 1, y: 0 }, { opacity: 0, y: -40, ease: 'power1.in', duration: 0.35 }, 0)
      // 2. les autres arrivent des bords et prennent leur place
        .fromTo(autres, {
          x: (i: number) => ecart(autres[i], 'x'), y: (i: number) => ecart(autres[i], 'y'), scale: 0.7, opacity: 0,
        }, { x: 0, y: 0, scale: 1, opacity: 1, ease: 'power3.out', duration: 0.8, stagger: 0.04 }, 0.3)
    })
    return () => mm.revert()
  }, [])

  return (
    <section className="gal" id="galerie" ref={root} data-ground="sable" aria-labelledby="gal-titre">
      <div className="gal__stage">
        <div className="gal__grid">
          {PHOTOS.map((p, i) => (
            <figure key={p.src} className={`gal__tile${i === CENTRE ? ' gal__tile--centre' : ''}`}>
              <picture>
                <source srcSet={`/img/${p.src}.webp`} type="image/webp" />
                <img src={`/img/${p.src}.jpg`} alt={p.alt} loading={i === CENTRE ? 'eager' : 'lazy'} decoding="async" />
              </picture>
              {i === CENTRE && <span className="gal__shade" aria-hidden="true" />}
            </figure>
          ))}
        </div>
        <div className="gal__intro">
          <h2 id="gal-titre" className="titre titre--xl">Au-delà<br />de <em>l’assiette</em></h2>
        </div>
      </div>
    </section>
  )
}

import { useLayoutEffect, useRef } from 'react'
import { gsap, SCRUB } from '../lib'
import { Img } from '../photos'
import type { Photo } from '../photos'

/* Galerie : les cocktails s'ouvrent en plein écran, puis reculent au défilement jusqu'à la case
   centrale d'une grille ; les autres photos arrivent des bords pour la compléter.
   Toutes les cases sont en paysage : chaque photo y est servie dans son cadrage paysage. */
const PHOTOS: { src: Photo; alt: string }[] = [
  { src: 'grill-l', alt: 'Poulpe et magret saisis sur la braise' },
  { src: 'cote-l', alt: 'Côte de bœuf sur planche, beurre maître d’hôtel' },
  { src: 'burrata-l', alt: 'Assiette de jambon cru, burrata et œufs' },
  { src: 'burger-l', alt: 'Le Bistrotier, burger de bœuf et frites' },
  { src: 'cocktails-l', alt: 'Cocktails maison trinqués en terrasse' },
  { src: 'grillades-l', alt: 'Saumon et poisson grillés, salade et gratin' },
  { src: 'soir-l', alt: 'La terrasse le soir sous les guirlandes' },
  { src: 'terrasse-l', alt: 'La terrasse en journée sous les voiles' },
  { src: 'lounge-l', alt: 'Le lounge et ses canapés à l’ombre' },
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
          pin: true, scrub: SCRUB, anticipatePin: 1, invalidateOnRefresh: true,
        },
      })
      // 1. la photo du centre recule depuis le plein écran
      tl.fromTo(centre, {
        x: () => stage.clientWidth / 2 - milieu(centre).x,
        y: () => stage.clientHeight / 2 - milieu(centre).y,
        scale: plein,
      }, { x: 0, y: 0, scale: 1, ease: 'power2.inOut', duration: 1 }, 0)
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
              <Img p={p.src} alt={p.alt} sizes={i === CENTRE ? '100vw' : '(min-width: 900px) 34vw, 40vw'}
                   loading={i === CENTRE ? 'eager' : 'lazy'} />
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

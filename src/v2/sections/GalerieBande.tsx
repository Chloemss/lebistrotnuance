import { useLayoutEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../lib'

const PHOTOS = [
  { src: 'terrasse-soir', alt: 'La terrasse le soir sous les guirlandes' },
  { src: 'tartare', alt: 'Tartare de bœuf au couteau' },
  { src: 'cesar-soleil', alt: 'La César du Bistrot en terrasse' },
  { src: 'grill', alt: 'Poulpe et magret grillés sur la braise' },
  { src: 'saumon-tresse', alt: 'Saumon tressé rôti' },
  { src: 'cote-boeuf', alt: 'Côte de bœuf sur planche' },
  { src: 'terrasse-voiles', alt: 'La terrasse en journée sous les voiles' },
  { src: 'planche-burrata', alt: 'Planche de charcuterie et burrata' },
]

/* Bande de photos côte à côte : elles se dévoilent une à une puis glissent doucement */
export default function GalerieBande() {
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>('.bande__item')
      gsap.set(items, { clipPath: 'inset(100% 0% 0% 0%)' })
      gsap.set('.bande__item img', { scale: 1.25 })
      gsap.to(items, {
        clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'expo.out', stagger: 0.12,
        scrollTrigger: { trigger: root.current, start: 'top 75%', once: true },
      })
      gsap.to('.bande__item img', {
        scale: 1, duration: 1.8, ease: 'expo.out', stagger: 0.12,
        scrollTrigger: { trigger: root.current, start: 'top 75%', once: true },
      })
      // dérive horizontale continue liée au défilement
      gsap.fromTo(track.current, { x: () => window.innerWidth * 0.08 }, {
        x: () => -(track.current!.scrollWidth - window.innerWidth * 0.9), ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.8, invalidateOnRefresh: true },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section className="bande" ref={root} data-ground="sable" aria-label="Photos du restaurant">
      <div className="bande__track" ref={track}>
        {PHOTOS.map(p => (
          <figure className="bande__item" key={p.src}>
            <picture>
              <source srcSet={`/img/${p.src}.webp`} type="image/webp" />
              <img src={`/img/${p.src}.jpg`} alt={p.alt} loading="lazy" decoding="async" />
            </picture>
          </figure>
        ))}
      </div>
    </section>
  )
}

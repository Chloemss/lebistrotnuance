import { useLayoutEffect, useRef, useState } from 'react'
import { AVIS, CONTACT, NOTE } from '../data'
import { gsap, prefersReducedMotion, ScrollTrigger } from '../lib'

const Etoiles = () => (
  <span className="etoiles" aria-label="5 étoiles sur 5">
    {Array.from({ length: 5 }).map((_, i) => (
      <svg key={i} viewBox="0 0 24 24" width="13" height="13" aria-hidden="true">
        <path fill="currentColor" d="M12 2.5l2.8 6.1 6.7.7-5 4.5 1.4 6.6L12 17l-5.9 3.4 1.4-6.6-5-4.5 6.7-.7z" />
      </svg>
    ))}
  </span>
)

const COPIES = 3      // la liste est répétée : la boucle reste sans couture même sur très grand écran
const VITESSE = 40    // px par seconde

/* Défilement horizontal continu ; la carte au centre est mise en valeur */
export default function Avis() {
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLUListElement>(null)
  const pauseRef = useRef<(p: boolean) => void>(() => {})
  const [enPause, setEnPause] = useState(false)

  useLayoutEffect(() => {
    if (prefersReducedMotion() || !track.current || !stage.current || !root.current) return
    const el = track.current, scene = stage.current
    const cartes = gsap.utils.toArray<HTMLElement>('.avis__card', el)

    // mesures mises en cache : rien n'est relu dans le DOM pendant l'animation
    let boucle = 0, vw = 0, gauche = 0
    let centres: number[] = []
    const mesurer = () => {
      boucle = el.scrollWidth / COPIES
      vw = window.innerWidth
      gauche = scene.getBoundingClientRect().left
      centres = cartes.map(c => c.offsetLeft + c.offsetWidth / 2)
    }
    mesurer()

    const setX = gsap.quickSetter(el, 'x', 'px')
    const focus = cartes.map(() => false)
    const echelle = cartes.map(() => -1)   // dernière valeur écrite : on n'écrit que ce qui change
    const allure = { v: 1 }   // 1 = croisière, 0 = arrêt (survol, pause)
    let x = 0

    const tick = (_t: number, dt: number) => {
      x -= (VITESSE * allure.v * Math.min(dt, 50)) / 1000
      if (x <= -boucle || x > 0) x = gsap.utils.wrap(-boucle, 0, x)
      setX(x)
      const mid = vw / 2
      for (let i = 0; i < centres.length; i++) {
        const k = 1 - Math.min(1, Math.abs(gauche + x + centres[i] - mid) / (vw * 0.5))
        const e = Math.round((0.86 + k * 0.14) * 2000) / 2000
        if (e !== echelle[i]) { echelle[i] = e; cartes[i].style.setProperty('scale', String(e)) }
        const f = k > 0.8
        if (f !== focus[i]) { focus[i] = f; cartes[i].classList.toggle('is-focus', f) }
      }
    }

    // l'animation ne tourne que lorsque la section est à l'écran
    let actif = false
    const lancer = (on: boolean) => {
      if (on === actif) return
      actif = on
      if (on) gsap.ticker.add(tick)
      else gsap.ticker.remove(tick)
    }
    const st = ScrollTrigger.create({
      trigger: root.current, start: 'top bottom', end: 'bottom top',
      onToggle: self => lancer(self.isActive),
      onRefresh: mesurer,
    })
    lancer(st.isActive)
    tick(0, 0)

    // survol : on ralentit jusqu'à l'arrêt, puis on repart en douceur
    let pause = false
    const ralentir = () => gsap.to(allure, { v: 0, duration: 0.8, ease: 'power2.out', overwrite: true })
    const reprendre = () => { if (!pause) gsap.to(allure, { v: 1, duration: 1.2, ease: 'power2.inOut', overwrite: true }) }
    pauseRef.current = (p: boolean) => { pause = p; if (p) ralentir(); else reprendre() }
    const survol = window.matchMedia('(hover: hover)').matches
    if (survol) { scene.addEventListener('pointerenter', ralentir); scene.addEventListener('pointerleave', reprendre) }
    window.addEventListener('resize', mesurer)
    document.fonts?.ready.then(mesurer)

    return () => {
      lancer(false)
      st.kill()
      gsap.killTweensOf(allure)
      window.removeEventListener('resize', mesurer)
      if (survol) { scene.removeEventListener('pointerenter', ralentir); scene.removeEventListener('pointerleave', reprendre) }
      gsap.set(el, { clearProps: 'transform' })
      cartes.forEach(c => { c.style.removeProperty('scale'); c.style.removeProperty('opacity') })
    }
  }, [])

  const basculer = () => { const p = !enPause; setEnPause(p); pauseRef.current(p) }

  const liste = Array.from({ length: COPIES }, () => AVIS).flat()

  return (
    <section className="avis" id="avis" ref={root} data-ground="olive" aria-labelledby="avis-titre">
      <header className="avis__head">
        <div data-reveal>
          <p className="eyebrow">Ils en parlent</p>
          <h2 id="avis-titre" className="titre" data-split>Vos avis,<br /><em>notre fierté</em></h2>
        </div>
        <div className="avis__note-line" data-reveal>
          <span className="avis__note"><strong>{NOTE.valeur}</strong><small>/5</small></span>
          <Etoiles />
          <span className="avis__total">{NOTE.total} avis sur Google</span>
          <a className="lien" href={CONTACT.avisGoogle} target="_blank" rel="noopener noreferrer">Tous les avis <span aria-hidden="true">↗</span></a>
        </div>
      </header>

      <div className="avis__stage" ref={stage}>
        <ul className="avis__track" ref={track}>
          {liste.map((a, i) => (
            <li className="avis__card" key={a.nom + i} aria-hidden={i >= AVIS.length || undefined}>
              <span className="avis__avatar" aria-hidden="true">{a.nom.charAt(0)}</span>
              <Etoiles />
              <p className="avis__texte">{a.texte}</p>
              <p className="avis__auteur"><strong>{a.nom}</strong><span>{a.quand}</span></p>
            </li>
          ))}
        </ul>
      </div>

      <div className="avis__ctrl">
        <button type="button" className="avis__pause" onClick={basculer} aria-pressed={enPause}
                aria-label={enPause ? 'Reprendre le défilement des avis' : 'Mettre en pause le défilement des avis'}>
          {enPause
            ? <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M7 4.5v15l13-7.5z" /></svg>
            : <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg>}
        </button>
      </div>
    </section>
  )
}

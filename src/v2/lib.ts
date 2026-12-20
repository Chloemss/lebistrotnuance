import { useEffect, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'
import { HORAIRES, JOURS } from './data'

gsap.registerPlugin(ScrollTrigger, SplitText)
// mobile : la barre d'adresse qui apparaît/disparaît ne recalcule plus tout (pas d'à-coup)
ScrollTrigger.config({ ignoreMobileResize: true })

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* Lissage des scènes liées au défilement.
   Souris / pavé : Lenis lisse déjà le défilement, la scène le suit exactement (true) ;
   un second lissage par-dessus donnerait une impression de retard, « pas fluide ».
   Écran tactile : défilement natif, un léger lissage (0,5 s) absorbe les à-coups. */
export const SCRUB: true | number =
  typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches ? 0.5 : true

/* ── Heure de Villeneuve-Loubet, quel que soit le fuseau du visiteur ── */
function parisNow() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false,
  }).formatToParts(new Date())
  const get = (t: string) => parts.find(p => p.type === t)?.value ?? ''
  const day = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(get('weekday'))
  const minutes = (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10)
  return { day, minutes }
}

export const formatHeure = (m: number) => {
  const mm = ((m % 1440) + 1440) % 1440
  const h = Math.floor(mm / 60), min = mm % 60
  return `${h === 0 ? '00' : h}h${min ? String(min).padStart(2, '0') : ''}`
}

export interface Statut { ouvert: boolean; texte: string; jour: number; soir: boolean }

export function computeStatut(): Statut {
  const { day, minutes } = parisNow()
  const soir = minutes >= 18 * 60 + 30 || minutes < 7 * 60
  // service en cours aujourd'hui, ou débordement de la veille après minuit
  for (const [o, f] of HORAIRES[day]) {
    if (minutes >= o && minutes < f) return { ouvert: true, texte: `Ouvert · jusqu’à ${formatHeure(f)}`, jour: day, soir }
  }
  const veille = (day + 6) % 7
  for (const [, f] of HORAIRES[veille]) {
    if (f > 1440 && minutes < f - 1440) return { ouvert: true, texte: `Ouvert · jusqu’à ${formatHeure(f)}`, jour: day, soir }
  }
  // prochaine ouverture
  for (let d = 0; d < 8; d++) {
    const j = (day + d) % 7
    for (const [o] of HORAIRES[j]) {
      if (d === 0 && o <= minutes) continue
      const quand = d === 0 ? '' : d === 1 ? 'demain ' : `${JOURS[j].toLowerCase()} `
      return { ouvert: false, texte: `Fermé · ouvre ${quand}à ${formatHeure(o)}`, jour: day, soir }
    }
  }
  return { ouvert: false, texte: 'Fermé', jour: day, soir }
}

/* L'heure qu'il est au bistrot (« 14h32 »), mise à jour toutes les 15 secondes */
export const heureParis = () => formatHeure(parisNow().minutes)

export function useHeure() {
  const [heure, setHeure] = useState(heureParis)
  useEffect(() => {
    const id = window.setInterval(() => setHeure(heureParis()), 15_000)
    return () => window.clearInterval(id)
  }, [])
  return heure
}

export function useStatut() {
  const [statut, setStatut] = useState<Statut>(() => computeStatut())
  useEffect(() => {
    const id = window.setInterval(() => setStatut(computeStatut()), 60_000)
    return () => window.clearInterval(id)
  }, [])
  return statut
}

/* ── Lever de rideau : quand la loading page s'efface, le site prend le relais ──
   (défilement débloqué, animation d'ouverture de l'accueil lancée au même instant) */
let lenis: Lenis | null = null
let pret = false
const enAttente = new Set<() => void>()

export function marquerPret() {
  if (pret) return
  pret = true
  document.body.classList.remove('is-loading')
  lenis?.start()
  // positions recalculées une fois tout en place (polices, images), encore sous le fondu du loader
  ScrollTrigger.refresh()
  enAttente.forEach(f => f())
  enAttente.clear()
}

export function quandPret(f: () => void) {
  if (pret) { f(); return () => {} }
  enAttente.add(f)
  return () => { enAttente.delete(f) }
}

/* ── Défilement fluide (Lenis) synchronisé avec GSAP ScrollTrigger ── */
export function useSmoothScroll() {
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    if (prefersReducedMotion()) return
    // lerp 0,1 : doux mais réactif (0,08 laissait la page « flotter » après la molette)
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, touchMultiplier: 1.2, smoothWheel: true, autoRaf: false })
    if (!pret) lenis.stop()
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t: number) => lenis?.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis?.destroy()
      lenis = null
    }
  }, [])
}

/* Ancres internes : défilement doux, focus déplacé pour l'accessibilité */
export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.4 })
  else el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  el.setAttribute('tabindex', '-1')
  el.focus({ preventScroll: true })
}

export function useAnchorLinks() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a[href^="#"]') as HTMLAnchorElement | null
      if (!a) return
      const id = a.getAttribute('href')!.slice(1)
      if (!id || !document.getElementById(id)) return
      e.preventDefault()
      history.replaceState(null, '', `#${id}`)
      scrollToId(id)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])
}

/* ── Les « nuances » : chaque section déclare son fond (data-ground) ;
   quand elle occupe le milieu de l'écran, toute la page glisse vers cette teinte.
   Les couleurs sont des propriétés CSS animées (@property) dans site.css. ── */
export function useGround() {
  useEffect(() => {
    const html = document.documentElement
    const poser = (g?: string) => { if (g && html.dataset.ground !== g) html.dataset.ground = g }
    const sections = gsap.utils.toArray<HTMLElement>('body [data-ground]')
    // une section épinglée vit dans son « pin-spacer », plus haut qu'elle : on suit celui-ci
    const zone = (s: HTMLElement) =>
      s.parentElement?.classList.contains('pin-spacer') ? s.parentElement : s

    // si deux zones se chevauchent (bas de page), la plus basse l'emporte
    let triggers: ScrollTrigger[] = []
    const maj = () => {
      for (let i = triggers.length - 1; i >= 0; i--) {
        if (triggers[i].isActive) { poser(sections[i].dataset.ground); return }
      }
    }
    // la section qui occupe le milieu de l'écran donne sa nuance (le pied de page compris : il dépasse la moitié de l'écran)
    triggers = sections.map(s => ScrollTrigger.create({
      trigger: zone(s),
      start: 'top 50%',
      end: 'bottom 50%',
      onToggle: maj,
    }))

    // état de départ (rechargement en milieu de page, lien vers une ancre)
    const milieu = window.innerHeight / 2
    const courante = sections.find(s => {
      const r = zone(s).getBoundingClientRect()
      return r.top <= milieu && r.bottom > milieu
    })
    poser(courante?.dataset.ground ?? sections[0]?.dataset.ground)

    return () => triggers.forEach(t => t.kill())
  }, [])
}

/* ── Apparitions : un seul geste pour tout le site ──
   [data-reveal] monte et se dévoile ; les éléments qui entrent ensemble
   s'enchaînent de 90 ms (la transition elle-même est dans site.css). */
export function useGlobalMotion() {
  useEffect(() => {
    const html = document.documentElement
    // polices et images chargées tardivement changent les hauteurs : on recalcule les repères
    let actif = true
    const refresh = () => { if (actif) ScrollTrigger.refresh() }
    window.addEventListener('load', refresh)
    document.fonts?.ready.then(refresh)

    let ctx: gsap.Context | null = null
    let mm: gsap.MatchMedia | null = null
    let decoupes: SplitText[] = []
    if (prefersReducedMotion()) html.classList.remove('has-motion')
    else {
      html.classList.add('has-motion')
      ctx = gsap.context(() => {
        // parallaxe d'une image dans son cadre : elle glisse de -v % à +v % pendant sa traversée de l'écran
        // (l'image est agrandie en CSS, [data-parallax] { --s-fin }, pour ne jamais découvrir le bord).
        // On anime une variable (--py) lue par la propriété CSS translate : GSAP ne touche pas
        // à transform/scale, et le léger zoom arrière de l'apparition reste libre.
        gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach(el => {
          const v = parseFloat(el.dataset.parallax || '6')
          gsap.fromTo(el, { '--py': `${-v}%` }, {
            '--py': `${v}%`, ease: 'none',
            scrollTrigger: { trigger: el.parentElement ?? el, start: 'top bottom', end: 'bottom top', scrub: SCRUB },
          })
        })

        ScrollTrigger.batch('[data-reveal]', {
          start: 'top 90%',
          once: true,
          onEnter: els => els.forEach((el, i) => {
            (el as HTMLElement).style.setProperty('--i', String(i))
            el.classList.add('is-in')
          }),
        })

        // titres [data-split] : chaque ligne monte depuis son propre cache ;
        // redécoupés si la largeur change ou quand les polices arrivent
        decoupes = gsap.utils.toArray<HTMLElement>('[data-split]').map(el => SplitText.create(el, {
          type: 'lines', mask: 'lines', linesClass: 'ligne', autoSplit: true,
          onSplit: self => gsap.from(self.lines, {
            yPercent: 120, duration: 1.3, ease: 'expo.out', stagger: 0.1,
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          }),
        }))
      })

      // profondeur : des calques qui glissent à des vitesses différentes (grand écran seulement)
      mm = gsap.matchMedia()
      mm.add('(min-width: 900px)', () => {
        gsap.utils.toArray<HTMLElement>('[data-profondeur]').forEach(el => {
          const v = parseFloat(el.dataset.profondeur || '1')
          gsap.fromTo(el, { y: () => v * window.innerHeight * 0.09 }, {
            y: () => -v * window.innerHeight * 0.09, ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: SCRUB, invalidateOnRefresh: true },
          })
        })
      })
    }
    return () => {
      actif = false
      window.removeEventListener('load', refresh)
      decoupes.forEach(d => d.revert())
      ctx?.revert()
      mm?.revert()
    }
  }, [])
}

export { gsap, ScrollTrigger }

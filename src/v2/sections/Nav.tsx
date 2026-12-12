import { useEffect, useRef, useState } from 'react'
import { CONTACT } from '../data'
import { gsap, ScrollTrigger } from '../lib'

const LIENS = [
  { label: 'À propos',     href: '#a-propos' },
  { label: 'La carte',     href: '#carte' },
  { label: 'Avis',         href: '#avis' },
  { label: 'Nous trouver', href: '#localisation' },
]

export default function Nav() {
  const [solid, setSolid]   = useState(false)
  const [hidden, setHidden] = useState(false)
  const [open, setOpen]     = useState(false)
  const [actif, setActif]   = useState<string | null>(null)
  const barre = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setSolid(y > window.innerHeight * 0.75)
      setHidden(y > last && y > 200)
      last = y
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // fil de progression aux couleurs de l'enseigne (dégradé des nuances)
  useEffect(() => {
    if (!barre.current) return
    const set = gsap.quickSetter(barre.current, 'scaleX')
    const st = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: self => set(self.progress) })
    return () => st.kill()
  }, [])

  // section en cours : son lien est souligné (et annoncé aux lecteurs d'écran)
  useEffect(() => {
    const triggers = LIENS.map(l => {
      const el = document.querySelector<HTMLElement>(l.href)
      if (!el) return null
      return ScrollTrigger.create({
        trigger: el, start: 'top 50%', end: 'bottom 50%',
        onToggle: self => setActif(a => self.isActive ? l.href : a === l.href ? null : a),
      })
    })
    return () => triggers.forEach(t => t?.kill())
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('is-menu-open', open)
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const cls = ['nav', solid && 'nav--solid', hidden && !open && 'nav--hidden', open && 'nav--open']
    .filter(Boolean).join(' ')

  return (
    <>
      <span className="progress" ref={barre} aria-hidden="true" />
      <header className={cls}>
        <div className="nav__bar">
          <a href="#top" className="nav__logo" aria-label="Le Bistrot des Nuances — accueil" onClick={() => setOpen(false)}>
            <img src="/logo-bn.png" alt="" width="120" height="58" />
          </a>

          <nav className="nav__links" aria-label="Navigation principale">
            {LIENS.map(l => (
              <a key={l.href} href={l.href} className={`nav__link${actif === l.href ? ' is-actif' : ''}`}
                 aria-current={actif === l.href ? 'true' : undefined}>{l.label}</a>
            ))}
          </nav>

          <div className="nav__right">
            <a href="#contact" className="btn btn--sm nav__cta">Réserver</a>
            <button
              className="nav__burger"
              aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={open}
              aria-controls="menu-mobile"
              onClick={() => setOpen(o => !o)}
            >
              <span /><span />
            </button>
          </div>
        </div>

        <div id="menu-mobile" className="nav__sheet" aria-hidden={!open}>
          <nav aria-label="Menu mobile">
            {[...LIENS, { label: 'Nous contacter', href: '#contact' }].map((l, i) => (
              <a key={l.href} href={l.href} className="nav__sheet-link" tabIndex={open ? 0 : -1}
                 style={{ transitionDelay: open ? `${120 + i * 60}ms` : '0ms' }}
                 onClick={() => setOpen(false)}>
                <span className="nav__sheet-num">0{i + 1}</span>{l.label}
              </a>
            ))}
          </nav>
          <div className="nav__sheet-foot">
            {CONTACT.tel.map(t => <a key={t.href} href={t.href} tabIndex={open ? 0 : -1}>{t.label}</a>)}
            <a href={CONTACT.instagram} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1}>Instagram</a>
          </div>
        </div>
      </header>
    </>
  )
}

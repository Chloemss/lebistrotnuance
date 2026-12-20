import { Fragment, useLayoutEffect, useRef } from 'react'
import { gsap, prefersReducedMotion, quandPret, SCRUB, ScrollTrigger, useStatut } from '../lib'
import { HORAIRES_AFFICHAGE } from '../data'
import { Img } from '../photos'
import type { Photo } from '../photos'

/* Scène des cartes, reprise de la vidéo (0 → 10 s) :
   1. une pile de cartes arrive, le titre centré monte mot par mot ;
   2. les cartes s'éventent en rangée, trois bulles se collent dessus ;
   3. au défilement, l'écran reste figé : le titre remonte, les cartes se referment en pile ;
   4. la pile glisse à droite et se déploie en cascade qui déborde de l'écran,
      pendant que le texte de gauche s'écrit mot par mot. */
const CARTES: { img: Photo; r: number; dy: number }[] = [
  { img: 'jour-p',      r: -7, dy: 5 },
  { img: 'cocktails-p', r: 5,  dy: -4 },
  { img: 'soir-p',      r: -3, dy: 7 },
  { img: 'lounge-p',    r: 8,  dy: -6 },
  { img: 'terrasse-p',  r: -5, dy: 3 },
]

const TITRE_1 = [['Un', 'lieu,'], ['mille', '*nuances']]
const TITRE_2: { mots: string[]; accent?: boolean }[] = [
  { mots: ['Restaurant,', 'bar', '&', 'lounge'] },
  { mots: ['pensé', 'comme', 'une', 'guinguette'], accent: true },
  { mots: ['contemporaine'] },
]

/* écart entre les cartes de la rangée (en % de leur largeur) */
const PAS_RANGEE = 58

/* Bulles : des autocollants posés en vrac sur les photos, chacun sa forme, sa couleur et son angle.
   terre : pilule terre cuite à pointe de dialogue ; or : macaron doré à bord ondulé ;
   nuit : étiquette du soir, une ampoule de guirlande. La place de chacune est dans site.css.
   prof : amplitude (px) du suivi de la souris ; fuite : envol au défilement (x, y, rotation). */
type BulleDef = { cle: string; mot: string; peau: 'terre' | 'champagne' | 'nuit'; angle: number; prof: number }
const BULLES_1: (BulleDef & { fuite: [number, number, number] })[] = [
  { cle: 'resto',  mot: 'restaurant', peau: 'terre', angle: -8, prof: 22, fuite: [-140, -60, -50] },
  { cle: 'bar',    mot: 'bar',        peau: 'champagne', angle: 14, prof: 36, fuite: [40, -160, 160] },
  { cle: 'lounge', mot: 'lounge',     peau: 'nuit',  angle: 6,  prof: 16, fuite: [150, 90, 45] },
]
const BULLES_2: BulleDef[] = [
  { cle: 'maison',    mot: 'cuisine maison', peau: 'terre', angle: -7, prof: 20 },
  { cle: 'cocktails', mot: 'cocktails',      peau: 'nuit',  angle: 8,  prof: 30 },
]

/* ancre (point fixe, suit la souris) → pop (apparition, envol) → corps (forme, flottement) */
function Bulle({ b, temps }: { b: BulleDef; temps: 1 | 2 }) {
  return (
    <span className={`hero__bulle hero__bulle--t${temps} hero__bulle--${b.peau} hero__bulle--${b.cle}`}>
      <span className="hero__bulle-pop">
        <span className="hero__bulle-corps">
          <span className="hero__bulle-mot">{b.mot}</span>
        </span>
      </span>
    </span>
  )
}

export default function Hero() {
  const root = useRef<HTMLElement>(null)
  const statut = useStatut()
  const aujourdhui = statut.jour

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    let annuler = () => {}
    const mm = gsap.matchMedia()
    const ctx = gsap.context((self) => {
      const cartes = gsap.utils.toArray<HTMLElement>('.hero__card')
      const scene = root.current!.querySelector<HTMLElement>('.hero__cards')!
      const tete = root.current!.querySelector<HTMLElement>('.hero__head')!
      const pops1 = Array.from(scene.querySelectorAll<HTMLElement>('.hero__bulle--t1 .hero__bulle-pop'))
      const pops2 = Array.from(scene.querySelectorAll<HTMLElement>('.hero__bulle--t2 .hero__bulle-pop'))
      // temps 1 : l'éventail se centre dans l'espace libre entre le titre et le bas de l'écran
      // (56 px gardés en bas, la bulle « lounge » déborde un peu sous les cartes), jamais sous le titre
      const decalage = () => {
        const haut = tete.offsetTop + tete.offsetHeight + 28
        const bas = window.innerHeight - 56
        return Math.max(0, Math.round((haut + bas) / 2 - window.innerHeight / 2))
      }
      const poserDecalage = () => scene.style.setProperty('--decal', `${decalage()}px`)
      poserDecalage()
      ScrollTrigger.addEventListener('refreshInit', poserDecalage)
      self.add(() => () => ScrollTrigger.removeEventListener('refreshInit', poserDecalage))
      gsap.set(cartes, { xPercent: -50, yPercent: -50 })
      gsap.set('.hero__scene2', { autoAlpha: 0 })
      gsap.set('.hero__w2', { opacity: 0, yPercent: 40 })
      gsap.set(pops2, { scale: 0, opacity: 0, rotation: (i: number) => BULLES_2[i].angle - 24 })

      // ── ouverture : jouée à l'instant où la loading page s'efface
      const intro = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
        .fromTo(cartes,
          { scale: 0.55, opacity: 0, y: () => decalage() + 90, rotation: -10 },
          { scale: 1, opacity: 1, y: () => decalage(), rotation: 0, duration: 1.2, stagger: 0.03 }, 0)
        .fromTo('.hero__w1',
          { opacity: 0, yPercent: 45 },
          { opacity: 1, yPercent: 0, duration: 1.1, stagger: 0.1 }, 0.2)
        .to(cartes, {
          xPercent: (i: number) => -50 + (i - 2) * PAS_RANGEE,
          yPercent: (i: number) => -50 + CARTES[i].dy,
          rotation: (i: number) => CARTES[i].r,
          duration: 1.4, ease: 'expo.inOut',
        }, 0.9)
        // les bulles se collent l'une après l'autre : pop qui rebondit, l'angle se pose en oscillant
        .fromTo(pops1,
          { scale: 0.2, opacity: 0, y: 26 },
          { scale: 1, opacity: 1, y: 0, duration: 0.75, stagger: 0.17, ease: 'back.out(2.6)' }, 1.9)
        .fromTo(pops1,
          { rotation: (i: number) => BULLES_1[i].angle - 30 },
          { rotation: (i: number) => BULLES_1[i].angle, duration: 1.4, stagger: 0.17, ease: 'elastic.out(1, 0.45)' }, 1.9)
      // jouée quand la scène arrive à l'écran (elle est sous l'ouverture plein écran)
      annuler = quandPret(() => self.add(() => {
        const st = ScrollTrigger.create({
          trigger: root.current, start: 'top 75%', end: 'max',
          onEnter: () => intro.play(),
        })
        if (st.progress > 0) intro.progress(1)
      }))

      // ── défilement : scène figée, les mêmes cartes voyagent
      mm.add({ large: '(min-width: 900px)', petit: '(max-width: 899px)' }, (c) => {
        const large = c.conditions?.large
        const vw = () => window.innerWidth
        const vh = () => window.innerHeight
        // grand écran : cascade à droite, chaque carte un cran plus bas.
        // mobile : petite rangée en éventail au pied de l'écran, toujours sous les horaires
        // (sur un écran très court, elle glisse plutôt hors du cadre que sur le texte)
        const basDuTexte = () => {
          const s2 = root.current?.querySelector<HTMLElement>('.hero__scene2')
          const h = root.current?.querySelector<HTMLElement>('.hero__horaires')
          return s2 && h ? s2.offsetTop + h.offsetTop + h.offsetHeight : 0
        }
        const demiCarte = () => (cartes[0]?.offsetWidth ?? 108) * 1.25 * 0.62 / 2
        const cx = (i: number) => (large ? 0.15 + i * 0.09 : -0.34 + i * 0.17) * vw()
        const cy = (i: number) => large
          ? (-0.04 + i * 0.075) * vh()
          : Math.max(vh() / 2 - 56, basDuTexte() + 32 + demiCarte() - vh() / 2) - Math.abs(i - 2) * 6

        const tl = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: {
            trigger: root.current, start: 'top top', end: '+=170%',
            pin: true, scrub: SCRUB, anticipatePin: 1, invalidateOnRefresh: true,
            // défilement rapide : l'ouverture se termine net avant que la scène ne bouge
            onEnter: () => intro.progress(1),
          },
        })
        // 1. le titre remonte, les bulles s'envolent chacune de son côté en tournoyant
        tl.to('.hero__head', { yPercent: -80, opacity: 0, duration: 1 }, 0)
          // départ explicite (fin de l'ouverture) : un défilement rapide avant la fin de l'ouverture
          // ne doit pas figer une bulle encore invisible comme point de départ
          .fromTo(pops1,
            { x: 0, y: 0, rotation: (i: number) => BULLES_1[i].angle, scale: 1, opacity: 1 },
            {
              x: (i: number) => BULLES_1[i].fuite[0], y: (i: number) => BULLES_1[i].fuite[1],
              rotation: (i: number) => BULLES_1[i].angle + BULLES_1[i].fuite[2], scale: 0.4, opacity: 0,
              duration: 0.55, stagger: 0.04, ease: 'power2.in', immediateRender: false,
            }, 0)
        // 2. les cartes se referment en une pile au centre
          .fromTo(cartes,
            {
              xPercent: (i: number) => -50 + (i - 2) * PAS_RANGEE,
              yPercent: (i: number) => -50 + CARTES[i].dy,
              rotation: (i: number) => CARTES[i].r,
            },
            { xPercent: -50, yPercent: -50, rotation: 0, duration: 1, immediateRender: false }, 0.2)
        // 3. la pile glisse et se déploie en cascade, le texte de gauche s'écrit
          .to(cartes, { x: cx, y: cy, scale: large ? 1.15 : 0.62, rotation: (i: number) => large ? 0 : (i - 2) * 4, duration: 1.4, stagger: 0.06, ease: 'power3.inOut' }, 1.2)
          .to('.hero__scene2', { autoAlpha: 1, duration: 0.2 }, 1.2)
          .to('.hero__w2', { opacity: 1, yPercent: 0, duration: 0.5, stagger: 0.05, ease: 'power2.out' }, 1.3)
          .from('.hero__fade2', { y: 24, opacity: 0, duration: 0.5, stagger: 0.1 }, 2)
          .to(pops2, { scale: 1, opacity: 1, rotation: (i: number) => BULLES_2[i].angle, duration: 0.45, stagger: 0.15, ease: 'back.out(2.4)' }, 2.3)
        // 4. un temps de pause avant de laisser défiler la suite
          .to({}, { duration: 0.6 })
      })

      // souris (grand écran) : les bulles flottent au-dessus des photos, chacune à sa profondeur
      mm.add('(min-width: 900px) and (pointer: fine)', () => {
        const el = root.current!
        const ancres = Array.from(scene.querySelectorAll<HTMLElement>('.hero__bulle'))
        const prof = [...BULLES_1, ...BULLES_2].map(b => b.prof)
        const versX = ancres.map(a => gsap.quickTo(a, 'x', { duration: 1, ease: 'power3' }))
        const versY = ancres.map(a => gsap.quickTo(a, 'y', { duration: 1, ease: 'power3' }))
        const suivre = (e: PointerEvent) => {
          const nx = e.clientX / window.innerWidth - 0.5, ny = e.clientY / window.innerHeight - 0.5
          ancres.forEach((_, i) => { versX[i](nx * prof[i]); versY[i](ny * prof[i]) })
        }
        const lacher = () => ancres.forEach((_, i) => { versX[i](0); versY[i](0) })
        el.addEventListener('pointermove', suivre)
        el.addEventListener('pointerleave', lacher)
        return () => { el.removeEventListener('pointermove', suivre); el.removeEventListener('pointerleave', lacher) }
      })
    }, root)

    return () => { annuler(); mm.revert(); ctx.revert() }
  }, [])

  return (
    <section className="hero" ref={root} id="accueil" data-ground="creme" aria-labelledby="hero-titre">
      <div className="hero__cards" aria-hidden="true">
        {CARTES.map(c => (
          <span key={c.img} className="hero__card">
            <Img p={c.img} sizes="(min-width: 900px) 300px, 170px" />
          </span>
        ))}
        {BULLES_1.map(b => <Bulle key={b.cle} b={b} temps={1} />)}
        {BULLES_2.map(b => <Bulle key={b.cle} b={b} temps={2} />)}
      </div>

      <div className="hero__content">
        {/* temps 1 : titre centré au-dessus des cartes */}
        <div className="hero__head">
          <h2 id="hero-titre" className="hero__title">
            {TITRE_1.map((ligne, l) => (
              <span key={l} className="hero__ligne">
                {ligne.map((m, i) => (
                  <Fragment key={i}>
                    {m.startsWith('*')
                      ? <em className="hero__w1">{m.slice(1)}</em>
                      : <span className="hero__w1">{m}</span>}
                    {i < ligne.length - 1 ? ' ' : null}
                  </Fragment>
                ))}
              </span>
            ))}
          </h2>
        </div>

        {/* temps 2 : texte à gauche, cartes en cascade à droite */}
        <div className="hero__scene2">
          <p className="eyebrow hero__fade2">L’esprit du lieu</p>
          <h2 className="hero__title2">
            {TITRE_2.map((l, k) => (
              <span key={k} className={`hero__ligne${l.accent ? ' hero__ligne--accent' : ''}`}>
                {l.mots.map((m, i) => (
                  <Fragment key={i}>
                    <span className="hero__w2">{m}</span>
                    {i < l.mots.length - 1 ? ' ' : null}
                  </Fragment>
                ))}
              </span>
            ))}
          </h2>
          <div className="hero__actions2 hero__fade2">
            <a href="#carte" className="btn">Voir la carte</a>
            <a href="#a-propos" className="btn btn--ghost">En savoir plus</a>
          </div>
          <div className="hero__horaires hero__fade2">
            <h3 className="sr-only">Horaires d’ouverture</h3>
            {/* aujourd'hui en grand, avec l'état en direct */}
            <p className="hero__auj">
              <span className={`hero__statut${statut.ouvert ? ' is-ouvert' : ''}`}>
                <span className="hero__statut-point" aria-hidden="true" />{statut.texte}
              </span>
              <span className="hero__auj-heures">
                {(HORAIRES_AFFICHAGE.find(h => h.idx.includes(aujourdhui))?.services ?? []).map(sv => <span key={sv}>{sv}</span>)}
              </span>
            </p>
            {/* la semaine, en petit : jours, journée, soir alignés */}
            <dl className="hero__jours">
              {HORAIRES_AFFICHAGE.map(h => {
                const auj = h.idx.includes(aujourdhui)
                return (
                  <div key={h.jours} className={`hero__jour${auj ? ' is-today' : ''}`} aria-current={auj ? 'date' : undefined}>
                    <dt>{h.jours.replace(' — ', ' – ')}</dt>
                    <dd>{h.services[0]}</dd>
                    <dd>{h.services[1] ?? ''}</dd>
                  </div>
                )
              })}
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}

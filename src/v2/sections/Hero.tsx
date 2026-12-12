import { Fragment, useLayoutEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { gsap, prefersReducedMotion, quandPret, useStatut } from '../lib'
import { NOTE } from '../data'

/* Scène d'ouverture, reprise de la vidéo (0 → 10 s) :
   1. une pile de cartes arrive, le titre centré apparaît mot par mot (flou → net) ;
   2. les cartes s'éventent en rangée, deux bulles apparaissent ;
   3. au défilement, l'écran reste figé : le titre remonte, les cartes se referment en pile ;
   4. la pile glisse à droite et se déploie en cascade qui déborde de l'écran,
      pendant que le texte de gauche s'écrit mot par mot. */
const CARTES = [
  { img: 'bistrotier',    r: -7, dy: 5 },
  { img: 'planche-entrees', r: 5, dy: -4 },
  { img: 'poulpe',        r: -3, dy: 7 },
  { img: 'cote-boeuf',    r: 8,  dy: -6 },
  { img: 'planche-melon', r: -5, dy: 3 },
]

const TITRE_1 = [['Le', 'bistrot'], ['des', '*nuances']]
const TITRE_2: { mots: string[]; accent?: boolean }[] = [
  { mots: ['Restaurant,', 'bar', '&', 'lounge'] },
  { mots: ['pensé', 'comme', 'une', 'guinguette'], accent: true },
  { mots: ['contemporaine'] },
]
const TEXTE_2 =
  "Niché au cœur de Villeneuve-Loubet, ce lieu de vie hybride cultive l'art du bien-recevoir : cuisine maison généreuse, cocktails signatures et atmosphère chaleureuse."

/* écart entre les cartes de la rangée (en % de leur largeur) */
const PAS_RANGEE = 58

export default function Hero() {
  const statut = useStatut()
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    let annuler = () => {}
    const mm = gsap.matchMedia()
    const ctx = gsap.context(() => {
      const cartes = gsap.utils.toArray<HTMLElement>('.hero__card')
      gsap.set(cartes, { xPercent: -50, yPercent: -50 })
      gsap.set('.hero__scene2', { autoAlpha: 0 })
      gsap.set('.hero__w2', { opacity: 0.08, filter: 'blur(8px)' })
      gsap.set('.hero__pop2', { scale: 0, opacity: 0 })

      // ── ouverture : jouée à l'instant où la loading page s'efface
      const intro = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
        .fromTo(cartes,
          { scale: 0.55, opacity: 0, y: 90, rotation: -10 },
          { scale: 1, opacity: 1, y: 0, rotation: 0, duration: 1.2, stagger: 0.03 }, 0)
        .fromTo('.hero__w1',
          { opacity: 0, filter: 'blur(10px)' },
          { opacity: 1, filter: 'blur(0px)', duration: 0.9, stagger: 0.12, ease: 'power2.out' }, 0.2)
        .from('.hero__fade', { y: 18, opacity: 0, duration: 1.1, stagger: 0.08 }, 1.1)
        .to(cartes, {
          xPercent: (i: number) => -50 + (i - 2) * PAS_RANGEE,
          yPercent: (i: number) => -50 + CARTES[i].dy,
          rotation: (i: number) => CARTES[i].r,
          duration: 1.4, ease: 'expo.inOut',
        }, 0.9)
        .fromTo('.hero__pop1', { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.7, stagger: 0.2, ease: 'back.out(2)' }, 1.9)
      annuler = quandPret(() => intro.play())

      // ── défilement : scène figée, les mêmes cartes voyagent
      mm.add({ large: '(min-width: 900px)', petit: '(max-width: 899px)' }, (c) => {
        const large = c.conditions?.large
        const vw = () => window.innerWidth
        const vh = () => window.innerHeight
        // cascade : chaque carte un cran plus à droite et plus bas, la dernière déborde
        const cx = (i: number) => (large ? 0.15 + i * 0.09 : -0.12 + i * 0.16) * vw()
        const cy = (i: number) => (large ? -0.04 + i * 0.075 : 0.09 + i * 0.06) * vh()

        const tl = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: {
            trigger: root.current, start: 'top top', end: '+=170%',
            pin: true, scrub: 0.6, invalidateOnRefresh: true,
          },
        })
        // 1. le titre et le bas de page remontent, les bulles s'effacent
        tl.to('.hero__head', { yPercent: -80, opacity: 0, duration: 1 }, 0)
          .to('.hero__foot', { y: 60, opacity: 0, duration: 0.7 }, 0)
          .to('.hero__pop1', { scale: 0, opacity: 0, duration: 0.4, stagger: 0.05 }, 0)
        // 2. les cartes se referment en une pile au centre
          .fromTo(cartes,
            {
              xPercent: (i: number) => -50 + (i - 2) * PAS_RANGEE,
              yPercent: (i: number) => -50 + CARTES[i].dy,
              rotation: (i: number) => CARTES[i].r,
            },
            { xPercent: -50, yPercent: -50, rotation: 0, duration: 1, immediateRender: false }, 0.2)
        // 3. la pile glisse et se déploie en cascade, le texte de gauche s'écrit
          .to(cartes, { x: cx, y: cy, scale: large ? 1.15 : 0.9, duration: 1.4, stagger: 0.06, ease: 'power3.inOut' }, 1.2)
          .to('.hero__scene2', { autoAlpha: 1, duration: 0.2 }, 1.2)
          .to('.hero__w2', { opacity: 1, filter: 'blur(0px)', duration: 0.5, stagger: 0.06, ease: 'none' }, 1.3)
          .from('.hero__fade2', { y: 24, opacity: 0, duration: 0.5, stagger: 0.1 }, 2)
          .to('.hero__pop2', { scale: 1, opacity: 1, duration: 0.4, stagger: 0.15, ease: 'back.out(2)' }, 2.3)
        // 4. un temps de pause avant de laisser défiler la suite
          .to({}, { duration: 0.6 })
      })
    }, root)

    return () => { annuler(); mm.revert(); ctx.revert() }
  }, [])

  return (
    <section className="hero" ref={root} id="accueil" data-ground="creme" aria-labelledby="hero-titre">
      <div className="hero__cards" aria-hidden="true">
        {CARTES.map(c => (
          <span key={c.img} className="hero__card"
                style={{ '--img': `url('/img/${c.img}.webp')` } as CSSProperties} />
        ))}
        <span className="hero__pop hero__pop1" style={{ '--k': -1 } as CSSProperties}>restaurant</span>
        <span className="hero__pop hero__pop1" style={{ '--k': 1 } as CSSProperties}>lounge</span>
        <span className="hero__pop hero__pop2 hero__pop2--a">cuisine maison</span>
        <span className="hero__pop hero__pop2 hero__pop2--b">cocktails</span>
      </div>

      <div className="hero__content">
        {/* temps 1 : titre centré au-dessus des cartes */}
        <div className="hero__head">
          <p className="eyebrow hero__fade">Villeneuve-Loubet · Restaurant, bar & lounge</p>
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

        <div className="hero__foot">
          <p className="hero__lede hero__fade">
            Une terrasse sous les voiles, une cuisine maison généreuse,
            du café du matin aux guirlandes du soir.
          </p>
          <div className="hero__actions hero__fade">
            <a href="#carte" className="btn">Voir la carte</a>
            <a href="#localisation" className="btn btn--ghost">Venir nous voir</a>
          </div>
          <div className="hero__meta hero__fade">
            <span className={`status ${statut.ouvert ? 'status--open' : ''}`} role="status">
              <span className="status__dot" aria-hidden="true" />{statut.texte}
            </span>
            <a className="hero__rating" href="#avis"><strong>{NOTE.valeur}</strong> / 5 · {NOTE.total} avis Google</a>
          </div>
        </div>

        {/* temps 2 : texte à gauche, cartes en cascade à droite */}
        <div className="hero__scene2">
          <p className="eyebrow hero__fade2">Guinguette contemporaine</p>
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
          <p className="hero__texte2 hero__fade2">{TEXTE_2}</p>
          <div className="hero__actions2 hero__fade2">
            <a href="#carte" className="btn">Voir la carte</a>
            <a href="#a-propos" className="btn btn--ghost">En savoir plus</a>
          </div>
        </div>
      </div>
    </section>
  )
}

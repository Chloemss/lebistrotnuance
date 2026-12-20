import { useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import { CARTE } from '../data'
import { gsap, prefersReducedMotion } from '../lib'
import { Img } from '../photos'
import type { Photo } from '../photos'

/* La carte, dans le langage du site (fond blanc, titres Bricolage, accent terracotta) :
   1. un éventail de photos, comme l'ouverture du hero : la pile arrive puis s'ouvre en rangée ;
   2. la carte complète, compacte : la liste des catégories à gauche (onglets verticaux),
      les plats de la catégorie choisie à droite, en fondu. */
const EVENTAIL: { img: Photo; r: number; dy: number }[] = [
  { img: 'tartare-p', r: -7, dy: 5 },
  { img: 'cesar-p',   r: 5,  dy: -4 },
  { img: 'saumon-p',  r: -3, dy: 7 },
  { img: 'poulpe-p',  r: 8,  dy: -6 },
  { img: 'cordon-p',  r: -5, dy: 3 },
]
/* écart entre les cartes de la rangée (en % de leur largeur), comme dans le hero */
const PAS = 58
const COURT: Record<string, string> = {
  entrees: 'Entrées', planches: 'Planches', salades: 'Salades', pates: 'Pâtes',
  mer: 'La mer', terre: 'La terre', plats: 'Burgers & plats', douceurs: 'Douceurs',
}

export default function Carte() {
  const [actif, setActif] = useState(0)
  const onglets = useRef<(HTMLButtonElement | null)[]>([])
  const cat = CARTE[actif]
  const eventail = useRef<HTMLDivElement>(null)

  // l'éventail se joue une fois, quand il entre à l'écran
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const cartes = gsap.utils.toArray<HTMLElement>('.carte__card')
      const range = {
        xPercent: (i: number) => -50 + (i - 2) * PAS,
        yPercent: (i: number) => -50 + EVENTAIL[i].dy,
        rotation: (i: number) => EVENTAIL[i].r,
      }
      if (prefersReducedMotion()) { gsap.set(cartes, range); return }
      gsap.set(cartes, { xPercent: -50, yPercent: -50 })
      gsap.timeline({ defaults: { ease: 'expo.out' }, scrollTrigger: { trigger: eventail.current, start: 'top 80%', once: true } })
        .fromTo(cartes,
          { scale: 0.55, opacity: 0, y: 90, rotation: -10 },
          { scale: 1, opacity: 1, y: 0, rotation: 0, duration: 1.2, stagger: 0.03 }, 0)
        .to(cartes, { ...range, duration: 1.4, ease: 'expo.inOut' }, 0.6)
        .fromTo('.carte__pop', { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.7, stagger: 0.2, ease: 'back.out(2)' }, 1.6)
    }, eventail)
    return () => ctx.revert()
  }, [])

  const aller = (i: number) => {
    const n = (i + CARTE.length) % CARTE.length
    setActif(n)
    onglets.current[n]?.focus()
  }
  const touche = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); aller(actif + 1) }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); aller(actif - 1) }
    else if (e.key === 'Home') { e.preventDefault(); aller(0) }
    else if (e.key === 'End') { e.preventDefault(); aller(CARTE.length - 1) }
  }

  return (
    <section className="carte" id="carte" data-ground="olive" aria-labelledby="carte-titre">
      <div className="carte__inner">
        <header className="carte__head" data-reveal>
          <div>
            <p className="eyebrow">La carte</p>
            <h2 id="carte-titre" className="titre" data-split>Cuisine maison, <br /><em>produits frais</em></h2>
          </div>
          <p className="carte__lede">
            Des produits frais, du fait maison et une cuisine généreuse.
          </p>
        </header>

        <div className="carte__eventail" ref={eventail} aria-hidden="true">
          {EVENTAIL.map(c => (
            <span key={c.img} className="hero__card carte__card">
              <Img p={c.img} sizes="(min-width: 900px) 240px, 120px" />
            </span>
          ))}
          <span className="hero__pop carte__pop" style={{ '--k': -1 } as CSSProperties}>fait maison</span>
          <span className="hero__pop carte__pop" style={{ '--k': 1 } as CSSProperties}>produits frais</span>
        </div>

        <div className="carte__complete">
          <div className="carte__sommaire">
            <p className="carte__sommaire-titre" id="carte-sommaire">Toute la carte</p>
            <div className="carte__onglets" role="tablist" aria-orientation="vertical" aria-labelledby="carte-sommaire" onKeyDown={touche}>
              {CARTE.map((c, i) => (
                <button key={c.id} type="button" role="tab" id={`carte-tab-${c.id}`}
                        ref={el => { onglets.current[i] = el }}
                        aria-selected={i === actif} aria-controls="carte-panneau" tabIndex={i === actif ? 0 : -1}
                        className="carte__lien" onClick={() => setActif(i)}>
                  {COURT[c.id] ?? c.titre}
                  <span className="carte__lien-n">{c.plats.length}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="carte__panneau" id="carte-panneau" role="tabpanel" aria-labelledby={`carte-tab-${cat.id}`} tabIndex={0}>
            <div className="carte__bloc" key={cat.id}>
              <div className="carte__bloc-tete">
                <h3 className="carte__cat">{cat.titre}</h3>
                {cat.note && <p className="carte__note">{cat.note}</p>}
              </div>
              <ul className="carte__plats">
                {cat.plats.map(p => (
                  <li key={p.nom} className="carte__plat">
                    <div className="carte__plat-corps">
                      <p className="carte__plat-ligne">
                        <span className="carte__nom">{p.nom}</span>
                        {p.prix && <span className="carte__prix">{p.prix}{' '}€</span>}
                      </p>
                      {p.desc && <p className="carte__desc">{p.desc}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

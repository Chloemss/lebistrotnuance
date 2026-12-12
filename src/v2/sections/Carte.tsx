import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent, ReactNode } from 'react'
import { CARTE } from '../data'
import type { Categorie } from '../data'
import { prefersReducedMotion } from '../lib'

/* La carte en carnet : une double page ouverte, un peu de biais, sur sa couverture espresso.
   Page de gauche : la photo scotchée, la catégorie. Page de droite : les plats, prix soulignés au crayon.
   On tourne la page (vraie feuille en 3D) avec les flèches, le sommaire, le clavier ou le doigt.
   Sur mobile, le carnet n'a qu'une page : la feuille se tourne en entier. */
const PHOTOS: Record<string, { src: string; alt: string }> = {
  entrees:  { src: '/img/planche-burrata.webp', alt: 'Planche de burrata et antipasti du bistrot' },
  planches: { src: '/img/planche-melon.webp',   alt: 'Planche gourmande au melon' },
  salades:  { src: '/img/cesar-soleil.webp',    alt: 'La César du Bistrot, au soleil' },
  pates:    { src: '/img/planche-burrata.webp', alt: 'Burrata, pignons de pin et pistou' },
  mer:      { src: '/img/poulpe.webp',          alt: 'Fricassée de poulpes à la provençale' },
  terre:    { src: '/img/cote-boeuf.webp',      alt: 'Côte de bœuf grillée' },
  plats:    { src: '/img/bistrotier.webp',      alt: 'Le Bistrotier de bœuf' },
  douceurs: { src: '/img/terrasse-soir.webp',   alt: 'La terrasse du bistrot le soir' },
}
const N = CARTE.length
const DUREE = 950

const deux = (n: number) => String(n).padStart(2, '0')

function usePetitEcran() {
  const q = '(max-width: 899px)'
  const [petit, setPetit] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const f = () => setPetit(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  return petit
}

/* ── contenu des pages ── */
function PageGauche({ cat, i }: { cat: Categorie; i: number }) {
  const photo = PHOTOS[cat.id] ?? { src: '/img/grill.webp', alt: 'Cuisine du bistrot' }
  return (
    <div className="carnet__gauche">
      <figure className="carnet__photo">
        <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async" width="800" height="1000" />
        <span className="carnet__scotch" aria-hidden="true" />
      </figure>
      <p className="carnet__num">{deux(i + 1)} / {deux(N)}</p>
      <h3 className="carnet__cat">{cat.titre}</h3>
      {cat.note && <p className="carnet__note">{cat.note}</p>}
      <p className="carnet__compte">{cat.plats.length} {cat.plats.length > 1 ? 'propositions' : 'proposition'}</p>
    </div>
  )
}

function PageDroite({ cat }: { cat: Categorie }) {
  return (
    <ul className="carnet__plats">
      {cat.plats.map(p => (
        <li key={p.nom} className="carnet__plat">
          <div className="carnet__ligne">
            <span className="carnet__nom">{p.nom}</span>
            <span className="carnet__pointilles" aria-hidden="true" />
            {p.prix && (
              <span className="carnet__prix">
                {p.prix}{' '}€
                <svg className="carnet__trait" viewBox="0 0 60 8" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M2 5.5C14 3 27 6.5 40 4.2C47 3 53 3.4 58 2.6" />
                </svg>
              </span>
            )}
          </div>
          {p.desc && <p className="carnet__desc">{p.desc}</p>}
        </li>
      ))}
    </ul>
  )
}

const Page = ({ cote, children }: { cote: 'g' | 'd' | 'seule'; children?: ReactNode }) => (
  <div className={`carnet__page carnet__page--${cote}`}>{children}</div>
)

export default function Carte() {
  const [actif, setActif] = useState(0)
  const [tour, setTour] = useState<{ vers: number; sens: 1 | -1 } | null>(null)
  const feuille = useRef<HTMLDivElement>(null)
  const onglets = useRef<(HTMLButtonElement | null)[]>([])
  const depart = useRef<number | null>(null)
  const petit = usePetitEcran()

  // sens imposé par les flèches (on fait le tour du carnet), sinon déduit de la page visée
  const tourner = (cible: number, sens?: 1 | -1) => {
    const n = (cible + N) % N
    if (tour || n === actif) return
    if (prefersReducedMotion()) { setActif(n); return }
    setTour({ vers: n, sens: sens ?? (n > actif ? 1 : -1) })
  }

  // la feuille pivote sur la reliure, puis la page cible devient la page courante
  useLayoutEffect(() => {
    if (!tour || !feuille.current) return
    const angle = tour.sens === 1 ? -180 : 180
    const anim = feuille.current.animate(
      [{ transform: 'rotateY(0deg)' }, { transform: `rotateY(${angle * 0.55}deg) translateZ(30px)`, offset: 0.5 }, { transform: `rotateY(${angle}deg)` }],
      { duration: DUREE, easing: 'cubic-bezier(0.45, 0, 0.2, 1)', fill: 'forwards' },
    )
    anim.finished.then(() => { setActif(tour.vers); setTour(null) }).catch(() => {})
    return () => anim.cancel()
  }, [tour])

  const clavier = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); tourner(actif + 1, 1) }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); tourner(actif - 1, -1) }
    else if (e.key === 'Home') { e.preventDefault(); tourner(0) }
    else if (e.key === 'End') { e.preventDefault(); tourner(N - 1) }
  }
  const sommaireClavier = (e: KeyboardEvent) => {
    clavier(e)
    if (['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) {
      const n = e.key === 'Home' ? 0 : e.key === 'End' ? N - 1 : (actif + (e.key === 'ArrowRight' ? 1 : -1) + N) % N
      onglets.current[n]?.focus()
    }
  }
  const glisserDebut = (e: PointerEvent) => { if (e.pointerType !== 'mouse') depart.current = e.clientX }
  const glisserFin = (e: PointerEvent) => {
    if (depart.current === null) return
    const dx = e.clientX - depart.current
    depart.current = null
    if (Math.abs(dx) > 50) tourner(actif + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1)
  }

  const cat = CARTE[actif]
  const cible = tour ? CARTE[tour.vers] : cat
  const iCible = tour ? tour.vers : actif
  const suivant = tour?.sens === 1

  return (
    <section className="carte" id="carte" data-ground="creme" aria-labelledby="carte-titre">
      <div className="carte__inner">
        <header className="carte__head" data-reveal>
          <p className="eyebrow">Cuisine maison</p>
          <h2 id="carte-titre" className="titre">La carte <em>du bistrot</em></h2>
          <p className="lede carte__lede">
            Des produits frais, une cuisine généreuse qui change avec l’humeur du chef.
            Comptez 20 à 30 € par personne.
          </p>
        </header>

        <div className="carnet-scene" data-reveal>
          <div className="carnet" role="tabpanel" id="carnet-page" aria-labelledby={`carnet-tab-${cat.id}`}
               tabIndex={0} onKeyDown={clavier} onPointerDown={glisserDebut} onPointerUp={glisserFin}
               onPointerCancel={() => { depart.current = null }}>
            <span className="carnet__signet" aria-hidden="true" />

            {petit ? (
              <div className="carnet__pages carnet__pages--seule">
                {/* dessous : la page qui arrive */}
                <Page cote="seule"><PageGauche cat={cible} i={iCible} /><PageDroite cat={cible} /></Page>
                {tour && (
                  <div ref={feuille} className={`carnet__feuille carnet__feuille--seule${suivant ? '' : ' carnet__feuille--retour'}`} aria-hidden="true">
                    <div className="carnet__face"><Page cote="seule"><PageGauche cat={cat} i={actif} /><PageDroite cat={cat} /></Page></div>
                    <div className="carnet__face carnet__face--dos"><Page cote="seule" /></div>
                  </div>
                )}
              </div>
            ) : (
              <div className="carnet__pages">
                <Page cote="g">{tour && !suivant ? <PageGauche cat={cible} i={iCible} /> : <PageGauche cat={cat} i={actif} />}</Page>
                <Page cote="d">{tour && suivant ? <PageDroite cat={cible} /> : <PageDroite cat={cat} />}</Page>
                {tour && (
                  <div ref={feuille} className={`carnet__feuille ${suivant ? 'carnet__feuille--d' : 'carnet__feuille--g'}`} aria-hidden="true">
                    <div className="carnet__face">
                      {suivant ? <Page cote="d"><PageDroite cat={cat} /></Page> : <Page cote="g"><PageGauche cat={cat} i={actif} /></Page>}
                    </div>
                    <div className="carnet__face carnet__face--dos">
                      {suivant ? <Page cote="g"><PageGauche cat={cible} i={iCible} /></Page> : <Page cote="d"><PageDroite cat={cible} /></Page>}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="carnet__nav">
            <button type="button" className="carnet__fleche" onClick={() => tourner(actif - 1, -1)} aria-label="Page précédente">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
            </button>
            <div className="carnet__sommaire" role="tablist" aria-label="Sommaire de la carte" onKeyDown={sommaireClavier}>
              {CARTE.map((c, i) => (
                <button key={c.id} type="button" role="tab" id={`carnet-tab-${c.id}`}
                        ref={el => { onglets.current[i] = el }}
                        aria-selected={i === actif} aria-controls="carnet-page" tabIndex={i === actif ? 0 : -1}
                        className="carnet__onglet" onClick={() => tourner(i)}>
                  {c.titre}
                </button>
              ))}
            </div>
            <button type="button" className="carnet__fleche" onClick={() => tourner(actif + 1, 1)} aria-label="Page suivante">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

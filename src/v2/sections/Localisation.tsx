import { useEffect, useRef, useState } from 'react'
import type React from 'react'
import type { LayerGroup, Map as LMap } from 'leaflet'
import { CONTACT, NOTE } from '../data'
import { useStatut } from '../lib'
import { Img } from '../photos'
import type { Photo } from '../photos'

/* Leaflet (≈ 150 Ko) n'est chargé qu'à l'approche de la carte : le site démarre plus vite */
type Leaflet = typeof import('leaflet')
let leaflet: Promise<Leaflet> | null = null
function chargerLeaflet() {
  leaflet ??= Promise.all([import('leaflet'), import('leaflet/dist/leaflet.css')])
    .then(([mod]) => (mod as unknown as { default?: Leaflet }).default ?? mod)
  return leaflet
}


/* Coordonnées du lieu (1 Avenue de la Libération) */
const DEST = { lat: 43.6572597, lon: 7.1219525 }

type Etat =
  | { k: 'idle' }
  | { k: 'busy' }
  | { k: 'ok'; min: number; km: number; adresse: string }
  | { k: 'err'; msg: string }

function formatMin(sec: number) {
  const m = Math.max(1, Math.round(sec / 60))
  if (m < 60) return `${m} min`
  const h = Math.floor(m / 60), r = m % 60
  return r ? `${h} h ${String(r).padStart(2, '0')}` : `${h} h`
}

type Suggestion = { label: string; lat: number; lon: number }

function Itineraire({ onRoute }: { onRoute: (c: [number, number][] | null) => void }) {
  const [adresse, setAdresse] = useState('')
  const [etat, setEtat] = useState<Etat>({ k: 'idle' })
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [actif, setActif] = useState(-1)
  const [ouvert, setOuvert] = useState(false)
  const ctrl = useRef<AbortController>()
  const timer = useRef<number>()

  // autocomplete : interrogation après pause de frappe (400 ms), jamais plus d'une requête à la fois
  useEffect(() => {
    window.clearTimeout(timer.current)
    if (adresse.trim().length < 3) { setSuggestions([]); return }
    timer.current = window.setTimeout(async () => {
      ctrl.current?.abort()
      ctrl.current = new AbortController()
      try {
        const r = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&limit=5&addressdetails=0&countrycodes=fr&q=${encodeURIComponent(adresse)}`,
          { headers: { Accept: 'application/json' }, signal: ctrl.current.signal })
        const data: { display_name: string; lat: string; lon: string }[] = await r.json()
        setSuggestions(data.map(d => ({ label: d.display_name, lat: +d.lat, lon: +d.lon })))
        setActif(-1)
        setOuvert(true)
      } catch { /* requête annulée ou réseau : on ignore */ }
    }, 400)
    return () => window.clearTimeout(timer.current)
  }, [adresse])

  async function trajet(o: { lat: number; lon: number; label: string }) {
    setEtat({ k: 'busy' })
    try {
      const r = await fetch(
        `https://router.project-osrm.org/route/v1/driving/${o.lon},${o.lat};${DEST.lon},${DEST.lat}?overview=full&geometries=geojson`)
      const d = await r.json()
      if (d.code !== 'Ok') { onRoute(null); setEtat({ k: 'err', msg: 'Trajet indisponible pour le moment.' }); return }
      const route = d.routes[0]
      onRoute(route.geometry.coordinates.map(([lon, lat]: [number, number]) => [lat, lon]))
      setEtat({ k: 'ok', min: route.duration, km: route.distance / 1000, adresse: o.label.split(',').slice(0, 2).join(',') })
    } catch {
      onRoute(null)
      setEtat({ k: 'err', msg: 'Le calcul n’a pas abouti. Vérifiez votre connexion.' })
    }
  }

  function choisir(s: Suggestion) {
    setAdresse(s.label)
    setOuvert(false)
    setSuggestions([])
    trajet(s)
  }

  async function calcule(e: React.FormEvent) {
    e.preventDefault()
    if (ouvert && actif >= 0 && suggestions[actif]) return choisir(suggestions[actif])
    if (adresse.trim().length < 3) { setEtat({ k: 'err', msg: 'Saisissez une adresse complète.' }); return }
    setOuvert(false)
    setEtat({ k: 'busy' })
    try {
      const g = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=fr&q=${encodeURIComponent(adresse)}`,
        { headers: { Accept: 'application/json' } })
      const lieux = await g.json()
      if (!lieux.length) { setEtat({ k: 'err', msg: 'Adresse introuvable. Essayez avec le code postal.' }); return }
      trajet({ lat: +lieux[0].lat, lon: +lieux[0].lon, label: lieux[0].display_name })
    } catch {
      setEtat({ k: 'err', msg: 'Le calcul n’a pas abouti. Vérifiez votre connexion.' })
    }
  }

  function onKey(e: React.KeyboardEvent) {
    if (!ouvert || !suggestions.length) return
    if (e.key === 'ArrowDown') { e.preventDefault(); setActif(i => (i + 1) % suggestions.length) }
    if (e.key === 'ArrowUp')   { e.preventDefault(); setActif(i => (i - 1 + suggestions.length) % suggestions.length) }
    if (e.key === 'Escape')    { setOuvert(false) }
  }

  const lienMaps = `https://www.google.com/maps/dir/?api=1&destination=${DEST.lat},${DEST.lon}&origin=${encodeURIComponent(adresse)}`
  const listeId = 'loc-suggestions'

  return (
    <div className="loc__route-box" data-reveal>
      <form className="loc__form" onSubmit={calcule} role="search">
        <label htmlFor="loc-from" className="loc__k">D’où venez-vous ?</label>
        <div className="loc__field">
          <input
            id="loc-from" type="text" autoComplete="off" placeholder="Votre adresse de départ"
            role="combobox" aria-expanded={ouvert && suggestions.length > 0} aria-controls={listeId}
            aria-autocomplete="list"
            aria-activedescendant={actif >= 0 ? `loc-opt-${actif}` : undefined}
            value={adresse}
            onChange={e => { setAdresse(e.target.value); setOuvert(true) }}
            onKeyDown={onKey}
            onBlur={() => setTimeout(() => setOuvert(false), 150)}
            onFocus={() => suggestions.length && setOuvert(true)}
          />
          <button type="submit" className="btn" disabled={etat.k === 'busy'}>
            {etat.k === 'busy' ? 'Calcul…' : 'Calculer'}
          </button>
        </div>

        {ouvert && suggestions.length > 0 && (
          <ul id={listeId} role="listbox" className="loc__suggest">
            {suggestions.map((s, i) => (
              <li key={s.label + i} id={`loc-opt-${i}`} role="option" aria-selected={i === actif}
                  className={i === actif ? 'is-active' : ''}
                  onMouseDown={e => { e.preventDefault(); choisir(s) }}
                  onMouseEnter={() => setActif(i)}>
                <span aria-hidden="true">⌖</span> {s.label}
              </li>
            ))}
          </ul>
        )}
      </form>

      <div className="loc__result" aria-live="polite">
        {etat.k === 'ok' && (
          <p>
            <span className="loc__big">{formatMin(etat.min)}</span>
            <span className="loc__sub">en voiture · {etat.km.toFixed(1).replace('.', ',')} km<br />depuis {etat.adresse}</span>
          </p>
        )}
        {etat.k === 'err' && <p className="loc__err">{etat.msg}</p>}
        {etat.k === 'idle' && <p className="loc__hint">Votre trajet s’affiche ici, en temps réel.</p>}
        {etat.k === 'ok' && (
          <a className="lien" href={lienMaps} target="_blank" rel="noopener noreferrer">
            Itinéraire détaillé (piéton, transports) <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
    </div>
  )
}

/* Carte interactive (OpenStreetMap, fond clair) : zoom, dézoom, cadrage sur le trajet */
function cadrer(L: Leaflet, m: LMap, route: [number, number][] | null, animate = false) {
  if (route && route.length > 1) {
    m.fitBounds(L.polyline(route).getBounds(), { paddingTopLeft: [96, 150], paddingBottomRight: [140, 110], maxZoom: 16, animate })
  } else {
    // le point descend pour laisser la fiche du lieu au centre
    m.setView([DEST.lat, DEST.lon], 15, { animate: false })
    m.panBy([0, -Math.round(m.getSize().y * 0.2)], { animate: false })
  }
}

/* Petites photos rondes semées autour, comme des souvenirs épinglés */
const BULLES: { img: Photo; x: number; y: number }[] = [
  { img: 'tartare-p', x: 12, y: 44 }, { img: 'grill-l', x: 23, y: 74 }, { img: 'cesar-p', x: 31, y: 30 },
  { img: 'lounge-p', x: 71, y: 34 }, { img: 'burrata-s', x: 81, y: 68 }, { img: 'poulpe-p', x: 89, y: 30 },
]

function MapView({ route }: { route: [number, number][] | null }) {
  const statut = useStatut()
  const el = useRef<HTMLDivElement>(null)
  const map = useRef<LMap>()
  const layer = useRef<LayerGroup>()
  const lieu = useRef<HTMLDivElement>(null)
  const [L, setL] = useState<Leaflet | null>(null)

  // chargement de Leaflet quand la carte arrive à moins d'un écran et demi
  useEffect(() => {
    const cible = el.current
    if (!cible) return
    let vivant = true
    const io = new IntersectionObserver(entrees => {
      if (!entrees.some(e => e.isIntersecting)) return
      io.disconnect()
      chargerLeaflet().then(l => { if (vivant) setL(() => l) })
    }, { rootMargin: '150% 0px' })
    io.observe(cible)
    return () => { vivant = false; io.disconnect() }
  }, [])

  useEffect(() => {
    if (!L || !el.current || map.current) return
    const m = L.map(el.current, { zoomControl: false, scrollWheelZoom: false, attributionControl: false })
      .setView([DEST.lat, DEST.lon], 15)
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 16,
      attribution: 'Tuiles &copy; Esri, OpenStreetMap',
    }).addTo(m)
    // point + fiche dans un calque HTML au-dessus des fondus, recalé sur la carte à chaque mouvement
    const placer = () => {
      const calque = lieu.current
      if (!calque) return
      const pt = m.latLngToContainerPoint([DEST.lat, DEST.lon])
      calque.style.transform = `translate3d(${Math.round(pt.x)}px, ${Math.round(pt.y)}px, 0)`
      calque.classList.remove('is-zooming')
    }
    m.on('move zoomend resize viewreset', placer)
    m.on('zoomstart', () => lieu.current?.classList.add('is-zooming'))
    const raf = requestAnimationFrame(placer)
    layer.current = L.layerGroup().addTo(m)
    map.current = m
    cadrer(L, m, null)
    m.on('focus', () => m.scrollWheelZoom.enable())
    m.on('blur', () => m.scrollWheelZoom.disable())
    return () => { cancelAnimationFrame(raf); m.off(); m.remove(); map.current = undefined }
  }, [L])

  // tracé + cadrage automatique sur tout le trajet
  useEffect(() => {
    const m = map.current, g = layer.current
    if (!L || !m || !g) return
    g.clearLayers()
    if (!route || route.length < 2) { cadrer(L, m, null); return }
    const line = L.polyline(route, { color: '#B4492A', weight: 5, opacity: 0.92, lineCap: 'round', lineJoin: 'round' })
    const start = L.circleMarker(route[0], { radius: 7, color: '#34201A', weight: 3, fillColor: '#FFFFFF', fillOpacity: 1 })
    g.addLayer(line).addLayer(start)
    cadrer(L, m, route, true)
  }, [L, route])

  const zoom = (d: number) => map.current?.setZoom((map.current.getZoom() ?? 15) + d)
  const voirTout = () => {
    const m = map.current
    if (!L || !m) return
    cadrer(L, m, route, true)
  }

  return (
    <div className={`loc__map-wrap loc__map-wrap--scene${route ? ' has-route' : ''}`}>
      <div ref={el} className="loc__leaflet" role="region" aria-label="Carte du trajet" />
      <div className="locb__lieu" ref={lieu}>
        <span className="map-pin" aria-hidden="true"><span /></span>
        <article className="map-card__in" aria-label="Le Bistrot des Nuances">
          <div className="map-card__photo">
            <Img p="terrasse-l" alt="La terrasse sous les voiles, à l’ombre des platanes" sizes="272px" />
            <span className="map-card__tag">Ouvert 7j/7</span>
          </div>
          <p className="map-card__nom">Le Bistrot des Nuances</p>
          <p className="map-card__adr">{CONTACT.adresse}, Villeneuve-Loubet</p>
          <div className="map-card__infos"><span>★ {NOTE.valeur} · {NOTE.total} avis</span><span>20–30 €</span></div>
          <div className="map-card__pied">
            <span className={`status ${statut.ouvert ? 'status--open' : ''}`}>
              <span className="status__dot" aria-hidden="true" />{statut.ouvert ? 'Ouvert' : 'Fermé'}
            </span>
            <a href={CONTACT.maps} target="_blank" rel="noopener noreferrer">Itinéraire</a>
          </div>
        </article>
      </div>
      <div className="locb__bulles" aria-hidden="true">
        {BULLES.map((b, i) => (
          <span key={b.img} className="locb__bulle" style={{ left: `${b.x}%`, top: `${b.y}%`, animationDelay: `${i * -1.3}s` }}>
            <Img p={b.img} sizes="62px" />
          </span>
        ))}
      </div>
      <div className="loc__map-ctrl">
        <button type="button" onClick={() => zoom(1)} aria-label="Zoomer">+</button>
        <button type="button" onClick={() => zoom(-1)} aria-label="Dézoomer">−</button>
        <button type="button" onClick={voirTout} aria-label="Voir tout le trajet">
          {route ? 'Tout le trajet' : 'Le lieu'}
        </button>
      </div>
    </div>
  )
}

/* Titre centré, recherche flottante, carte panoramique fondue, chiffres clés */
export default function Localisation() {
  const [route, setRoute] = useState<[number, number][] | null>(null)

  return (
    <section className="locb" id="localisation" data-ground="sable" aria-labelledby="loc-titre">
      <header className="locb__head" data-reveal>
        <p className="eyebrow">Venir jusqu’à nous</p>
        <h2 id="loc-titre" className="titre titre--loc" data-split>Votre trajet, <em className="nowrap">en direct</em></h2>
        <p className="locb__lede">
          {CONTACT.adresse}, {CONTACT.ville}. Indiquez votre point de départ : le temps de trajet s’affiche et la carte le trace.
        </p>
      </header>

      <div className="locb__search">
        <Itineraire onRoute={setRoute} />
      </div>

      <div className="locb__stage">
        <MapView route={route} />
      </div>
      <p className="locb__credit">Leaflet · Tuiles © Esri, OpenStreetMap</p>

      <dl className="locb__stats" data-reveal>
        <div><dt>Note Google</dt><dd>{NOTE.valeur}<small>/5</small></dd></div>
        <div><dt>Avis clients</dt><dd>{NOTE.total}</dd></div>
        <div><dt>Par personne</dt><dd>20–30 €</dd></div>
        <div><dt>Parking</dt><dd>Gratuit</dd></div>
      </dl>
    </section>
  )
}

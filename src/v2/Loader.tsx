import { useEffect, useRef, useState } from 'react'
import './Loader.css'
import { src } from './photos'

interface LoaderProps { onDone: () => void; onExit?: () => void }

/* Image de la première diapositive : le rideau ne se lève qu'une fois prête */
const PREMIERE = () => src(window.matchMedia('(orientation: portrait)').matches ? 'terrasse-p' : 'terrasse-l', 1600)

function chargee(url: string) {
  return new Promise<void>(resolve => {
    const im = new Image()
    im.onload = im.onerror = () => resolve()
    im.src = url
    im.decode?.().then(() => resolve(), () => resolve())
  })
}

/* Le logo s'écrit, puis le rideau blanc se lève sur l'ouverture.
   Durée : au moins 1,7 s (le temps de l'écriture), au plus 3 s, sinon dès que
   les polices et la première photo sont prêtes. */
export default function Loader({ onDone, onExit }: LoaderProps) {
  const [sortie, setSortie] = useState(false)
  const onDoneRef = useRef(onDone)
  const onExitRef = useRef(onExit)
  useEffect(() => { onDoneRef.current = onDone }, [onDone])
  useEffect(() => { onExitRef.current = onExit }, [onExit])

  useEffect(() => {
    let fini = false
    const timers: number[] = []
    const lever = () => {
      if (fini) return
      fini = true
      setSortie(true)
      onExitRef.current?.()
      timers.push(window.setTimeout(() => onDoneRef.current(), 1000))
    }
    const minimum = new Promise<void>(r => { timers.push(window.setTimeout(r, 1700)) })
    const pret = Promise.all([document.fonts?.ready ?? Promise.resolve(), chargee(PREMIERE())])
    Promise.all([minimum, pret]).then(lever)
    timers.push(window.setTimeout(lever, 3000))
    return () => timers.forEach(t => window.clearTimeout(t))
  }, [])

  return (
    <div className={`Loader${sortie ? ' is-sortie' : ''}`} aria-hidden="true">
      <div className="Loader__inner">
        <div className="Loader__logo-wrap">
          <img src="/logo-bn.png" className="Loader__logo" alt="" width="3094" height="1486" />
          <span className="Loader__voile" />
          <span className="Loader__plume" />
        </div>
        <p className="Loader__tagline">Restaurant · Bar · Lounge</p>
      </div>
    </div>
  )
}

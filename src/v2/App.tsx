import { useCallback, useEffect, useState } from 'react'
import Loader from '../components/Loader'
import { marquerPret, useAnchorLinks, useGlobalMotion, useGround, useSmoothScroll } from './lib'
import Nav from './sections/Nav'
import Ouverture from './sections/Ouverture'
import Hero from './sections/Hero'
import Atouts from './sections/Atouts'
import Visit from './sections/Visit'
import About from './sections/About'
import Carte from './sections/Carte'
import Galerie from './sections/Galerie'
import Avis from './sections/Avis'
import Localisation from './sections/Localisation'
import Faq from './sections/Faq'
import Contact from './sections/Contact'
import Footer from './sections/Footer'
import './site.css'

/* Parcours : l'ouverture, le lieu, une journée au bistrot (du jour à la nuit),
   l'esprit du lieu, la carte, les images, la parole des clients, puis le pratique
   (accès, questions, réservation). Chaque section porte sa « nuance » de fond
   (data-ground) ; la page glisse de l'une à l'autre au défilement. */
export default function App() {
  const [loaded, setLoaded] = useState(false)

  useEffect(() => { document.body.classList.add('is-loading') }, [])
  const handleLoaderExit = useCallback(() => marquerPret(), [])
  const handleLoaderDone = useCallback(() => { marquerPret(); setLoaded(true) }, [])

  useSmoothScroll()
  useAnchorLinks()
  useGlobalMotion()
  useGround()

  return (
    <>
      {!loaded && <Loader onExit={handleLoaderExit} onDone={handleLoaderDone} />}
      <a className="skip-link" href="#contenu">Aller au contenu</a>
      <Nav />
      <main id="contenu">
        <Ouverture />
        <Hero />
        <Atouts />
        <Visit />
        <About />
        <Carte />
        <Galerie />
        <Avis />
        <Localisation />
        <Faq />
        <Contact />
      </main>
      <Footer />
    </>
  )
}

import { useCallback, useEffect, useState } from 'react'
import Loader from '../components/Loader'
import { marquerPret, useAnchorLinks, useGlobalMotion, useGround, useSmoothScroll } from './lib'
import Nav from './sections/Nav'
import Hero from './sections/Hero'
import Seconde from './sections/Seconde'
import About from './sections/About'
import Visit from './sections/Visit'
import Manifeste from './sections/Manifeste'
import Carte from './sections/Carte'
import Galerie from './sections/Galerie'
import Avis from './sections/Avis'
import Localisation from './sections/Localisation'
import Faq from './sections/Faq'
import Contact from './sections/Contact'
import Footer from './sections/Footer'
import './site.css'

/* Parcours : l'accueil du soir, l'esprit du lieu, la carte, les images,
   la parole des clients, puis tout le pratique (accès, questions, contact).
   Chaque section porte sa « nuance » de fond (data-ground) : crème, sable,
   olive ou espresso — la page glisse de l'une à l'autre au défilement. */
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
      <Nav />
      <main id="contenu">
        <Hero />
        <Seconde />
        <About />
        <Visit />
        <Manifeste />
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

import './About.css'
import { Img } from '../photos'

/* À propos : le texte à gauche ; à droite trois photos posées en cascade.
   Au défilement, chaque image glisse dans son cadre (data-parallax) et les deux petites
   avancent plus vite que la grande (data-profondeur) : un effet de profondeur. */
export default function About() {
  return (
    <section className="About" id="a-propos" data-ground="sable" aria-labelledby="about-titre">
      <div className="About__content">
        <div className="About__texte" data-reveal>
          <p className="eyebrow">À propos</p>
          <h2 id="about-titre" className="titre" data-split>L’art du <br /><em>bien-recevoir</em></h2>
          <p className="About__desc">
            Une guinguette contemporaine au cœur de Villeneuve-Loubet, à deux pas du Loup.
            Cuisine maison, cocktails signatures et terrasse ombragée, du café du matin au dernier verre.
          </p>
          <a href="#carte" className="btn">Voir la carte</a>
        </div>

        <div className="About__collage">
          <figure className="About__photo About__photo--1">
            <div className="About__tirage" data-reveal="media">
              <Img p="lounge-l" alt="Le lounge du Bistrot des Nuances, canapés à l’ombre des voiles"
                   sizes="(min-width: 900px) 340px, 92vw" data-parallax="6" />
            </div>
          </figure>
          <figure className="About__photo About__photo--2" aria-hidden="true" data-profondeur="1">
            <div className="About__tirage" data-reveal="media">
              <Img p="jour-p" sizes="(min-width: 900px) 220px, 50vw" data-parallax="5" />
            </div>
          </figure>
          <figure className="About__photo About__photo--3" aria-hidden="true" data-profondeur="0.55">
            <div className="About__tirage" data-reveal="media">
              <Img p="devanture-l" sizes="(min-width: 900px) 290px, 88vw" />
            </div>
          </figure>
        </div>
      </div>
    </section>
  )
}

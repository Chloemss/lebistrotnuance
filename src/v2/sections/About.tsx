import './About.css'

/* À propos : le texte à gauche, une seule photo encadrée d'un filet à droite */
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

        <figure className="About__photo">
          <div className="About__tirage" data-reveal="media">
            <img src="/img/terrasse-voiles.webp" alt="La terrasse du Bistrot des Nuances sous les voiles blanches"
                 loading="lazy" decoding="async" width="1200" height="1500" />
          </div>
        </figure>
      </div>
    </section>
  )
}

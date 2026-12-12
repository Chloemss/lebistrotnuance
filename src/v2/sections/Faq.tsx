import { FAQ } from '../data'

export default function Faq() {
  return (
    <section className="faq" id="faq" data-ground="sable" aria-labelledby="faq-titre">
      <div className="faq__grid">
        <header data-reveal>
          <p className="eyebrow">FAQ</p>
          <h2 id="faq-titre" className="titre" data-split>Des <em>questions ?</em></h2>
          <p className="lede">Tout ce que vous voulez savoir avant de pousser la porte.</p>
          <a className="lien" href="#contact">Nous contacter <span aria-hidden="true">→</span></a>
        </header>
        <div className="faq__list" data-reveal>
          {FAQ.map(f => (
            <details className="faq__item" key={f.q}>
              <summary>{f.q}<span className="faq__plus" aria-hidden="true" /></summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

import { FAQ } from '../data'

export default function Faq() {
  return (
    <section className="faq" data-ground="sable" aria-labelledby="faq-titre">
      <div className="faq__grid">
        <header data-reveal>
          <p className="eyebrow">Bon à savoir</p>
          <h2 id="faq-titre" className="titre">Questions<br /><em>fréquentes</em></h2>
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

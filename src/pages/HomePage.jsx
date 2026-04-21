import { Link } from 'react-router-dom'

const personas = [
  {
    title: 'Analyste risque',
    text: "Identifier rapidement les signaux de défaut pour orienter les règles d'alerte et la segmentation.",
  },
  {
    title: 'Responsable métier',
    text: 'Suivre les tendances du portefeuille et comprendre les facteurs qui augmentent le risque global.',
  },
  {
    title: 'Jury académique',
    text: "Évaluer la cohérence entre problématique, axes d'analyse, qualité de visualisation et lecture métier.",
  },
]

export default function HomePage() {
  return (
    <div className="home-layout">
      <section className="hero-panel">
        <p className="kicker">Narration analytique</p>
        <h2>Faire parler les données de défaut de paiement</h2>
        <p>
          Cette application raconte une histoire du risque de crédit autour du dataset UCI <em>Default of Credit Card
          Clients</em> (30 000 observations). Le parcours analytique couvre la structure du portefeuille, les profils
          clients, la dynamique des retards de paiement et la capacité de remboursement.
        </p>
        <div className="hero-actions">
          <Link to="/dashboard" className="cta-main">
            Ouvrir le dashboard
          </Link>
        </div>
      </section>

      <section className="content-grid">
        <article className="paper-card">
          <h3>Objectif du rendu</h3>
          <p>
            Produire une interface web qui regroupe des dashboards et graphiques interactifs, avec contextualisation
            explicite, interprétation métier et axes d'analyse progressifs.
          </p>
          <ul>
            <li>Partie data analyse uniquement (pas de machine learning dans cette version).</li>
            <li>Graphiques intégrés dans l'application finale.</li>
            <li>Lecture orientée décision et démonstration jury.</li>
          </ul>
        </article>

        <article className="paper-card angled">
          <h3>Axes d'analyse</h3>
          <ol>
            <li>Vue d'ensemble du portefeuille et taux de défaut.</li>
            <li>Profils socio-démographiques et limite de crédit.</li>
            <li>Historique PAY_0 à PAY_6 et stabilité du comportement.</li>
            <li>Facturé vs payé: tension financière et capacité de remboursement.</li>
            <li>Synthèse des variables les plus pertinentes pour la suite du projet.</li>
          </ol>
        </article>

        <article className="paper-card">
          <h3>Dataset</h3>
          <p>
            Variables clés: `LIMIT_BAL`, `AGE`, `SEX`, `EDUCATION`, `MARRIAGE`, historiques `PAY_*`, montants
            `BILL_AMT*` et `PAY_AMT*`, cible binaire `default.payment.next.month`.
          </p>
        </article>
      </section>

      <section className="persona-row">
        {personas.map((persona) => (
          <article key={persona.title} className="persona-card">
            <h4>{persona.title}</h4>
            <p>{persona.text}</p>
          </article>
        ))}
      </section>
    </div>
  )
}

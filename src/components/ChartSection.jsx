export default function ChartSection({ id, title, question, children, insight }) {
  return (
    <section id={id} className="chart-section">
      <div className="section-header">
        <h3>{title}</h3>
        <p className="question">Question: {question}</p>
      </div>
      <div className="chart-box">{children}</div>
      <div className="insight-box">
        <h4>Ce que ce graphique nous apprend</h4>
        <p>{insight}</p>
      </div>
    </section>
  )
}

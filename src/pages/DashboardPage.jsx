import { useEffect, useMemo, useState } from 'react'

const FALLBACK_MANIFEST = {
  title: 'Dashboard non chargé',
  kpis: {},
  sections: [],
}

export default function DashboardPage() {
  const [manifest, setManifest] = useState(FALLBACK_MANIFEST)
  const [status, setStatus] = useState('loading')
  const [PlotComponent, setPlotComponent] = useState(null)

  useEffect(() => {
    let active = true
    async function loadPlotly() {
      const [factoryMod, plotlyMod] = await Promise.all([
        import('react-plotly.js/factory.js'),
        import('plotly.js-dist-min'),
      ])
      const factory = factoryMod.default?.default || factoryMod.default || factoryMod
      const plotly = plotlyMod.default || plotlyMod
      const component = factory(plotly)
      if (active) setPlotComponent(() => component)
    }
    loadPlotly().catch(() => {
      if (active) setPlotComponent(null)
    })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    async function loadManifest() {
      try {
        const response = await fetch('/boards/manifest.json')
        if (!response.ok) throw new Error('manifest introuvable')
        const data = await response.json()
        setManifest(data)
        setStatus('ready')
      } catch {
        setStatus('error')
      }
    }
    loadManifest()
  }, [])

  const links = useMemo(
    () => manifest.sections.map((section) => ({ id: section.id, label: section.title })),
    [manifest.sections],
  )

  if (status === 'loading') {
    return <p className="muted">Chargement des boards Jupyter...</p>
  }

  if (status === 'error') {
    return (
      <section className="chart-section">
        <h3>Boards Jupyter introuvables</h3>
        <p className="muted">
          Vérifie la présence de <code>public/boards/manifest.json</code> et des PNG exportés.
        </p>
      </section>
    )
  }

  if (!PlotComponent) {
    return <p className="muted">Chargement du moteur de graphiques interactifs...</p>
  }

  return (
    <div className="dashboard-layout dashboard-layout-clean">
      <div className="dashboard-main">
        <section className="dashboard-intro">
          <div>
            <p className="kicker">Boards Jupyter intégrés</p>
            <h2>{manifest.title}</h2>
            <p>
              Visualisations exportées depuis l’analyse notebook puis restituées dans l’interface web finale.
            </p>
          </div>
          <div className="file-loader">
            <p>Source ML:</p>
            <p className="muted">{manifest.source}</p>
            <p className="muted">Généré le: {new Date(manifest.generated_at).toLocaleString('fr-FR')}</p>
          </div>
        </section>

        <section className="kpi-grid" id="overview">
          {Object.entries(manifest.kpis).map(([label, value]) => (
            <article key={label} className="kpi-card">
              <p>{label}</p>
              <h3>{value}</h3>
            </article>
          ))}
        </section>

        {manifest.sections.map((section) => (
          <section key={section.id} id={section.id} className="chart-section">
            <div className="section-header">
              <h3>{section.title}</h3>
              <p className="question">Question: {section.question}</p>
            </div>
            <div className="chart-grid">
              {(section.charts || []).map((chart, index) => (
                <div key={`${section.id}-${index}`} className="chart-box">
                  <PlotComponent
                    data={chart.data}
                    layout={{ ...chart.layout, autosize: true }}
                    config={{
                      responsive: true,
                      displaylogo: false,
                      modeBarButtonsToRemove: ['select2d', 'lasso2d'],
                    }}
                    style={{ width: '100%', height: '100%' }}
                    useResizeHandler
                  />
                </div>
              ))}
            </div>
            <div className="insight-box">
              <h4>Ce que ce graphique nous apprend</h4>
              <p>{section.insight}</p>
            </div>
          </section>
        ))}
      </div>

      <aside className="story-nav">
        <h3>Parcours</h3>
        {links.map((link) => (
          <a key={link.id} href={`#${link.id}`}>
            {link.label}
          </a>
        ))}
      </aside>
    </div>
  )
}

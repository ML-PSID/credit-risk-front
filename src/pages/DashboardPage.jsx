import { useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import ChartSection from '../components/ChartSection'
import CorrelationGrid from '../components/CorrelationGrid'
import FileLoader from '../components/FileLoader'
import FilterPanel from '../components/FilterPanel'
import PayHeatmap from '../components/PayHeatmap'
import { RichTooltip } from '../components/RichTooltip'
import { creditRiskDataset } from '../data/creditRiskData'
import { buildDashboardData, FILTER_DEFAULT, filterDataset } from '../utils/analytics'

const storyLinks = [
  { id: 'overview', label: 'Axe 1 - Vue portefeuille' },
  { id: 'profiles', label: 'Axe 2 - Profils clients' },
  { id: 'payment-history', label: 'Axe 3 - Historique PAY_*' },
  { id: 'financials', label: 'Axe 4 - Facturé vs payé' },
  { id: 'synthesis', label: 'Axe 5 - Corrélation synthèse' },
]

function formatInt(value) {
  return Number(value).toLocaleString('fr-FR')
}

export default function DashboardPage() {
  const [filters, setFilters] = useState(FILTER_DEFAULT)
  const [sourceRows, setSourceRows] = useState(creditRiskDataset)

  const filteredRows = useMemo(() => filterDataset(sourceRows, filters), [sourceRows, filters])
  const dashboard = useMemo(() => buildDashboardData(filteredRows), [filteredRows])

  const defaultComparison = [
    { dimension: 'Sexe', ...Object.fromEntries(dashboard.bySex.map((x) => [x.label, x.rate])) },
    { dimension: 'Éducation', ...Object.fromEntries(dashboard.byEducation.map((x) => [x.label, x.rate])) },
    { dimension: 'Mariage', ...Object.fromEntries(dashboard.byMarriage.map((x) => [x.label, x.rate])) },
  ]

  return (
    <div className="dashboard-layout">
      <FilterPanel filters={filters} resultCount={dashboard.total} onUpdate={(patch) => setFilters((p) => ({ ...p, ...patch }))} />

      <div className="dashboard-main">
        <section className="dashboard-intro">
          <div>
            <p className="kicker">Dashboard analytique</p>
            <h2>Raconter le risque, section par section</h2>
            <p>
              Progression narrative: vue globale, segmentation profils, comportement de retard, équilibre facturé/payé,
              puis synthèse corrélationnelle.
            </p>
          </div>
          <FileLoader onDataLoaded={setSourceRows} />
        </section>

        <section className="kpi-grid" id="overview">
          {dashboard.kpis.map((kpi) => (
            <article key={kpi.key} className="kpi-card">
              <p>{kpi.label}</p>
              <h3>{kpi.value}</h3>
            </article>
          ))}
        </section>

        <ChartSection
          id="overview-dist"
          title="Répartition défaut / hors défaut"
          question="Quel est le poids du défaut dans le portefeuille observé ?"
          insight="Le taux de défaut n'est pas marginal: il justifie un suivi dédié des segments à risque et des retards récents."
        >
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={dashboard.defaultDistribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="label" stroke="var(--text-soft)" />
              <YAxis stroke="var(--text-soft)" />
              <Tooltip content={<RichTooltip format={formatInt} />} />
              <Bar dataKey="value" fill="var(--accent-warm)" name="Nombre de clients" radius={[2, 20, 2, 12]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>

        <ChartSection
          id="profiles"
          title="Histogramme âge (par défaut)"
          question="Les classes d'âge exposent-elles des différences visibles de défaut ?"
          insight="Le défaut se concentre sur des tranches d'âge précises, ce qui soutient une segmentation de politique de suivi par cohorte."
        >
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={dashboard.ageHistogram}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="bin" stroke="var(--text-soft)" interval={2} />
              <YAxis stroke="var(--text-soft)" />
              <Tooltip content={<RichTooltip format={formatInt} />} />
              <Legend />
              <Bar dataKey="default" fill="var(--accent-warm)" name="Défaut" radius={[8, 8, 0, 0]} />
              <Bar dataKey="nonDefault" fill="var(--accent-cool)" name="Hors défaut" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>

        <ChartSection
          id="profiles-limit"
          title="Histogramme LIMIT_BAL (par défaut)"
          question="Le niveau de limite de crédit est-il lié à un profil de défaut ?"
          insight="Les limites faibles et intermédiaires montrent une concentration du défaut, utile pour orienter les seuils de vigilance."
        >
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={dashboard.limitHistogram}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="bin" stroke="var(--text-soft)" interval={0} angle={-24} textAnchor="end" height={66} />
              <YAxis stroke="var(--text-soft)" />
              <Tooltip content={<RichTooltip format={formatInt} />} />
              <Legend />
              <Bar dataKey="default" fill="var(--accent-warm)" name="Défaut" />
              <Bar dataKey="nonDefault" fill="var(--line-secondary)" name="Hors défaut" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>

        <ChartSection
          id="profiles-segments"
          title="Taux de défaut par segments socio-démographiques"
          question="Quelles catégories de profil client affichent la plus forte exposition ?"
          insight="Les écarts entre groupes renforcent l'idée qu'un suivi homogène est insuffisant; la lecture par segment est indispensable."
        >
          <ResponsiveContainer width="100%" height={340}>
            <BarChart data={defaultComparison}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="dimension" stroke="var(--text-soft)" />
              <YAxis stroke="var(--text-soft)" unit="%" />
              <Tooltip content={<RichTooltip format={(v) => `${v}%`} />} />
              <Legend />
              {[
                ...dashboard.bySex.map((x) => x.label),
                ...dashboard.byEducation.map((x) => x.label),
                ...dashboard.byMarriage.map((x) => x.label),
              ].map((name, idx) => (
                <Bar
                  key={name}
                  dataKey={name}
                  fill={idx % 2 === 0 ? 'var(--accent-cool)' : 'var(--accent-warm)'}
                  radius={[6, 6, 0, 0]}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>

        <ChartSection
          id="payment-history"
          title="Heatmap des statuts PAY_*"
          question="Le comportement de retard diffère-t-il nettement entre défaut et hors défaut ?"
          insight="La densité des retards (1 à 9 mois) est structurellement plus forte côté défaut, signal majeur pour les règles d'alerte."
        >
          <PayHeatmap data={dashboard.payHeatmap} />
        </ChartSection>

        <ChartSection
          id="financials"
          title="Facturé vs payé (moyenne mensuelle)"
          question="Les clients en défaut remboursent-ils durablement sous le niveau facturé ?"
          insight="Un écart persistant entre facturation et paiement chez les défaillants révèle une tension de remboursement cumulative."
        >
          <ResponsiveContainer width="100%" height={340}>
            <ComposedChart data={dashboard.monthlyFinance}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="month" stroke="var(--text-soft)" />
              <YAxis stroke="var(--text-soft)" />
              <Tooltip content={<RichTooltip format={formatInt} />} />
              <Legend />
              <Line type="monotone" dataKey="billDefault" stroke="var(--accent-warm)" strokeWidth={3} name="Facturé défaut" />
              <Line type="monotone" dataKey="paidDefault" stroke="var(--line-secondary)" strokeWidth={3} name="Payé défaut" />
              <Line type="monotone" dataKey="billNonDefault" stroke="#bfe8dc" strokeWidth={2} name="Facturé hors défaut" />
              <Line type="monotone" dataKey="paidNonDefault" stroke="#f9d6af" strokeWidth={2} name="Payé hors défaut" />
            </ComposedChart>
          </ResponsiveContainer>
        </ChartSection>

        <ChartSection
          id="financials-scatter"
          title="Nuage de points BILL_AMT1 vs PAY_AMT1"
          question="Observe-t-on des zones de sous-remboursement typiques des clients en défaut ?"
          insight="Le cluster défaut s'étale sous la diagonale de paiement attendu, ce qui matérialise le déficit de remboursement mensuel."
        >
          <ResponsiveContainer width="100%" height={340}>
            <ScatterChart margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis type="number" dataKey="bill" name="Facturé" stroke="var(--text-soft)" />
              <YAxis type="number" dataKey="paid" name="Payé" stroke="var(--text-soft)" />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<RichTooltip format={formatInt} />} />
              <Legend />
              <Scatter
                name="Défaut"
                data={dashboard.scatter.filter((p) => p.defaultGroup === 'Défaut')}
                fill="var(--accent-warm)"
              />
              <Scatter
                name="Hors défaut"
                data={dashboard.scatter.filter((p) => p.defaultGroup === 'Hors défaut')}
                fill="var(--accent-cool)"
              />
            </ScatterChart>
          </ResponsiveContainer>
        </ChartSection>

        <ChartSection
          id="synthesis"
          title="Matrice de corrélation ciblée"
          question="Quels facteurs sont les plus alignés avec la variable de défaut ?"
          insight="Les variables de retard (PAY_0/PAY_2) ressortent comme les plus liées au défaut; elles structurent la lecture des risques prioritaires."
        >
          <CorrelationGrid matrix={dashboard.correlation} />
        </ChartSection>
      </div>

      <aside className="story-nav">
        <h3>Parcours</h3>
        {storyLinks.map((link) => (
          <a key={link.id} href={`#${link.id}`}>
            {link.label}
          </a>
        ))}
      </aside>
    </div>
  )
}

import { LABELS } from '../data/creditRiskData'

function ToggleGroup({ title, values, selected, onChange, labelMap }) {
  return (
    <div className="filter-group">
      <p>{title}</p>
      <div className="checkbox-grid">
        {values.map((value) => (
          <label key={value} className="checkbox-item">
            <input
              type="checkbox"
              checked={selected.includes(value)}
              onChange={(event) => onChange(value, event.target.checked)}
            />
            <span>{labelMap[value]}</span>
          </label>
        ))}
      </div>
    </div>
  )
}

export default function FilterPanel({ filters, onUpdate, resultCount }) {
  return (
    <aside className="filter-panel">
      <h2>Filtres globaux</h2>
      <p className="muted">{resultCount.toLocaleString('fr-FR')} clients affichés</p>

      <div className="filter-group">
        <p>Tranche d'âge</p>
        <div className="range-row">
          <label>
            Min
            <input
              type="number"
              min={21}
              max={74}
              value={filters.ageMin}
              onChange={(event) => onUpdate({ ageMin: Number(event.target.value) })}
            />
          </label>
          <label>
            Max
            <input
              type="number"
              min={21}
              max={74}
              value={filters.ageMax}
              onChange={(event) => onUpdate({ ageMax: Number(event.target.value) })}
            />
          </label>
        </div>
      </div>

      <ToggleGroup
        title="Sexe"
        values={[1, 2]}
        selected={filters.sex}
        labelMap={LABELS.sex}
        onChange={(value, checked) => {
          const next = checked ? [...filters.sex, value] : filters.sex.filter((v) => v !== value)
          onUpdate({ sex: next.length ? next : filters.sex })
        }}
      />

      <ToggleGroup
        title="Éducation"
        values={[1, 2, 3, 4]}
        selected={filters.education}
        labelMap={LABELS.education}
        onChange={(value, checked) => {
          const next = checked ? [...filters.education, value] : filters.education.filter((v) => v !== value)
          onUpdate({ education: next.length ? next : filters.education })
        }}
      />

      <ToggleGroup
        title="Statut marital"
        values={[1, 2, 3]}
        selected={filters.marriage}
        labelMap={LABELS.marriage}
        onChange={(value, checked) => {
          const next = checked ? [...filters.marriage, value] : filters.marriage.filter((v) => v !== value)
          onUpdate({ marriage: next.length ? next : filters.marriage })
        }}
      />

      <div className="filter-group">
        <p>Mode défaut</p>
        <div className="segmented">
          <button
            type="button"
            className={filters.defaultState === 'all' ? 'active' : ''}
            onClick={() => onUpdate({ defaultState: 'all' })}
          >
            Tous
          </button>
          <button
            type="button"
            className={filters.defaultState === 'default' ? 'active' : ''}
            onClick={() => onUpdate({ defaultState: 'default' })}
          >
            Défaut
          </button>
          <button
            type="button"
            className={filters.defaultState === 'non-default' ? 'active' : ''}
            onClick={() => onUpdate({ defaultState: 'non-default' })}
          >
            Hors défaut
          </button>
        </div>
      </div>
    </aside>
  )
}

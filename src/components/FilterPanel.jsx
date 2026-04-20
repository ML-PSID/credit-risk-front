import { LABELS } from '../data/creditRiskData'
import { FILTER_DEFAULT } from '../utils/analytics'

const FILTER_OPTIONS = {
  sex: [1, 2],
  education: [1, 2, 3, 4],
  marriage: [1, 2, 3],
}

function arraysEqual(left, right) {
  if (left.length !== right.length) return false
  return left.every((value, index) => value === right[index])
}

function ToggleGroup({ title, filterKey, values, selected, onChange, onUpdate, labelMap }) {
  return (
    <div className="filter-group">
      <div className="filter-heading">
        <p>{title}</p>
        <div className="filter-actions-inline">
          <button type="button" onClick={() => onUpdate({ [filterKey]: [...values] })}>
            Tout
          </button>
          <button type="button" onClick={() => onUpdate({ [filterKey]: [...FILTER_DEFAULT[filterKey]] })}>
            Réinitialiser
          </button>
        </div>
      </div>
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
  const isDefaultState =
    filters.ageMin === FILTER_DEFAULT.ageMin &&
    filters.ageMax === FILTER_DEFAULT.ageMax &&
    filters.defaultState === FILTER_DEFAULT.defaultState &&
    arraysEqual(filters.sex, FILTER_DEFAULT.sex) &&
    arraysEqual(filters.education, FILTER_DEFAULT.education) &&
    arraysEqual(filters.marriage, FILTER_DEFAULT.marriage)

  return (
    <aside className="filter-panel">
      <h2>Filtres globaux</h2>
      <p className="muted">{resultCount.toLocaleString('fr-FR')} clients affichés</p>

      <div className="filter-toolbar">
        <button type="button" onClick={() => onUpdate({ ...FILTER_DEFAULT })} disabled={isDefaultState}>
          Réinitialiser
        </button>
        <button
          type="button"
          onClick={() =>
            onUpdate({
              ageMin: FILTER_DEFAULT.ageMin,
              ageMax: FILTER_DEFAULT.ageMax,
              sex: [...FILTER_OPTIONS.sex],
              education: [...FILTER_OPTIONS.education],
              marriage: [...FILTER_OPTIONS.marriage],
              defaultState: 'all',
            })
          }
        >
          Tout sélectionner
        </button>
      </div>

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
        filterKey="sex"
        values={FILTER_OPTIONS.sex}
        selected={filters.sex}
        labelMap={LABELS.sex}
        onUpdate={onUpdate}
        onChange={(value, checked) => {
          const next = checked ? [...filters.sex, value] : filters.sex.filter((v) => v !== value)
          onUpdate({ sex: next.length ? next : filters.sex })
        }}
      />

      <ToggleGroup
        title="Éducation"
        filterKey="education"
        values={FILTER_OPTIONS.education}
        selected={filters.education}
        labelMap={LABELS.education}
        onUpdate={onUpdate}
        onChange={(value, checked) => {
          const next = checked ? [...filters.education, value] : filters.education.filter((v) => v !== value)
          onUpdate({ education: next.length ? next : filters.education })
        }}
      />

      <ToggleGroup
        title="Statut marital"
        filterKey="marriage"
        values={FILTER_OPTIONS.marriage}
        selected={filters.marriage}
        labelMap={LABELS.marriage}
        onUpdate={onUpdate}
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

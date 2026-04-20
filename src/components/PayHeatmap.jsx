function intensity(value, max) {
  const ratio = max > 0 ? value / max : 0
  const alpha = 0.18 + ratio * 0.82
  return `rgba(230, 93, 27, ${alpha})`
}

export default function PayHeatmap({ data }) {
  const statuses = [-1, 1, 2, 3, 4, 5, 6, 7, 8, 9]
  const months = ['Sep', 'Aoû', 'Juil', 'Juin', 'Mai', 'Avr']

  return (
    <div className="heatmap-wrap">
      <div className="heatmap-grid">
        <div className="heatmap-corner" />
        {statuses.map((status) => (
          <div key={status} className="heatmap-head">
            {status}
          </div>
        ))}

        {months.map((month) =>
          ['default', 'nonDefault'].map((group) => (
            <div key={`${month}-${group}`} className="heatmap-row-group">
              <div key={`${month}-${group}-label`} className="heatmap-side">
                {month} - {group === 'default' ? 'Défaut' : 'Hors défaut'}
              </div>
              {statuses.map((status) => {
                const cell = data.cells.find((c) => c.month === month && c.group === group && c.status === status)
                const value = cell ? cell.value : 0
                return (
                  <div
                    key={`${month}-${group}-${status}`}
                    className="heatmap-cell"
                    title={`${month} / ${group} / status ${status}: ${value}`}
                    style={{ backgroundColor: intensity(value, data.maxValue) }}
                  >
                    {value > 0 ? value : '-'}
                  </div>
                )
              })}
            </div>
          )),
        )}
      </div>
      <p className="legend-note">-1 = paiement à temps, 1-9 = mois de retard.</p>
    </div>
  )
}

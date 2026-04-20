function colorFromCorrelation(value) {
  const abs = Math.abs(value)
  if (value >= 0) return `rgba(225, 133, 36, ${0.15 + abs * 0.8})`
  return `rgba(30, 130, 124, ${0.15 + abs * 0.8})`
}

export default function CorrelationGrid({ matrix }) {
  return (
    <div className="corr-grid-wrap">
      <div
        className="corr-grid"
        style={{ gridTemplateColumns: `180px repeat(${matrix.vars.length}, minmax(62px, 1fr))` }}
      >
        <div className="corr-cell corr-header" />
        {matrix.vars.map((varName) => (
          <div key={`head-${varName}`} className="corr-cell corr-header">
            {varName}
          </div>
        ))}

        {matrix.vars.map((rowName) => (
          <div key={`block-${rowName}`} className="corr-row">
            <div key={`row-${rowName}`} className="corr-cell corr-header">
              {rowName}
            </div>
            {matrix.vars.map((colName) => {
              const cell = matrix.cells.find((c) => c.row === rowName && c.col === colName)
              const value = cell ? cell.value : 0
              return (
                <div
                  key={`${rowName}-${colName}`}
                  className="corr-cell"
                  style={{ background: colorFromCorrelation(value) }}
                >
                  {value.toFixed(2)}
                </div>
              )
            })}
          </div>
        ))}
      </div>
      <p className="legend-note">Orange: corrélation positive. Turquoise: corrélation négative.</p>
    </div>
  )
}

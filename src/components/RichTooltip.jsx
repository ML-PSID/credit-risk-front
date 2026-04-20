export function RichTooltip({ active, payload, label, format = (v) => v }) {
  if (!active || !payload || !payload.length) return null

  return (
    <div className="tooltip-card">
      <p className="tooltip-title">{label}</p>
      {payload.map((item) => (
        <p key={item.dataKey} style={{ color: item.color || 'var(--text-main)' }}>
          {item.name}: <strong>{format(item.value)}</strong>
        </p>
      ))}
      <p className="tooltip-context">Contexte: comparaison segmentée selon le filtre actif.</p>
    </div>
  )
}

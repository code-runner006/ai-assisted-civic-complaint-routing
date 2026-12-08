/**
 * Accessible Horizontal Bar Chart — always prints exact numeric values and counts
 * alongside bars so information never relies on color alone.
 */
export function HorizontalBarList({ title, subtitle, items = [], unit = '' }) {
  const maxVal = Math.max(1, ...items.map((i) => i.value));

  return (
    <div className="card card-padded">
      <div className="mb-3">
        <h4 style={{ fontSize: 14.5, fontWeight: 700 }}>{title}</h4>
        {subtitle && <p className="text-xs text-muted mt-1">{subtitle}</p>}
      </div>
      <div className="flex-col gap-3">
        {items.map((item) => {
          const pct = Math.round((item.value / maxVal) * 100);
          return (
            <div key={item.label}>
              <div className="flex justify-between items-center text-sm mb-1">
                <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {item.label}
                </span>
                <span className="mono font-bold" style={{ color: 'var(--text-secondary)' }}>
                  {item.value}
                  {unit}
                  {item.extra ? ` (${item.extra})` : ''}
                </span>
              </div>
              <div
                style={{
                  height: 10,
                  borderRadius: 999,
                  background: 'var(--bg-muted)',
                  overflow: 'hidden',
                  border: '1px solid var(--border-light)',
                }}
              >
                <div
                  style={{
                    width: `${pct}%`,
                    height: '100%',
                    background: item.color || 'var(--primary)',
                    borderRadius: 999,
                    transition: 'width 0.3s ease',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Simple Accessible Trend Chart with explicit value labels on every data point.
 */
export function TrendBarChart({ title, subtitle, data = [], color = '#1d4ed8', unit = '' }) {
  const maxVal = Math.max(1, ...data.map((d) => d.value));

  return (
    <div className="card card-padded">
      <div className="mb-3">
        <h4 style={{ fontSize: 14.5, fontWeight: 700 }}>{title}</h4>
        {subtitle && <p className="text-xs text-muted mt-1">{subtitle}</p>}
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${data.length || 1}, minmax(0, 1fr))`,
          gap: 10,
          alignItems: 'end',
          height: 165,
          paddingTop: 22,
          borderBottom: '1px solid var(--border-light)',
        }}
      >
        {data.map((d) => {
          const hPct = Math.max(8, Math.round((d.value / maxVal) * 100));
          return (
            <div
              key={d.label}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'flex-end',
                height: '100%',
                gap: 5,
              }}
            >
              <span className="mono text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                {d.value}
                {unit}
              </span>
              <div
                style={{
                  width: '62%',
                  maxWidth: 44,
                  height: `${hPct}%`,
                  background: color,
                  borderRadius: '6px 6px 0 0',
                  minHeight: 8,
                }}
              />
            </div>
          );
        })}
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${data.length || 1}, minmax(0, 1fr))`,
          gap: 10,
          marginTop: 8,
          textAlign: 'center',
        }}
      >
        {data.map((d) => (
          <span key={d.label} className="text-xs text-muted font-semibold">
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
}

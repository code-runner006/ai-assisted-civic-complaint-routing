import { IconMapPin } from './Icons';

const DISTRICTS = [
  { name: 'North Canal Walkway', x: 35, y: 18 },
  { name: 'Station Road / Central Library', x: 54, y: 24 },
  { name: '18 Oakwood Ave (Primary School)', x: 28, y: 34 },
  { name: '42 Crescent Road', x: 64, y: 42 },
  { name: 'Greenview Market Junction', x: 46, y: 56 },
  { name: 'Old Bus Stand, East Sector', x: 78, y: 72 },
];

export function CivicMap({
  coords = { x: 50, y: 50 },
  locationText = '',
  interactive = false,
  onSelectLocation,
  height = 220,
}) {
  const handleMapClick = (e) => {
    if (!interactive || !onSelectLocation) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    const clampedX = Math.max(6, Math.min(94, x));
    const clampedY = Math.max(8, Math.min(92, y));

    // Find nearest civic landmark for helpful address suggestion
    let nearest = DISTRICTS[0];
    let bestDist = Infinity;
    DISTRICTS.forEach((d) => {
      const dist = Math.hypot(d.x - clampedX, d.y - clampedY);
      if (dist < bestDist) {
        bestDist = dist;
        nearest = d;
      }
    });

    const suggestedAddress =
      bestDist < 12
        ? `${nearest.name} (Map Pin ${clampedX}%, ${clampedY}%)`
        : `Near ${nearest.name} — Grid (${clampedX}, ${clampedY})`;

    onSelectLocation({ x: clampedX, y: clampedY }, suggestedAddress);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div
        onClick={handleMapClick}
        role={interactive ? 'button' : 'img'}
        tabIndex={interactive ? 0 : undefined}
        aria-label={interactive ? 'Interactive civic district map. Click to place complaint pin.' : `Map showing ${locationText}`}
        style={{
          position: 'relative',
          height,
          borderRadius: 10,
          overflow: 'hidden',
          border: '1px solid var(--border-medium)',
          background: '#e8eff5',
          cursor: interactive ? 'crosshair' : 'default',
          userSelect: 'none',
        }}
      >
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 400 220"
          preserveAspectRatio="none"
          style={{ display: 'block' }}
        >
          {/* City blocks */}
          <rect width="400" height="220" fill="#f6f1e7" />
          <rect x="24" y="20" width="90" height="58" rx="6" fill="#e5decb" />
          <rect x="136" y="20" width="110" height="58" rx="6" fill="#d7e2d3" />
          <rect x="268" y="20" width="108" height="58" rx="6" fill="#e5decb" />
          <rect x="24" y="98" width="90" height="96" rx="6" fill="#e5decb" />
          <rect x="136" y="98" width="110" height="96" rx="6" fill="#e9e3d3" />
          <rect x="268" y="98" width="108" height="96" rx="6" fill="#e5decb" />

          {/* Canal waterway */}
          <path d="M 0 36 Q 160 22 400 44" stroke="#7dd3fc" strokeWidth="10" fill="none" opacity="0.7" />

          {/* Arterial roads */}
          <line x1="0" y1="88" x2="400" y2="88" stroke="#ffffff" strokeWidth="12" />
          <line x1="0" y1="88" x2="400" y2="88" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="6 4" />
          <line x1="125" y1="0" x2="125" y2="220" stroke="#ffffff" strokeWidth="12" />
          <line x1="257" y1="0" x2="257" y2="220" stroke="#ffffff" strokeWidth="12" />
          <line x1="0" y1="154" x2="400" y2="154" stroke="#ffffff" strokeWidth="9" />

          {/* Junction circle */}
          <circle cx="184" cy="123" r="14" fill="#ffffff" stroke="#94a3b8" strokeWidth="2" />

          {/* District labels */}
          <text x="34" y="54" fontSize="9.5" fill="#475569" fontWeight="600">
            Oakwood Ward
          </text>
          <text x="150" y="54" fontSize="9.5" fill="#166534" fontWeight="600">
            Civic Park &amp; Library
          </text>
          <text x="282" y="54" fontSize="9.5" fill="#475569" fontWeight="600">
            Crescent Zone
          </text>
          <text x="148" y="138" fontSize="9" fill="#334155" fontWeight="600">
            Greenview Market
          </text>
          <text x="278" y="176" fontSize="9.5" fill="#475569" fontWeight="600">
            East Bus Stand
          </text>
        </svg>

        {/* Placed Pin */}
        <div
          style={{
            position: 'absolute',
            left: `${coords.x}%`,
            top: `${coords.y}%`,
            transform: 'translate(-50%, -92%)',
            pointerEvents: 'none',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              background: '#dc2626',
              color: '#fff',
              borderRadius: '999px',
              width: 30,
              height: 30,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2.5px solid #ffffff',
              boxShadow: '0 3px 10px rgba(0,0,0,0.3)',
            }}
          >
            <IconMapPin size={16} />
          </div>
          <div
            style={{
              width: 8,
              height: 4,
              borderRadius: '50%',
              background: 'rgba(15,23,42,0.35)',
              marginTop: 2,
            }}
          />
        </div>

        {/* Overlay instruction badge */}
        <div
          style={{
            position: 'absolute',
            bottom: 8,
            left: 8,
            background: 'rgba(15, 23, 42, 0.82)',
            color: '#f8fafc',
            padding: '4px 9px',
            borderRadius: 6,
            fontSize: 11.5,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <IconMapPin size={12} />
          <span>
            {interactive
              ? `Click anywhere on map to move pin (${coords.x}%, ${coords.y}%)`
              : locationText || `Pinned at (${coords.x}%, ${coords.y}%)`}
          </span>
        </div>
      </div>

      {interactive && (
        <div className="flex wrap gap-1">
          <span className="text-xs text-muted" style={{ marginRight: 4, alignSelf: 'center' }}>
            Quick landmarks:
          </span>
          {DISTRICTS.slice(0, 4).map((d) => (
            <button
              key={d.name}
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ fontSize: 11.5, padding: '3px 8px' }}
              onClick={() => onSelectLocation({ x: d.x, y: d.y }, d.name)}
            >
              {d.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

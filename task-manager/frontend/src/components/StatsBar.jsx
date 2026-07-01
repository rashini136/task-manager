export default function StatsBar({ tasks }) {
  const total      = tasks.length;
  const pending    = tasks.filter(t => t.status === 'pending').length;
  const inProgress = tasks.filter(t => t.status === 'in_progress').length;
  const completed  = tasks.filter(t => t.status === 'completed').length;

  const stats = [
    { label: 'Total',       value: total,      color: '#1a1a2e', icon: '📋' },
    { label: 'Pending',     value: pending,    color: '#b45309', icon: '⏳' },
    { label: 'In Progress', value: inProgress, color: '#1d4ed8', icon: '🔄' },
    { label: 'Completed',   value: completed,  color: '#15803d', icon: '✅' },
  ];

  return (
    <div className="row g-3 mb-4">
      {stats.map(stat => (
        <div key={stat.label} className="col-6 col-md-3">
          <div
            className="card border-0 shadow-sm text-center p-3 h-100"
            style={{ borderTop: `4px solid ${stat.color}` }}
          >
            <div style={{ fontSize: '2rem' }}>{stat.icon}</div>
            <h3 className="fw-bold mb-0" style={{ color: stat.color }}>{stat.value}</h3>
            <p className="text-muted small mb-0">{stat.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

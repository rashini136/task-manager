export default function TaskCard({ task, onEdit, onDelete }) {
  const statusColors = {
    pending:     'warning',
    in_progress: 'info',
    completed:   'success',
  };

  const priorityColors = {
    low:    'secondary',
    medium: 'primary',
    high:   'danger',
  };

  return (
    <div className="card h-100 shadow-sm border-0">
      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start mb-2">
          <h6 className="card-title fw-semibold mb-0">{task.title}</h6>
          <span className={`badge bg-${priorityColors[task.priority]} ms-2`}>
            {task.priority}
          </span>
        </div>

        {task.description && (
          <p className="card-text text-muted small mb-2">{task.description}</p>
        )}

        <div className="d-flex flex-wrap gap-1 mb-2">
          <span className={`badge bg-${statusColors[task.status]}`}>
            {task.status.replace('_', ' ')}
          </span>
          {task.category && (
            <span className="badge bg-light text-dark border">{task.category}</span>
          )}
        </div>

        {task.due_date && (
          <p className="text-muted small mb-2">
            📅 Due: {new Date(task.due_date).toLocaleDateString()}
          </p>
        )}

        <div className="d-flex gap-2 mt-auto">
          <button
            className="btn btn-sm btn-outline-primary"
            onClick={() => onEdit(task)}
          >
            ✏️ Edit
          </button>
          <button
            className="btn btn-sm btn-outline-danger"
            onClick={() => onDelete(task.id)}
          >
            🗑️ Delete
          </button>
        </div>
      </div>
    </div>
  );
}

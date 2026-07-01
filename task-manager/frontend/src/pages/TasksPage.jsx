import { useState, useEffect } from 'react';
import Navbar    from '../components/Navbar';
import TaskCard  from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import API       from '../api/axios';

export default function TasksPage() {
  const [tasks,      setTasks]      = useState([]);
  const [filtered,   setFiltered]   = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [showModal,  setShowModal]  = useState(false);
  const [editTask,   setEditTask]   = useState(null);
  const [filter,     setFilter]     = useState('all');
  const [sortOrder,  setSortOrder]  = useState('default');
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    fetchTasks();
  }, []);

  useEffect(() => {
    let result = [...tasks];

    if (searchText) {
      result = result.filter(t =>
        t.title.toLowerCase().includes(searchText.toLowerCase())
      );
    }

    if (filter !== 'all') {
      result = result.filter(t => t.status === filter);
    }

    if (sortOrder === 'asc')  result.sort((a, b) => a.title.localeCompare(b.title));
    if (sortOrder === 'desc') result.sort((a, b) => b.title.localeCompare(a.title));
    if (sortOrder === 'due')  result.sort((a, b) => new Date(a.due_date) - new Date(b.due_date));

    setFiltered(result);
  }, [tasks, filter, sortOrder, searchText]);

  const fetchTasks = () => {
    setLoading(true);
    API.get('/tasks')
      .then(res   => { setTasks(res.data); setFiltered(res.data); })
      .catch(err  => console.error(err))
      .finally(() => setLoading(false));
  };

  const handleSave = (formData) => {
    const request = editTask
      ? API.put(`/tasks/${editTask.id}`, formData)
      : API.post('/tasks', formData);

    request
      .then(() => { fetchTasks(); setShowModal(false); setEditTask(null); })
      .catch(err => alert(err.response?.data?.error || 'Failed.'));
  };

  const handleDelete = (id) => {
    if (!window.confirm('Delete this task?')) return;
    API.delete(`/tasks/${id}`).then(() => fetchTasks());
  };

  const statusFilters = [
    { key: 'all',         label: 'All',         color: 'dark'    },
    { key: 'pending',     label: 'Pending',     color: 'warning' },
    { key: 'in_progress', label: 'In Progress', color: 'info'    },
    { key: 'completed',   label: 'Completed',   color: 'success' },
  ];

  return (
    <>
      <Navbar />
      <div className="container py-4">

        <div className="d-flex justify-content-between align-items-center mb-4">
          <h3 className="fw-bold mb-0">📋 All Tasks</h3>
          <button
            className="btn fw-semibold text-white"
            style={{ background: '#1a1a2e', borderRadius: '8px' }}
            onClick={() => { setEditTask(null); setShowModal(true); }}
          >
            ➕ New Task
          </button>
        </div>

        <div className="card border-0 shadow-sm p-3 mb-4">
          <div className="row g-2 align-items-center">
            <div className="col-md-4">
              <input
                className="form-control" placeholder="🔍 Search tasks..."
                value={searchText} onChange={e => setSearchText(e.target.value)}
              />
            </div>
            <div className="col-md-4 d-flex gap-1 flex-wrap">
              {statusFilters.map(f => (
                <button
                  key={f.key}
                  className={`btn btn-sm btn-${filter === f.key ? f.color : 'outline-' + f.color}`}
                  onClick={() => setFilter(f.key)}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="col-md-4">
              <select
                className="form-select" value={sortOrder}
                onChange={e => setSortOrder(e.target.value)}
              >
                <option value="default">Sort: Default</option>
                <option value="asc">Sort: A → Z</option>
                <option value="desc">Sort: Z → A</option>
                <option value="due">Sort: Due Date</option>
              </select>
            </div>
          </div>
        </div>

        <p className="text-muted mb-3">
          {filtered.length} task{filtered.length !== 1 ? 's' : ''} found
        </p>

        {loading ? (
          <p className="text-muted">Loading...</p>
        ) : filtered.length === 0 ? (
          <div className="text-center py-5">
            <p style={{ fontSize: '3rem' }}>📭</p>
            <p className="text-muted">No tasks match your filters.</p>
          </div>
        ) : (
          <div className="row g-3">
            {filtered.map(task => (
              <div key={task.id} className="col-md-6 col-lg-4">
                <TaskCard
                  task={task}
                  onEdit={(t) => { setEditTask(t); setShowModal(true); }}
                  onDelete={handleDelete}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <TaskModal
        show={showModal}
        onClose={() => { setShowModal(false); setEditTask(null); }}
        onSave={handleSave}
        editTask={editTask}
      />
    </>
  );
}

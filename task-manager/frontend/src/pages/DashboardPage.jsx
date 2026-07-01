import { useState, useEffect } from 'react';
import { useAuth }  from '../context/AuthContext';
import Navbar       from '../components/Navbar';
import StatsBar     from '../components/StatsBar';
import TaskCard     from '../components/TaskCard';
import TaskModal    from '../components/TaskModal';
import API          from '../api/axios';

export default function DashboardPage() {
  const { user }                      = useAuth();
  const [tasks,     setTasks]         = useState([]);
  const [loading,   setLoading]       = useState(true);
  const [showModal, setShowModal]     = useState(false);
  const [editTask,  setEditTask]      = useState(null);
  const [email,     setEmail]         = useState('');
  const [emailMsg,  setEmailMsg]      = useState('');

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = () => {
    setLoading(true);
    API.get('/tasks')
      .then(res   => setTasks(res.data))
      .catch(err  => console.error(err))
      .finally(() => setLoading(false));
  };

  const handleSave = (formData) => {
    const request = editTask
      ? API.put(`/tasks/${editTask.id}`, formData)
      : API.post('/tasks', formData);

    request
      .then(() => { fetchTasks(); setShowModal(false); setEditTask(null); })
      .catch(err => alert(err.response?.data?.error || 'Failed to save task.'));
  };

  const handleDelete = (id) => {
    if (!window.confirm('Delete this task?')) return;
    API.delete(`/tasks/${id}`)
      .then(() => fetchTasks())
      .catch(err => alert(err.response?.data?.error || 'Failed to delete.'));
  };

  const handleEdit = (task) => {
    setEditTask(task);
    setShowModal(true);
  };

  const handleSendEmail = () => {
    if (!email) return alert('Enter an email address first.');
    API.post('/notifications/send-summary', { toEmail: email })
      .then(res  => setEmailMsg(res.data.message))
      .catch(err => setEmailMsg(err.response?.data?.error || 'Failed to send.'));
  };

  const recentTasks = tasks.slice(0, 6);

  return (
    <>
      <Navbar />
      <div className="container py-4">

        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h3 className="fw-bold mb-0">👋 Welcome, {user?.name}!</h3>
            <p className="text-muted mb-0">Here's an overview of your tasks.</p>
          </div>
          <button
            className="btn fw-semibold text-white"
            style={{ background: '#1a1a2e', borderRadius: '8px' }}
            onClick={() => { setEditTask(null); setShowModal(true); }}
          >
            ➕ New Task
          </button>
        </div>

        <StatsBar tasks={tasks} />

        <div className="card border-0 shadow-sm p-3 mb-4">
          <h6 className="fw-bold mb-2">📧 Email Task Summary</h6>
          <div className="d-flex gap-2">
            <input
              type="email" className="form-control"
              placeholder="Enter email address"
              value={email} onChange={e => setEmail(e.target.value)}
            />
            <button className="btn btn-outline-dark fw-semibold" onClick={handleSendEmail}>
              Send
            </button>
          </div>
          {emailMsg && <p className="mt-2 text-success small">{emailMsg}</p>}
        </div>

        <h5 className="fw-bold mb-3">Recent Tasks</h5>

        {loading ? (
          <p className="text-muted">Loading tasks...</p>
        ) : recentTasks.length === 0 ? (
          <div className="text-center py-5">
            <p style={{ fontSize: '3rem' }}>📭</p>
            <p className="text-muted">No tasks yet. Create your first one!</p>
          </div>
        ) : (
          <div className="row g-3">
            {recentTasks.map(task => (
              <div key={task.id} className="col-md-6 col-lg-4">
                <TaskCard task={task} onEdit={handleEdit} onDelete={handleDelete} />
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

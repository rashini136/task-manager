import { useState, useEffect } from 'react';
import API from '../api/axios';

export default function TaskModal({ show, onClose, onSave, editTask }) {
  const [form, setForm] = useState({
    title: '', description: '', status: 'pending',
    priority: 'medium', due_date: '', category_id: '',
  });
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    if (show) {
      API.get('/categories')
        .then(res => setCategories(res.data))
        .catch(err => console.error(err));
    }
  }, [show]);

  useEffect(() => {
    if (editTask) {
      setForm({
        title:       editTask.title       || '',
        description: editTask.description || '',
        status:      editTask.status      || 'pending',
        priority:    editTask.priority    || 'medium',
        due_date:    editTask.due_date    ? editTask.due_date.split('T')[0] : '',
        category_id: editTask.category_id || '',
      });
    } else {
      setForm({ title: '', description: '', status: 'pending', priority: 'medium', due_date: '', category_id: '' });
    }
  }, [editTask]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = () => {
    if (!form.title.trim()) return alert('Title is required!');
    onSave(form);
  };

  if (!show) return null;

  return (
    <div
      className="modal d-block"
      style={{ background: 'rgba(0,0,0,0.5)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header" style={{ background: '#1a1a2e', color: 'white' }}>
            <h5 className="modal-title">
              {editTask ? '✏️ Edit Task' : '➕ New Task'}
            </h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose} />
          </div>

          <div className="modal-body">
            <div className="mb-3">
              <label className="form-label fw-semibold">Title *</label>
              <input
                name="title" value={form.title} onChange={handleChange}
                className="form-control" placeholder="What needs to be done?"
              />
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold">Description</label>
              <textarea
                name="description" value={form.description} onChange={handleChange}
                className="form-control" rows={3} placeholder="Optional details..."
              />
            </div>

            <div className="row g-3 mb-3">
              <div className="col">
                <label className="form-label fw-semibold">Status</label>
                <select name="status" value={form.status} onChange={handleChange} className="form-select">
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              <div className="col">
                <label className="form-label fw-semibold">Priority</label>
                <select name="priority" value={form.priority} onChange={handleChange} className="form-select">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            <div className="row g-3">
              <div className="col">
                <label className="form-label fw-semibold">Category</label>
                <select name="category_id" value={form.category_id} onChange={handleChange} className="form-select">
                  <option value="">None</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="col">
                <label className="form-label fw-semibold">Due Date</label>
                <input
                  type="date" name="due_date" value={form.due_date}
                  onChange={handleChange} className="form-control"
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button
              className="btn text-white fw-semibold"
              style={{ background: '#1a1a2e' }}
              onClick={handleSubmit}
            >
              {editTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

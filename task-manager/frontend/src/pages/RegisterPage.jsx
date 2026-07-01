import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function RegisterPage() {
  const [form,    setForm]    = useState({ name: '', email: '', password: '' });
  const [error,   setError]   = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate              = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await axios.post('http://localhost:5000/api/auth/register', form);
      setSuccess('Account created! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center"
      style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' }}
    >
      <div
        className="card shadow-lg border-0 p-4"
        style={{ width: '100%', maxWidth: '420px', borderRadius: '16px' }}
      >
        <div className="text-center mb-4">
          <div style={{ fontSize: '3rem' }}>🚀</div>
          <h2 className="fw-bold" style={{ color: '#1a1a2e' }}>Create Account</h2>
          <p className="text-muted">Start managing your tasks today.</p>
        </div>

        {error   && <div className="alert alert-danger">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label fw-semibold">Name</label>
            <input
              type="text" name="name" value={form.name}
              onChange={handleChange} className="form-control"
              placeholder="Your name" required
            />
          </div>
          <div className="mb-3">
            <label className="form-label fw-semibold">Email</label>
            <input
              type="email" name="email" value={form.email}
              onChange={handleChange} className="form-control"
              placeholder="you@example.com" required
            />
          </div>
          <div className="mb-4">
            <label className="form-label fw-semibold">Password</label>
            <input
              type="password" name="password" value={form.password}
              onChange={handleChange} className="form-control"
              placeholder="••••••••" required
            />
          </div>
          <button
            type="submit" disabled={loading}
            className="btn w-100 fw-semibold text-white"
            style={{ background: '#1a1a2e', borderRadius: '8px', padding: '10px' }}
          >
            {loading ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p className="text-center mt-3 text-muted small">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}

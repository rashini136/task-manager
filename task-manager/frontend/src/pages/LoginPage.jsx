import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [form,    setForm]    = useState({ email: '', password: '' });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', form);
      login(res.data.user, res.data.token);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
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
          <div style={{ fontSize: '3rem' }}>📋</div>
          <h2 className="fw-bold" style={{ color: '#1a1a2e' }}>TaskFlow</h2>
          <p className="text-muted">Welcome back! Log in to continue.</p>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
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
            {loading ? 'Logging in...' : 'Log In'}
          </button>
        </form>

        <p className="text-center mt-3 text-muted small">
          No account? <Link to="/register">Register here</Link>
        </p>
      </div>
    </div>
  );
}

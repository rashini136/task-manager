import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-vh-100 d-flex flex-column align-items-center justify-content-center text-center">
      <div style={{ fontSize: '6rem' }}>🔍</div>
      <h1 className="fw-bold" style={{ fontSize: '4rem', color: '#1a1a2e' }}>404</h1>
      <p className="text-muted fs-5">Oops! This page doesn't exist.</p>
      <Link
        to="/"
        className="btn mt-3 text-white"
        style={{ background: '#1a1a2e', borderRadius: '8px', padding: '10px 28px' }}
      >
        🏠 Go Home
      </Link>
    </div>
  );
}

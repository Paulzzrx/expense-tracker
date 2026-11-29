import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/getErrorMessage';
import '../styles/auth.css';

// Demo account created by "npm run seed" (demo only, not a real password)
const DEMO_USER = { email: 'demo@example.com', password: 'demo12345' };

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not log in'));
    } finally {
      setLoading(false);
    }
  }

  function fillDemoUser() {
    setEmail(DEMO_USER.email);
    setPassword(DEMO_USER.password);
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-card__logo">$</div>
        <h1>Welcome back</h1>
        <p className="auth-card__subtitle">Log in to track your expenses</p>

        <form onSubmit={handleSubmit} className="form">
          <label>
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label>
            Password
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          <button type="submit" className="btn btn--primary btn--full" disabled={loading}>
            {loading ? 'Logging in...' : 'Log in'}
          </button>
        </form>

        <button type="button" className="btn btn--link" onClick={fillDemoUser}>
          Use demo account
        </button>

        <p className="auth-card__footer">
          No account yet? <Link to="/register">Create one</Link>
        </p>
      </div>
    </div>
  );
}

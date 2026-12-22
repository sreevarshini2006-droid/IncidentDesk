import { useState } from 'react';
import { api } from './api';

export default function Login({ onLogin }) {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);

  const send = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { token } = await api(`/auth/${mode}`, 'POST', form);
      sessionStorage.setItem('token', token);
      onLogin();
    } catch (e) {
      setError(e.message || 'Unable to connect. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  const field = (name, label, type, autocomplete) => (
    <label className="auth-field">
      <span>{label}</span>
      <input type={type} autoComplete={autocomplete} placeholder={name === 'email' ? 'you@company.com' : 'At least 8 characters'}
        value={form[name]} required minLength={name === 'password' ? 8 : undefined}
        onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
    </label>
  );

  return (
    <main className="auth-page">
      <section className="auth-showcase">
        <a className="brand auth-brand" href="#"><span className="brand-mark">I</span><span>incident<span className="brand-light">desk</span></span></a>
        <div className="showcase-content">
          <span className="showcase-overline"><span className="showcase-dot" /> INCIDENT RESPONSE, MADE SIMPLE</span>
          <h1>Stay ahead of<br />every incident.</h1>
          <p>A calm, clear view of what's happening, who's on it, and what comes next.</p>
        </div>
        <span className="showcase-footer">A little more clarity when it matters most.</span>
      </section>
      <section className="auth-main">
        <div className="auth-mobile-brand"><span className="brand-mark">I</span><span>incident<span className="brand-light">desk</span></span></div>
        <div className="auth-card">
          <span className="auth-kicker">{mode === 'login' ? 'WELCOME BACK' : 'GET STARTED'}</span>
          <h2>{mode === 'login' ? 'Sign in to your workspace' : 'Create your account'}</h2>
          <p className="auth-subtitle">{mode === 'login' ? 'Enter your details to access your incidents.' : 'Set up your workspace and stay on top of incidents.'}</p>
          {error && <div className="alert auth-alert" role="alert"><span className="alert-icon">!</span><span>{error}</span></div>}
          <form className="auth-form" onSubmit={send}>
            {field('email', 'Work email', 'email', 'email')}
            {field('password', 'Password', 'password', mode === 'login' ? 'current-password' : 'new-password')}
            {mode === 'login' && <div className="auth-help">Your workspace is protected with secure sign-in.</div>}
            <button className="button button-primary auth-submit" disabled={loading}>{loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}<span>→</span></button>
          </form>
          <div className="auth-switch">
            <span>{mode === 'login' ? "Don't have an account?" : 'Already have an account?'}</span>
            <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>{mode === 'login' ? 'Create account' : 'Sign in'}</button>
          </div>
        </div>
        <footer className="auth-legal"><span>© {new Date().getFullYear()} IncidentDesk</span><span>Simple incident management for your team</span></footer>
      </section>
    </main>
  );
}

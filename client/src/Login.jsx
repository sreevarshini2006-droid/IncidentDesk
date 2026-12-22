import { useState } from 'react';
import { api } from './api';

export default function Login({ onLogin }) {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const send = async (path) => {
    try {
      const { token } = await api(`/auth/${path}`, 'POST', form);
      sessionStorage.setItem('token', token);
      onLogin();
    } catch (e) { setError(e.message); }
  };
  const field = (name, type) => (
    <input type={type} placeholder={name} value={form[name]}
      onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
  );
  return (
    <form onSubmit={(e) => { e.preventDefault(); send('login'); }}>
      {field('email', 'email')}{field('password', 'password')}
      <button>Log in</button>
      <button type="button" onClick={() => send('register')}>Create account</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

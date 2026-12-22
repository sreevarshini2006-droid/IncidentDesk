import { useCallback, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Login from './Login';
import Dashboard from './Dashboard';
import './styles.css';

function App() {
  const [loggedIn, setLoggedIn] = useState(Boolean(sessionStorage.getItem('token')));
  const logout = useCallback(() => { sessionStorage.removeItem('token'); setLoggedIn(false); }, []);
  return (
    <>
      {loggedIn ? <Dashboard onLogout={logout} /> : <Login onLogin={() => setLoggedIn(true)} />}
    </>
  );
}
createRoot(document.getElementById('root')).render(<App />);

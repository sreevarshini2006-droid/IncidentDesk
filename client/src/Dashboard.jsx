import { useCallback, useEffect, useState } from 'react';
import { api } from './api';

const EMPTY = { title: '', description: '', severity: 'Low', assignee: '' };
const NEXT = { Open: 'In Progress', 'In Progress': 'Resolved', Resolved: 'Open' };

export default function Dashboard({ onLogout }) {
  const [data, setData] = useState({ items: [], counts: {} });
  const [filter, setFilter] = useState({ status: '', severity: '' });
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  const fail = useCallback((e) => (e.status === 401 ? onLogout() : setError(e.message)), [onLogout]);
  const load = useCallback(
    () => api(`/incidents?${new URLSearchParams(filter)}`).then(setData).catch(fail),
    [filter, fail]);
  useEffect(() => { load(); }, [load]);

  const run = async (action) => {
    try { setError(''); await action(); await load(); return true; }
    catch (e) { fail(e); return false; }
  };
  const reset = () => { setForm(EMPTY); setEditId(null); };
  const save = async (e) => {
    e.preventDefault();
    if (await run(() => api(`/incidents${editId ? `/${editId}` : ''}`, editId ? 'PATCH' : 'POST', form))) reset();
  };
  const bind = (key, target = form, set = setForm) =>
    ({ value: target[key], onChange: (e) => set({ ...target, [key]: e.target.value }) });
  const options = (list) => list.map((x) => <option key={x}>{x}</option>);

  return (
    <>
      <button onClick={onLogout}>Log out</button>
      <p>{Object.keys(NEXT).map((s) => <strong key={s}>{s}: {data.counts[s] || 0} </strong>)}</p>
      <form onSubmit={save}>
        <input placeholder="Title" required maxLength="100" {...bind('title')} />
        <textarea placeholder="Description" maxLength="1000" {...bind('description')} />
        <select aria-label="Severity" {...bind('severity')}>{options(['Low', 'Medium', 'High'])}</select>
        <input placeholder="Assignee" maxLength="60" {...bind('assignee')} />
        <button>{editId ? 'Save changes' : 'Report incident'}</button>
        {editId && <button type="button" onClick={reset}>Cancel</button>}
      </form>
      {error && <p role="alert">{error}</p>}
      <select aria-label="Filter by status" {...bind('status', filter, setFilter)}>
        <option value="">All statuses</option>{options(Object.keys(NEXT))}
      </select>
      <select aria-label="Filter by severity" {...bind('severity', filter, setFilter)}>
        <option value="">All severities</option>{options(['Low', 'Medium', 'High'])}
      </select>
      {data.items.length === 0 && <p>No incidents to show. Report one above or change the filters.</p>}
      {data.items.map((i) => (
        <article key={i._id} className={i.severity}>
          <h3>{i.title}</h3>
          <p>{i.description}</p>
          <p>{i.severity} severity, {i.status}, assigned to {i.assignee || 'nobody'}</p>
          <button onClick={() => run(() => api(`/incidents/${i._id}`, 'PATCH', { status: NEXT[i.status] }))}>
            Mark {NEXT[i.status]}
          </button>
          <button onClick={() => { setEditId(i._id); setForm({ title: i.title, description: i.description, severity: i.severity, assignee: i.assignee }); }}>Edit</button>
          <button onClick={() => {
            if (window.confirm('Delete this incident?')) {
              run(() => api(`/incidents/${i._id}`, 'DELETE'));
            }
          }}>Delete</button>
        </article>
      ))}
    </>
  );
}

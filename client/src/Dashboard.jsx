import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from './api';

const EMPTY = { title: '', description: '', severity: 'Low', assignee: '' };
const STATUSES = ['Open', 'In Progress', 'Resolved'];
const SEVERITIES = ['Low', 'Medium', 'High'];
const NEXT = { Open: 'In Progress', 'In Progress': 'Resolved', Resolved: 'Open' };

const formatDate = (date) =>
  date ? new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(date)) : '—';

export default function Dashboard({ onLogout }) {
  const [data, setData] = useState({ items: [], counts: {} });
  const [filter, setFilter] = useState({ status: '', severity: '' });
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fail = useCallback((e) => {
    if (e.status === 401) onLogout();
    else setError(e.message || 'Something went wrong. Please try again.');
  }, [onLogout]);
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api(`/incidents?${new URLSearchParams(filter)}`);
      setData(result);
      setError('');
    } catch (e) {
      fail(e);
    } finally {
      setLoading(false);
    }
  }, [filter, fail]);
  useEffect(() => { load(); }, [load]);

  const run = async (action) => {
    setSaving(true);
    setError('');
    try {
      await action();
      await load();
      return true;
    } catch (e) {
      fail(e);
      return false;
    } finally {
      setSaving(false);
    }
  };
  const reset = () => { setForm(EMPTY); setEditId(null); };
  const save = async (e) => {
    e.preventDefault();
    if (await run(() => api(`/incidents${editId ? `/${editId}` : ''}`, editId ? 'PATCH' : 'POST', form))) reset();
  };
  const bind = (key, target = form, set = setForm) => ({
    value: target[key],
    onChange: (e) => set({ ...target, [key]: e.target.value }),
  });
  const options = (list) => list.map((item) => <option key={item}>{item}</option>);
  const visibleItems = useMemo(() => data.items.filter((item) => (
    `${item.title} ${item.description} ${item.assignee}`.toLowerCase().includes(search.trim().toLowerCase())
  )), [data.items, search]);
  const total = Object.values(data.counts).reduce((sum, count) => sum + count, 0);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#overview" aria-label="IncidentDesk home">
          <span className="brand-mark">I</span><span>incident<span className="brand-light">desk</span></span>
        </a>
        <span className="nav-label">WORKSPACE</span>
        <a className="nav-link active" href="#overview"><span className="nav-icon">▦</span> Overview</a>
        <a className="nav-link" href="#incidents"><span className="nav-icon">≡</span> Incidents</a>
        <div className="sidebar-bottom">
          <button className="profile-button" onClick={onLogout} title="Log out">
            <span className="avatar">ID</span>
            <span className="profile-copy"><strong>My workspace</strong><small>Incident manager</small></span>
            <span className="profile-more">···</span>
          </button>
        </div>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><span className="crumb-separator">/</span><strong>Overview</strong></div>
          <div className="topbar-right"><span className="topbar-date">{new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date())}</span><button className="user-chip" onClick={onLogout}><span className="avatar">ID</span><span>Account</span><span className="chevron">⌄</span></button></div>
        </header>

        <main className="dashboard-content" id="overview">
          <section className="page-heading">
            <div><span className="eyebrow">INCIDENT MANAGEMENT</span><h1>Good to see you</h1><p>Here's what's happening across your incidents today.</p></div>
            <a className="button button-primary heading-action" href="#incident-form"><span className="plus-icon">+</span> Report incident</a>
          </section>

          {error && <div className="alert" role="alert"><span className="alert-icon">!</span><span>{error}</span><button aria-label="Dismiss error" onClick={() => setError('')}>×</button></div>}

          <section className="stat-grid" aria-label="Incident summary">
            {[
              { label: 'Total incidents', value: total, icon: '▦', tone: 'blue', note: 'Across all statuses' },
              { label: 'Open', value: data.counts.Open || 0, icon: '◷', tone: 'amber', note: 'Awaiting attention' },
              { label: 'In progress', value: data.counts['In Progress'] || 0, icon: '↗', tone: 'violet', note: 'Currently being worked' },
              { label: 'Resolved', value: data.counts.Resolved || 0, icon: '✓', tone: 'green', note: 'Successfully closed' },
            ].map((stat) => (
              <article className="stat-card" key={stat.label}>
                <div className={`stat-icon ${stat.tone}`}>{stat.icon}</div>
                <span className="stat-label">{stat.label}</span>
                <strong className="stat-value">{loading ? <span className="skeleton skeleton-number" /> : stat.value}</strong>
                <span className="stat-note">{stat.note}</span>
              </article>
            ))}
          </section>

          <section className="panel create-panel" id="incident-form">
            <div className="panel-heading">
              <div><span className="section-icon">+</span><div><h2>{editId ? 'Edit incident' : 'Create an incident'}</h2><p>{editId ? 'Update the details below.' : 'Capture an issue and keep your team in the loop.'}</p></div></div>
            </div>
            <form className="incident-form" onSubmit={save}>
              <label className="field field-title"><span>Incident title <span className="required">*</span></span><input placeholder="e.g. API response times are elevated" required maxLength="100" {...bind('title')} /></label>
              <label className="field field-description"><span>Description</span><textarea placeholder="Add context, impact, or troubleshooting details..." rows="3" maxLength="1000" {...bind('description')} /></label>
              <label className="field"><span>Severity</span><select aria-label="Severity" {...bind('severity')}>{options(SEVERITIES)}</select></label>
              <label className="field"><span>Assignee</span><input placeholder="Name or email" maxLength="60" {...bind('assignee')} /></label>
              <div className="form-actions">
                {editId && <button className="button button-secondary" type="button" onClick={reset}>Cancel</button>}
                <button className="button button-primary" disabled={saving}>{saving ? 'Saving…' : editId ? 'Save changes' : 'Create incident'}</button>
              </div>
            </form>
          </section>

          <section className="panel incidents-panel" id="incidents">
            <div className="panel-heading incidents-heading">
              <div><div><h2>Recent incidents</h2><p>Track and manage your reported incidents.</p></div></div>
              <span className="result-count">{loading ? 'Loading…' : `${visibleItems.length} ${visibleItems.length === 1 ? 'incident' : 'incidents'}`}</span>
            </div>
            <div className="table-toolbar">
              <label className="search-box"><span className="search-icon">⌕</span><input aria-label="Search incidents" placeholder="Search incidents..." value={search} onChange={(e) => setSearch(e.target.value)} /><kbd>/</kbd></label>
              <div className="filter-controls">
                <select aria-label="Filter by status" {...bind('status', filter, setFilter)}><option value="">All statuses</option>{options(STATUSES)}</select>
                <select aria-label="Filter by severity" {...bind('severity', filter, setFilter)}><option value="">All severities</option>{options(SEVERITIES)}</select>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>INCIDENT</th><th>SEVERITY</th><th>STATUS</th><th>ASSIGNEE</th><th>CREATED</th><th><span className="sr-only">Actions</span></th></tr></thead>
                <tbody>
                  {loading && data.items.length === 0 && <tr><td colSpan="6"><div className="loading-state"><span className="spinner" /> Loading incidents…</div></td></tr>}
                  {!loading && visibleItems.length === 0 && <tr><td colSpan="6"><div className="empty-state"><span className="empty-icon">{search || filter.status || filter.severity ? '⌕' : '✓'}</span><strong>{search || filter.status || filter.severity ? 'No matching incidents' : 'All clear for now'}</strong><span>{search || filter.status || filter.severity ? 'Try another search or adjust your filters.' : 'When you report an incident, it will show up here.'}</span>{!search && !filter.status && !filter.severity && <a className="button button-secondary" href="#incident-form">Create your first incident</a>}</div></td></tr>}
                  {visibleItems.map((incident) => (
                    <tr key={incident._id}>
                      <td><div className="incident-cell"><span className={`severity-indicator ${incident.severity.toLowerCase()}`} /><div><strong>{incident.title}</strong><small>{incident.description || 'No description provided'}</small></div></div></td>
                      <td><span className={`badge severity-badge ${incident.severity.toLowerCase()}`}><span />{incident.severity}</span></td>
                      <td><span className={`badge status-badge ${incident.status.toLowerCase().replace(' ', '-')}`}>{incident.status}</span></td>
                      <td><span className="assignee-cell"><span className="assignee-avatar">{(incident.assignee || 'U').trim().charAt(0).toUpperCase()}</span>{incident.assignee || 'Unassigned'}</span></td>
                      <td className="date-cell">{formatDate(incident.createdAt)}</td>
                      <td><div className="row-actions"><button className="text-action" onClick={() => run(() => api(`/incidents/${incident._id}`, 'PATCH', { status: NEXT[incident.status] }))}>{NEXT[incident.status]}</button><button className="icon-button" aria-label={`Edit ${incident.title}`} onClick={() => { setEditId(incident._id); setForm({ title: incident.title, description: incident.description, severity: incident.severity, assignee: incident.assignee }); document.getElementById('incident-form')?.scrollIntoView({ behavior: 'smooth' }); }}>✎</button><button className="icon-button danger-action" aria-label={`Delete ${incident.title}`} onClick={() => { if (window.confirm('Delete this incident?')) run(() => api(`/incidents/${incident._id}`, 'DELETE')); }}>×</button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <footer className="page-footer"><span>IncidentDesk</span><span>Keeping your team in control of every incident.</span></footer>
        </main>
      </div>
    </div>
  );
}

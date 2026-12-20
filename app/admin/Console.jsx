'use client';

import { useEffect, useState } from 'react';
import './admin.css';

const sections = { overview: 'Overview', users: 'Users', workspaces: 'Workspaces' };
const metrics = { users: 'Total users', forges: 'Total Forges', active: 'Active workspaces', failed: 'Failed workspaces' };
const date = value => value ? new Date(value).toLocaleString() : 'Never';

async function request(path, body, signal) {
  const response = await fetch('/auth/admin/' + path, {
    cache: 'no-store', signal,
    ...(body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  });
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw Object.assign(new Error(result.error || 'Request failed. Try again.'), { status: response.status });
  }
  return response.status === 204 ? null : response.json();
}

export default function Console() {
  const [view, setView] = useState({ section: 'overview' });
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const { section, filter = 'all', owner, username, search = '', history = [] } = view;
  const busy = saving || (!data && !error);
  const denied = [401, 403].includes(error?.status);

  function open(next, message = '') {
    setError(null);
    setData(null);
    setNotice(message);
    setView({ ...next });
  }

  useEffect(() => {
    const controller = new AbortController();
    const after = view.history?.at(-1);
    const params = new URLSearchParams({ filter, ...(owner && { owner }), ...(after && { after }) });
    const path = section === 'workspaces' ? 'workspaces?' + params : section;
    request(path, section === 'users' ? { search, after } : null, controller.signal)
      .then(result => { if (!controller.signal.aborted) setData(result); })
      .catch(err => { if (!controller.signal.aborted) setError(err); });
    return () => controller.abort();
  }, [view, section, filter, owner, search]);

  async function change(prompt, path, body, message) {
    if (busy || !window.confirm(prompt)) return;
    setSaving(true);
    setNotice('');
    try {
      await request(path, body);
      open(view, message);
    } catch (err) {
      setError(err);
      setData(null);
    } finally {
      setSaving(false);
    }
  }

  function toggle(user) {
    const question = user.suspended ? 'Reactivate ' + user.username + '?' :
      'Suspend ' + user.username + '? This signs them out and requests a safe stop for their running workspaces.';
    change(question, 'users/' + user.id + '/suspension', { suspended: !user.suspended },
      user.username + (user.suspended ? ' can sign in again.' : ' is suspended.'));
  }

  function stop(workspace) {
    const { name, owner } = workspace.forge;
    change('Save and stop “' + name + '” for ' + owner.username + '?',
      'workspaces/' + workspace.id + '/stop', {}, 'Stop requested. Refresh to check progress.');
  }

  return <main className="fp-admin">
    <header>
      <a href="/dashboard"><img src="/pod.svg" width="32" height="32" alt=""/> ForgePods</a>
      <a href="/dashboard">Back to yard ↗</a>
    </header>
    <h1>Admin dashboard</h1>
    {!denied && <nav aria-label="Administration">
      {Object.entries(sections).map(([key, label]) =>
        <button key={key} disabled={busy} aria-current={key === section ? 'page' : undefined}
          onClick={() => open({ section: key })}>{label}</button>)}
      <button disabled={busy} onClick={() => open(view)}>Refresh</button>
    </nav>}
    {error && <p role="alert">{denied ? 'Sign in with an administrator account.' : error.message}
      {denied && <> <a href="/login">Go to login</a></>}</p>}
    <p role="status">{busy ? (saving ? 'Saving…' : 'Loading…') : notice}</p>
    {data && section === 'overview' && <>
      <div className="admin-counts">
        {Object.entries(metrics).map(([key, title]) => <article key={key}>
          <h2>{title}</h2><strong>{data[key].toLocaleString()}</strong>
          {key !== 'forges' && <button onClick={() => open(key === 'users' ? { section: key } :
            { section: 'workspaces', filter: key })}>View {key === 'users' ? 'users' : 'workspaces'} →</button>}
        </article>)}
      </div>
      <p>Counts update when you refresh. Active workspaces are ready to use.</p>
    </>}
    {data && section === 'users' && <>
      <form onSubmit={e => { e.preventDefault(); open({ section, search: new FormData(e.currentTarget).get('search').trim() }); }}>
        <input aria-label="Exact username or email" name="search" defaultValue={search} placeholder="Exact username or email" maxLength={254}/>
        <button disabled={busy}>Search</button>
        {search && <button type="button" disabled={busy} onClick={() => open({ section })}>Clear</button>}
      </form>
      {data.items.map(user => <article key={user.id}>
        <div><h2>{user.username}</h2><p>{user.email}</p></div>
        <div><b data-warn={user.suspended}>{user.suspended ? 'Suspended' : user.is_admin ? 'Admin' : 'Member'}</b>
          <p>{user.email_verified ? 'Verified' : 'Unverified'} · Joined {new Date(user.created_at).toLocaleDateString()}</p></div>
        <button disabled={busy} onClick={() => open({ section: 'workspaces', owner: user.id, username: user.username })}>
          Forges ({user._count.forges}) →</button>
        {!user.is_admin && <button disabled={busy} data-warn={!user.suspended} onClick={() => toggle(user)}>
          {user.suspended ? 'Reactivate' : 'Suspend'}</button>}
      </article>)}
    </>}
    {data && section === 'workspaces' && <>
      <div className="admin-filters">
        {owner && <button disabled={busy} onClick={() => open({ section, filter })}>{username} ×</button>}
        <label>Show <select disabled={busy} value={filter} onChange={e => open({ section, owner, username, filter: e.target.value })}>
          <option value="all">All workspaces</option><option value="active">Active</option><option value="failed">Failed</option>
        </select></label>
      </div>
      {data.items.map(w => <article key={w.id}>
        <div><h2>{w.forge.name}</h2><p>{w.forge.owner.username} · Forge {w.forge.status}</p></div>
        <div><b data-warn={w.status === 'error'}>{w.status}</b><p>Requested {w.desired_state}</p></div>
        <details><summary>Details</summary>
          <p>Started {date(w.last_started_at)}</p><p>Last activity {date(w.last_activity_at)}</p>
          <p>Forge ID {w.forge.id}</p>
          {w.status === 'error' && <p>{w.desired_state === 'stopped' ? 'Save or stop failed. Retry the stop to preserve files.' : 'Start failed. Check the worker logs using the Forge ID.'}</p>}
        </details>
        {w.forge.status === 'active' && (w.desired_state === 'running' || w.status === 'error') &&
          <button disabled={busy} data-warn="true" onClick={() => stop(w)}>{w.desired_state === 'running' ? 'Stop' : 'Retry stop'}</button>}
      </article>)}
    </>}
    {data?.items && <>
      {!data.items.length && <p>No matches found.</p>}
      <footer>
        <button disabled={busy || !history.length} onClick={() => open({ ...view, history: history.slice(0, -1) })}>Previous</button>
        Page {history.length + 1}
        <button disabled={busy || !data.next} onClick={() => open({ ...view, history: [...history, data.next] })}>Next</button>
      </footer>
    </>}
  </main>;
}

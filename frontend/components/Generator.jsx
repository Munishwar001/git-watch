'use client';

import { useState } from 'react';

// Address of the Express backend (see ../backend). Set NEXT_PUBLIC_API_URL when deploying.
const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export default function Generator() {
  const [name, setName] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    const username = name.trim().replace(/[^A-Za-z0-9-]/g, '');
    if (!username) return;
    setBusy(true); setError(''); setResult(null);
    try {
      const res = await fetch(`${API}/api/links`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Something went wrong.');
      setResult(data);
    } catch (err) {
      setError(err.message === 'Failed to fetch' ? 'Could not reach the backend. Is it running on port 4000?' : err.message);
    } finally {
      setBusy(false);
    }
  };

  const copy = async (what, text) => {
    if (!navigator.clipboard) return;
    await navigator.clipboard.writeText(text);
    setCopied(what);
    setTimeout(() => setCopied(''), 1500);
  };

  return (
    <section className="gen" id="gen">
      <div className="gbox">
        <h2>Get your README link</h2>
        <p id="how">Enter your GitHub username. Paste the snippet into your profile README. Each time it loads, git-watch records a view.</p>
        <form id="gform" onSubmit={submit}>
          <input id="gname" value={name} onChange={(e) => setName(e.target.value)} placeholder="your-github-username" autoComplete="off" spellCheck={false} />
          <button className="btn-k" type="submit" disabled={busy}>{busy ? 'Creating…' : 'Generate'}</button>
        </form>
        {error && <p className="gerr">{error}</p>}
        {result && (<>
          <pre id="gout">{result.markdown}</pre>
          <button className="btn-w2" onClick={() => copy('snippet', result.markdown)}>{copied === 'snippet' ? 'Copied ✓' : 'Copy snippet'}</button>
          <p className="gtoken">Your private stats token (shown once, keep it safe):</p>
          <pre id="gout">{result.token}</pre>
          <button className="btn-w2" onClick={() => copy('token', result.token)}>{copied === 'token' ? 'Copied ✓' : 'Copy token'}</button>
          <p className="gtoken">Read your stats with: <code>GET {API}/api/links/{result.username}/stats</code> and header <code>Authorization: Bearer &lt;token&gt;</code></p>
        </>)}
        <small>GitHub proxies README images, so the log shows approximate details like time, country, referrer and device, not who the visitor is, unless they open your tracked link. Usernames aren't verified: the first person to register a name gets it.</small>
      </div>
    </section>
  );
}

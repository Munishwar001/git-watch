'use client';

import { useEffect, useState } from 'react';
import { API, LOGIN_URL, authErrorMessage, useAuth } from '../lib/auth.js';

// "Get your README link" section. You log in with GitHub, so the link is always for your own account.
export default function Generator() {
  const user = useAuth();
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState('');

  useEffect(() => { setError(authErrorMessage()); }, []);

  const generate = async () => {
    setBusy(true); setError(''); setResult(null);
    try {
      const res = await fetch(`${API}/api/links`, {
        method: 'POST',
        credentials: 'include', // send the login cookie
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: user.login }),
      });
      if (res.status === 404) throw new Error('Link creation is not available yet: the backend has no POST /api/links route.');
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
        <p id="how">Log in with GitHub, generate your snippet and paste it into your profile README. Each time it loads, git-watch records a view.</p>

        {user === undefined && <p>Checking your login…</p>}

        {user === null && (
          <a className="btn-k" href={LOGIN_URL}>Log in with GitHub</a>
        )}

        {user && (
          <div id="gform">
            <button className="btn-k" onClick={generate} disabled={busy}>
              {busy ? 'Creating…' : `Generate link for @${user.login}`}
            </button>
          </div>
        )}

        {error && <p className="gerr">{error}</p>}

        {result && (<>
          <pre id="gout">{result.markdown}</pre>
          <button className="btn-w2" onClick={() => copy('snippet', result.markdown)}>{copied === 'snippet' ? 'Copied ✓' : 'Copy snippet'}</button>
          {result.token && (<>
            <p className="gtoken">Your private stats token (shown once, keep it safe):</p>
            <pre id="gout">{result.token}</pre>
            <button className="btn-w2" onClick={() => copy('token', result.token)}>{copied === 'token' ? 'Copied ✓' : 'Copy token'}</button>
          </>)}
        </>)}

        <small>Login only reads your public GitHub profile. GitHub proxies README images, so the log shows approximate details like time, country, referrer and device, not who the visitor is.</small>
      </div>
    </section>
  );
}

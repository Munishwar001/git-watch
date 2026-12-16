'use client';

import { useEffect, useRef, useState } from 'react';
import { LOGIN_URL, logout, useAuth } from '../lib/auth.js';

const GithubMark = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true" style={{ marginRight: '.7rem' }}>
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.71 1.22 1.87.87 2.33.66.07-.52.28-.87.5-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
  </svg>
);

// Nav button: "Login with GitHub", or an avatar chip that opens a small account menu (with Sign out).
export default function AuthNav() {
  const user = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close the menu on outside click or Escape.
  useEffect(() => {
    if (!open) return;
    const onClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (user) {
    return (
      <div className="acct" ref={ref}>
        <button
          className="btn-o"
          style={{ gap: '.8rem' }}
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {user.avatar && <img src={user.avatar} alt="" width="22" height="22" style={{ borderRadius: '50%' }} />}
          @{user.login}
          <svg className="caret" viewBox="0 0 10 6" width="10" height="6" aria-hidden="true">
            <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </button>
        {open && (
          <div className="acct-menu" role="menu">
            <button role="menuitem" onClick={logout}>Sign out</button>
          </div>
        )}
      </div>
    );
  }
  return <a className="btn-o" href={LOGIN_URL}><GithubMark />Login with GitHub</a>;
}

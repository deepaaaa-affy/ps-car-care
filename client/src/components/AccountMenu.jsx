import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Same person, same colour every time (picked from the site palette)
const COLOURS = [
  ['#7a2e2a', '#f8f1de'],
  ['#2f5d46', '#f8f1de'],
  ['#d9a441', '#2a2622'],
  ['#6c9bb0', '#2a2622'],
  ['#3a3632', '#f8f1de'],
];
const colourFor = (s = '') => COLOURS[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % COLOURS.length];
const initial = (u) => (u.name || u.email || '?').trim()[0].toUpperCase();

export function Avatar({ user, size = 34 }) {
  const [bg, fg] = colourFor(user.email);
  return (
    <span className="avatar" style={{ width: size, height: size, background: bg, color: fg, fontSize: size * 0.46 }} aria-hidden="true">
      {initial(user)}
    </span>
  );
}

// The round letter button in the header. Opens a small panel: who is logged in, their bookings or admin panel, log out.
export default function AccountMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const btn = useRef(null);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => {
      if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    box.current?.querySelector('.acc-pop a, .acc-pop button')?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!user) return null;
  const admin = user.role === 'admin';

  const doLogout = async () => {
    setOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <div className="acc" ref={box}>
      <button ref={btn} type="button" className="acc-btn" aria-haspopup="true" aria-expanded={open}
        aria-label={`Account: ${user.name || user.email}`} title={`${user.name}\n${user.email}`} onClick={() => setOpen(!open)}>
        <Avatar user={user} />
      </button>

      {open && (
        <div className="acc-pop ticket" role="dialog" aria-label="Your account">
          <div className="acc-who">
            <Avatar user={user} size={52} />
            <div>
              <b>{user.name}</b>
              <div className="acc-mail">{user.email}</div>
              <span className="pill acc-role">{admin ? 'Staff admin' : 'Customer'}</span>
            </div>
          </div>
          <div className="acc-links">
            {admin ? (
              <Link to="/admin">Admin panel</Link>
            ) : (
              <>
                <Link to="/account">My bookings</Link>
                <Link to="/book">Book a new appointment</Link>
              </>
            )}
            {pathname.startsWith('/admin') && <Link to="/">View website</Link>}
          </div>
          <button type="button" className="btn alt acc-out" onClick={doLogout}>Log out</button>
        </div>
      )}
    </div>
  );
}

// Short "Logged in as …" message after logging in. Goes away by itself.
export function LoginToast() {
  const { notice, clearNotice } = useAuth();
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(clearNotice, 3800);
    return () => clearTimeout(t);
  }, [notice]);
  if (!notice) return null;
  return (
    <div className="toast" role="status" aria-live="polite">
      <span className="toast-tick" aria-hidden="true" />
      <span>{notice}</span>
      <button type="button" aria-label="Close" onClick={clearNotice}>×</button>
    </div>
  );
}

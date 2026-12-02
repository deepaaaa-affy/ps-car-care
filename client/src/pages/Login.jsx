import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import GoogleButton from '../components/GoogleButton';

// What the server offers (Google client ID, whether email codes work). Fetched once per page load.
let optionsReq;
const loadOptions = () => (optionsReq ||= api('/auth/options').catch(() => { optionsReq = null; return {}; }));

// Log in (customers and staff) / sign up (customers only).
// Shown as a pop-up over the home page: PublicLayout renders it on /login and /signup.
// Customers can use Google, a one-time email code, or a password. Staff always use email + password.
export default function Login({ mode = 'login' }) {
  const { login, signup, loginWithGoogle, requestCode, verifyCode } = useAuth();
  const navigate = useNavigate();
  const loc = useLocation();
  const cardRef = useRef(null);
  const [opts, setOpts] = useState(null);
  const [method, setMethod] = useState('password'); // 'password' | 'code'
  const [f, setF] = useState({ name: '', email: '', password: '', code: '' });
  const [codeSentTo, setCodeSentTo] = useState('');
  const [info, setInfo] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const isSignup = mode === 'signup';
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => { loadOptions().then(setOpts); }, []);

  // Back one step, or home if the pop-up was opened directly
  const close = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/', { replace: true }));
  const closeRef = useRef(close);
  closeRef.current = close;

  // Lock page scroll, close on Escape, and give focus back when the pop-up goes away
  useEffect(() => {
    const prevFocus = document.activeElement;
    const { overflow, paddingRight } = document.body.style;
    const bar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    if (bar > 0) document.body.style.paddingRight = bar + 'px';
    const onKey = (e) => { if (e.key === 'Escape') closeRef.current(); };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      document.removeEventListener('keydown', onKey);
      if (prevFocus?.isConnected) prevFocus.focus?.({ preventScroll: true });
    };
  }, []);

  // Reset when switching between log in and sign up, or between password and code
  useEffect(() => {
    setErr('');
    setInfo('');
    setCodeSentTo('');
    cardRef.current?.querySelector('form input')?.focus();
  }, [isSignup, method]);

  // Keep Tab inside the pop-up
  function trapTab(e) {
    if (e.key !== 'Tab') return;
    const items = [...cardRef.current.querySelectorAll('a[href],button:not(:disabled),input:not(:disabled),iframe')];
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  const done = (u) => navigate(u.role === 'admin' ? '/admin' : loc.state?.from || '/account', { replace: true });

  async function run(fn) {
    setErr('');
    setInfo('');
    setBusy(true);
    try {
      await fn();
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setBusy(false);
    }
  }

  const submitPassword = (e) => {
    e.preventDefault();
    run(async () => done(isSignup ? await signup(f.name, f.email, f.password) : await login(f.email, f.password)));
  };

  const sendCode = (e) => {
    e?.preventDefault();
    run(async () => {
      const r = await requestCode(f.email);
      setCodeSentTo(f.email.trim().toLowerCase());
      setF((x) => ({ ...x, code: '' }));
      setInfo(r.newAccount ? "No account with this email yet: entering the code will create one." : '');
      setTimeout(() => cardRef.current?.querySelector('input[name="code"]')?.focus(), 0);
    });
  };

  const submitCode = (e) => {
    e.preventDefault();
    run(async () => done(await verifyCode(codeSentTo, f.code, f.name)));
  };

  const onGoogle = (credential) => run(async () => done(await loginWithGoogle(credential)));

  const showCode = !!opts?.emailCode;
  const showGoogle = !!opts?.googleClientId;

  return (
    <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="ticket modal-card" ref={cardRef} role="dialog" aria-modal="true" aria-labelledby="login-title" onKeyDown={trapTab}>
        <button type="button" className="modal-x" aria-label="Close" onClick={close}>×</button>
        <h2 id="login-title">{isSignup ? 'Create your account' : 'Log in'}</h2>

        {showCode && (
          <div className="tabs" role="tablist" aria-label="How to log in">
            <button type="button" role="tab" aria-selected={method === 'password'} className={method === 'password' ? 'on' : ''} onClick={() => setMethod('password')}>
              Password
            </button>
            <button type="button" role="tab" aria-selected={method === 'code'} className={method === 'code' ? 'on' : ''} onClick={() => setMethod('code')}>
              Email me a code
            </button>
          </div>
        )}

        {method === 'password' || !showCode ? (
          <form onSubmit={submitPassword}>
            {isSignup && (
              <label>Full name<input className="f" value={f.name} onChange={set('name')} required autoComplete="name" /></label>
            )}
            <label>Email<input className="f" type="email" value={f.email} onChange={set('email')} required autoComplete="email" /></label>
            <label>Password<input className="f" type="password" value={f.password} onChange={set('password')} required minLength={isSignup ? 8 : 1} autoComplete={isSignup ? 'new-password' : 'current-password'} /></label>
            {isSignup && <p className="small" style={{ marginTop: -4 }}>At least 8 characters.</p>}
            {err && <p className="err" role="alert">{err}</p>}
            <button className="btn wide" disabled={busy}>{busy ? 'Please wait…' : isSignup ? 'Sign up' : 'Log in'}</button>
          </form>
        ) : !codeSentTo ? (
          <form onSubmit={sendCode}>
            {isSignup && (
              <label>Full name<input className="f" value={f.name} onChange={set('name')} required autoComplete="name" /></label>
            )}
            <label>Email<input className="f" type="email" value={f.email} onChange={set('email')} required autoComplete="email" /></label>
            <p className="small" style={{ marginTop: -4 }}>We'll email you a 6-digit code. No password needed.</p>
            {err && <p className="err" role="alert">{err}</p>}
            <button className="btn wide" disabled={busy}>{busy ? 'Sending…' : 'Send code'}</button>
          </form>
        ) : (
          <form onSubmit={submitCode}>
            <p style={{ marginTop: 0 }}>We sent a code to <b>{codeSentTo}</b>. It expires in 10 minutes.</p>
            {info && <p className="small">{info}</p>}
            {info && !isSignup && (
              <label>Your name<input className="f" value={f.name} onChange={set('name')} autoComplete="name" placeholder="So the shop knows who's booking" /></label>
            )}
            <label>
              6-digit code
              <input
                className="f code-input"
                name="code"
                value={f.code}
                onChange={(e) => setF({ ...f, code: e.target.value.replace(/\D/g, '').slice(0, 6) })}
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="\d{6}"
                required
              />
            </label>
            {err && <p className="err" role="alert">{err}</p>}
            <button className="btn" disabled={busy || f.code.length !== 6}>{busy ? 'Checking…' : isSignup ? 'Create account' : 'Log in'}</button>{' '}
            <button type="button" className="btn alt" disabled={busy} onClick={() => sendCode()}>Resend</button>
            <p className="small" style={{ marginBottom: 0 }}>
              <button type="button" className="linkish" onClick={() => setCodeSentTo('')}>Use a different email</button>
            </p>
          </form>
        )}

        {showGoogle && (
          <>
            <div className="or"><span>or continue with</span></div>
            <div className="auth-social">
              <GoogleButton
                clientId={opts.googleClientId}
                text={isSignup ? 'signup_with' : 'signin_with'}
                onCredential={onGoogle}
              />
              <p className="small">
                No Google account?{' '}
                <a href="https://accounts.google.com/signup" target="_blank" rel="noopener noreferrer">Create one</a>
                , then come back and continue with Google.
              </p>
            </div>
          </>
        )}

        <div className="auth-foot small">
          <p>
            {isSignup ? 'Already have an account?' : 'New here?'}{' '}
            <Link to={isSignup ? '/login' : '/signup'} state={loc.state} replace>{isSignup ? 'Log in' : 'Create an account'}</Link>
          </p>
          {!isSignup && <p>Staff: log in with your email and password.</p>}
          <p><Link to="/privacy">How we use your information</Link></p>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';

// Google's own "Sign in with Google" button (Google Identity Services). Loads Google's script once.
let gsi;
function loadGoogle() {
  if (window.google?.accounts?.id) return Promise.resolve();
  gsi ||= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = resolve;
    s.onerror = () => { gsi = null; reject(new Error('Could not load Google sign-in')); };
    document.head.appendChild(s);
  });
  return gsi;
}

// text: 'signin_with' ("Sign in with Google") or 'signup_with' ("Sign up with Google")
export default function GoogleButton({ clientId, text = 'signin_with', onCredential, onError }) {
  const box = useRef(null);
  const cb = useRef(onCredential);
  cb.current = onCredential;
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    loadGoogle()
      .then(() => {
        if (!live || !box.current) return;
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (r) => cb.current(r.credential),
          ux_mode: 'popup',
          cancel_on_tap_outside: true,
        });
        box.current.innerHTML = '';
        // The site follows the system's dark mode, so match Google's button to it
        const dark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
        window.google.accounts.id.renderButton(box.current, {
          type: 'standard',
          theme: dark ? 'filled_black' : 'outline',
          size: 'large',
          shape: 'rectangular',
          text,
          logo_alignment: 'center',
          width: Math.min(400, Math.max(200, box.current.clientWidth - 4 || 320)), // fill the frame (minus its 2px padding)
        });
      })
      .catch((e) => { setFailed(true); onError?.(e.message); });
    return () => { live = false; };
  }, [clientId, text]);

  if (failed) return null;
  return <div ref={box} className="gbtn" />;
}

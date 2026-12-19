'use client';
import {useEffect, useRef, useState} from 'react';
import Checkpoint from '../_checkpoints/Checkpoint';

export default function VerifyEmail() {
  const token = useRef('');
  const [mode, setMode] = useState('loading');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (location.hash) {
      token.current = new URLSearchParams(location.hash.slice(1)).get('token');
      history.replaceState(history.state, '', location.pathname);
    }
    setMode(token.current ? 'verify' : 'resend');
  }, []);

  const verify = mode === 'verify';
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const email = new FormData(event.currentTarget).get('email');
    setBusy(true);
    setError('');
    try {
      const response = await fetch(verify ? '/auth/verify-email' : '/auth/resend-verification', {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify(verify ? {token: token.current} : {email}),
        signal: AbortSignal.timeout(20000)
      });
      if (response.ok) {
        token.current = '';
        setMode(verify ? 'done' : 'sent');
      } else if (verify && response.status === 400) {
        setError('That link expired or was already used. Log in or request a new link.');
        setMode('resend');
      } else {
        setError(response.status === 429 ? 'Too many requests. Wait a minute and try again.' : 'Check your details and try again.');
      }
    } catch {
      setError('Could not reach ForgePods. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return <Checkpoint scene="mail" title={mode === 'done' ? 'Email verified' : mode === 'sent' ? 'Check your inbox' : 'Verify your email'}
    description={verify ? 'Confirm only if you created this ForgePods account.' : mode === 'sent' ? 'If your account needs verification, check your inbox and spam folder. Allow two minutes between requests.' : mode === 'done' ? 'You can now log in and create a Forge.' : 'Request a new verification link. Links expire after 20 minutes.'}>
    {(verify || mode === 'resend') && <form className="cp-form" onSubmit={submit}>
      {!verify && <label>Email<input name="email" type="email" autoComplete="email" maxLength={254} required/></label>}
      {error && <p role="alert">{error}</p>}
      <button disabled={busy}>{busy ? 'Please wait…' : verify ? 'Verify email' : 'Send verification link'}</button>
    </form>}
    <div className="cp-actions"><a href="/login">Log in</a><a href="/support">Get help</a></div>
  </Checkpoint>;
}

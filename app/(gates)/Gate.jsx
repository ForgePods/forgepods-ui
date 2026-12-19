'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import Room from './Room';
import './gates.css';

const messages = {
  400: 'Check your details and try again.',
  401: 'The email or password didn’t match. Please try again.',
  403: 'This site’s address is not accepted by the account service.',
  409: 'That username or email is already in use.',
  429: 'Too many attempts. Give the gate a moment before trying again.'
};
const serviceError = 'The account service is unavailable. Please try again later.';

export default function Gate({ signup = false }) {
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [created, setCreated] = useState(false);
  const [error, setError] = useState('');
  const [typing, setTyping] = useState('');
  const idleTimer = useRef(null);
  const submitLock = useRef(false);
  const actionRequest = useRef(null);
  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    let mounted = true;
    fetch('/auth/me', { cache: 'no-store', signal: controller.signal })
      .then(res => { if (mounted && res.ok) setSignedIn(true); })
      .catch(() => {})
      .finally(() => { clearTimeout(timeout); if (mounted) setChecking(false); });
    return () => {
      mounted = false;
      controller.abort();
      clearTimeout(timeout);
      clearTimeout(idleTimer.current);
      actionRequest.current?.abort();
    };
  }, []);

  function write(event) {
    setTyping(event.target.name);
    clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => setTyping(''), 750);
    setError('');
  }

  async function submit(event) {
    event.preventDefault();
    if (submitLock.current || checking) return;
    submitLock.current = true;
    const form = event.currentTarget;
    const action = signedIn ? 'logout' : signup ? 'register' : 'login';
    const body = signedIn ? {} : Object.fromEntries(new FormData(form));
    setBusy(true);
    setTyping('');
    setError('');
    const controller = new AbortController();
    actionRequest.current = controller;
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch('/auth/' + action, {
        method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body), signal: controller.signal
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        setError(data.code === 'VERIFY_EMAIL' ? data.error : messages[response.status] || serviceError);
        return;
      }
      form.reset();
      if (action === 'register') setCreated(true);
      else setSignedIn(action === 'login');
    } catch {
      setError(controller.signal.aborted ? 'The request was interrupted. Check your connection and try logging in again.' : serviceError);
    } finally {
      clearTimeout(timeout);
      submitLock.current = false;
      setBusy(false);
    }
  }

  const room = signup ? 'Registration desk' : 'Security hub';
  const success = signedIn || created;
  const line = busy ? (signedIn ? 'Closing your session.' : signup ? 'Let me stamp that application.' : 'Checking your credentials at the gate.')
    : signedIn ? 'You’re cleared. Welcome back, traveler.'
    : created ? 'Check your inbox to finish registration.'
    : error ? 'Hold here a moment. Check the message on your form.'
    : typing ? (signup ? 'Steady pen, Pip. I’ll stamp the ledger when you’re ready.' : typing === 'email' ? 'Hold still, Pip. I’m lining up the scanner.' : 'One last sweep. Submit when you’re ready.')
    : signup ? 'Pull up a chair, traveler. Let’s get your name in the ledger.' : 'Step into the scanner, Pip. I’ll check your pass at the gate.';

  return <main className={'gate-page ' + (signup ? 'registry' : 'security')}>
    <header className="top flex items-center justify-between">
      <Link href="/" className="brand"><img src="/pod.svg" alt=""/>ForgePods</Link>
      <Link href="/lobby" className="guide-btn">Return to lobby</Link>
    </header>
    <div className="gate-content">
      <div className="gate-heading"><span className="eyebrow">THE FORGE LOBBY / {signup?'REGISTER GATE':'LOGIN GATE'}</span><h1>{room}<em>.</em></h1></div>
      <div className="gate-layout">
        <Room signup={signup} active={!!typing} busy={busy} success={success} line={line}/>
        <section className="gate-card" aria-labelledby="account-title">
          <h2 id="account-title">{signedIn ? 'Access granted' : created ? 'Check your inbox' : signup ? 'Sign up' : 'Log in'}</h2>
          {created ? <><p>Verify your email using the link we sent. It expires in 20 minutes. Check your spam folder too.</p><Link className="gate-submit" href="/login">Go to login gate</Link></> :
            <form onSubmit={submit} onInput={write}>
              {signedIn ? <p>You’re signed in to ForgePods.</p> : <>
                {signup && <label>Username<input name="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="next" autoComplete="username" minLength={3} maxLength={32} pattern="[a-zA-Z0-9_]{3,32}" required aria-describedby="username-help"/><small id="username-help">3–32 letters, numbers or underscores.</small></label>}
                <label>Email<input name="email" type="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="next" autoComplete={signup?'email':'username'} maxLength={254} required/></label>
                <label>Password<input name="password" type="password" enterKeyHint="go" autoComplete={signup?'new-password':'current-password'} minLength={signup?12:1} maxLength={128} required aria-describedby={signup?'password-help':undefined}/>{signup && <small id="password-help">Use at least 12 characters.</small>}</label>
              </>}
              {error && <p role="alert" className="gate-error">{error}</p>}
              <button className="gate-submit" disabled={busy || checking}>{checking?'Checking session…':busy?'Please wait…':signedIn?'Sign out':signup?'Create account':'Log in'}</button>
            </form>}
          {(created || (!signedIn && !signup)) && <Link className="lobby-link" href="/verify-email">Resend verification email</Link>}
          {signup && !success && <p className="gate-switch">By signing up you agree to the <Link href="/terms">Terms</Link>. Read our <Link href="/privacy">Privacy Policy</Link>.</p>}
          {!success && !signup && <Link className="lobby-link" href="/forgot-password">Forgot password?</Link>}
          {!success && <p className="gate-switch">{signup?'Already registered?':'New to ForgePods?'} <Link href={signup?'/login':'/signup'}>{signup?'Log in':'Sign up'}</Link></p>}
          {signedIn && <Link href="/dashboard" className="gate-submit">Enter Circuit Yard</Link>}
        </section>
      </div>
    </div>
  </main>;
}

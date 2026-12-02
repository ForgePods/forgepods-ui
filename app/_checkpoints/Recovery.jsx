'use client';
import {useEffect,useRef,useState} from 'react';
import Checkpoint from './Checkpoint';

export default function Recovery({reset=false}){
  const token=useRef(''), sending=useRef(false);
  const [link,setLink]=useState('checking'),[done,setDone]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
  useEffect(()=>{
    if(!reset)return;
    // Keep the bearer secret in memory. Strict Mode may run this effect twice.
    const value=new URLSearchParams(location.hash.slice(1)).get('token');
    if(value!==null)token.current=value;
    if(location.hash)window.history.replaceState(window.history.state,'',location.pathname+location.search);
    setLink(/^[a-f\d-]{36}\.[\w-]{43}$/.test(token.current)?'ready':'invalid');
  },[reset]);
  async function submit(event){
    event.preventDefault();
    if(sending.current)return;
    const form=event.currentTarget,data=new FormData(form);
    if(reset&&data.get('password')!==data.get('confirmation')){setError('The passwords don’t match. Enter the same password in both fields.');form.elements.confirmation.focus();return;}
    sending.current=true;setBusy(true);setError('');
    try{
      const res=await fetch('/auth/'+(reset?'reset-password':'forgot-password'),{
        method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},
        body:JSON.stringify(reset?{password:data.get('password'),token:token.current}:{email:data.get('email')}),
        signal:AbortSignal.timeout(20000)
      });
      if(!res.ok){
        if(reset&&res.status===400){token.current='';setLink('invalid');return;}
        const wait=Number(res.headers.get('Retry-After'));
        setError(res.status===429?'Too many attempts. '+(wait>0?'Try again in '+wait+' seconds.':'Wait a moment and try again.'):res.status===400?'Check your email address.':'The recovery service is unavailable. Try again later.');return;
      }
      form.reset();token.current='';setDone(true);
    }catch{setError('Couldn’t reach the recovery service. Please try again.');}
    finally{sending.current=false;setBusy(false);}
  }
  const invalid=reset&&link==='invalid';
  const title=reset?(done?'New key ready':invalid?'Link unavailable':'Choose a new password'):(done?'Check your inbox':'Forgot your password?');
  const description=reset?(done?'Your password has changed. Log in with your new password.':invalid?'Open the full link from the latest recovery email, or request a fresh one.':'Use a new password of at least 12 characters for your ForgePods account.'):
    (done?'If that email belongs to a ForgePods account, a one-time link will arrive shortly. It expires in 20 minutes.':'Give Pip your account email and the post will send a password reset link.');
  return <Checkpoint scene={reset?'key':'mail'} title={title} description={description}>
    {!done&&!invalid&&(!reset||link==='ready')&&<form className="cp-form" onSubmit={submit}>
      {reset?<><label>New password<input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required/></label>
      <label>Confirm new password<input name="confirmation" type="password" autoComplete="new-password" minLength={12} maxLength={128} required/></label></>:
      <label>Email<input name="email" type="email" maxLength={254} autoComplete="email" autoCapitalize="none" spellCheck={false} required/></label>}
      {error&&<p role="alert">{error}</p>}<button disabled={busy}>{busy?'Please wait…':reset?'Save new password':'Send reset link'}</button>
    </form>}
    <div className="cp-actions">{invalid&&<a className="cp-primary" href="/forgot-password">Request a new link</a>}
    <a className={done&&reset?'cp-primary':''} href="/login">{done&&reset?'Log in':'Back to login'}</a>
    {!reset&&done&&<button className="cp-secondary" onClick={()=>setDone(false)}>Use another email</button>}</div>
  </Checkpoint>;
}

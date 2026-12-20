'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import './yard.css';
import World from './World';
import Player from './Player';
import {CardPress,ForgeFiles,FittingMirror} from './RoomActivities';
import {outfits} from './yard-map';
import {companionIds} from './Player';



const pathFor=id=>'/forges/'+encodeURIComponent(id);
const stateOf=f=>f.status==='active'?(f.workspace?.status||'stopped'):f.status;
const savingFailed=f=>f?.workspace?.desired_state==='stopped'&&f.workspace.status==='error';
const changing=f=>f.status==='error'||savingFailed(f)||['starting','stopping','creating','deleting'].includes(stateOf(f));
async function api(path,options={}){
  const res=await fetch(path,{cache:'no-store',credentials:'same-origin',...options});
  const body=await res.json().catch(()=>({}));
  if(!res.ok){
    const error=new Error(body.error || (res.status===401?'Log in to use your desks.':'The workshop service is unavailable.'));
    error.status=res.status;
    error.retry=Math.max(0,Number(res.headers.get('Retry-After'))||0)*1000;
    throw error;
  }
  return body;
}
function Dialog({title,close,children,cinematic=false}){
  const ref=useRef(null);
  useEffect(()=>{const dialog=ref.current;dialog.showModal();return ()=>dialog.close();},[]);
  return <dialog className={'loft-dialog'+(cinematic?' editor-boot':'')} ref={ref} aria-labelledby="loft-dialog-title" onCancel={e=>{e.preventDefault();close();}}>
    <div className="dialog-head"><h2 id="loft-dialog-title">{title}</h2><button onClick={close} aria-label="Close dialog">×</button></div>{children}
  </dialog>;
}
export default function Yard(){
  const [access,setAccess]=useState('loading'),[epoch,refresh]=useState(0),[user,setUser]=useState(null);
  const [admin,setAdmin]=useState(false);
  const [character,setCharacter]=useState('pip');
  const [desks,setDesks]=useState([]),[wing,setWing]=useState(0),[selected,select]=useState(null),[modal,setModal]=useState('');
  const [templates,setTemplates]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  const [launch,setLaunch]=useState(null),[message,say]=useState(''),[visitor,setVisitor]=useState({username:'Pip',outfit:'scout'});
  const pending=useRef(false),creation=useRef(null),lifecycle=useRef(null);
  const selectedForge=desks.find(f=>f.id===selected);
  const player={...(user||visitor),character};
  function clearPrivate(){
    setAdmin(false);setUser(null);setDesks([]);setWing(0);select(null);setLaunch(null);setModal('');setTemplates(null);
  }
  function fail(e){
    if(e.status===401){clearPrivate();setAccess('guest');}
    else setError(e.message||'The workshop service is unavailable.');
  }
  useEffect(()=>{
    const ctrl=new AbortController();lifecycle.current=ctrl;
    try{const saved=localStorage.getItem('forgepods-yard-character');if(companionIds.includes(saved))setCharacter(saved);}catch{}
    try{const v=JSON.parse(localStorage.getItem('forgepods-yard-visitor'));if(v&&Object.hasOwn(outfits,v.outfit)&&typeof v.username==='string')setVisitor(v);}catch{}
    return ()=>ctrl.abort();
  },[]);
  useEffect(()=>{
    const ctrl=new AbortController();
    let timer;
    async function load(first){
      if(document.hidden && !first){timer=setTimeout(()=>load(false),5000);return;}
      try{
        const items=[];let cursor=null;
        do{
          const result=await api('/forges?limit=100'+(cursor?'&cursor='+encodeURIComponent(cursor):''),{signal:ctrl.signal});
          if(first&&!cursor){
            const profile=result.user || (await api('/auth/me',{signal:ctrl.signal})).user;
            if(ctrl.signal.aborted)return;
            setAdmin(result.admin===true);setUser(profile);
          }
          items.push(...result.forges);cursor=result.nextCursor;
        }while(cursor&&!ctrl.signal.aborted);
        if(ctrl.signal.aborted)return;
        setDesks(items);setAccess('member');
        setWing(w=>Math.min(w,Math.floor((Math.max(1,...items.map(f=>f.station))-1)/10)));
        if(items.some(changing))timer=setTimeout(()=>load(false),4000);
      }catch(e){
        if(ctrl.signal.aborted)return;
        if(e.status===401){clearPrivate();setAccess('guest');return;}
        if(first){setAccess('offline');setDesks([]);setUser(null);setWing(0);}
        fail(e);
        if(e.retry || !first)timer=setTimeout(()=>load(first),Math.max(8000,e.retry||0));
      }
    }
    load(true);
    return ()=>{ctrl.abort();clearTimeout(timer);};
  },[epoch]);
  useEffect(()=>{
    if(!['create','catalog'].includes(modal)||access!=='member'||templates)return;
    const ctrl=new AbortController();
    api('/templates',{signal:ctrl.signal}).then(r=>setTemplates(r.templates)).catch(e=>{if(!ctrl.signal.aborted)fail(e);});
    return ()=>ctrl.abort();
  },[modal,templates,access]);
  const [fitting,setFitting]=useState('scout');
  const [draft,setDraft]=useState(''),[starter,setStarter]=useState(''),[trial,setTrial]=useState(null),[receipt,setReceipt]=useState(null);
  useEffect(()=>{setDraft('');setStarter('');setReceipt(null);setTemplates(null);setTrial(null);},[user?.id]);
  function place(id,outfit){
    setError('');
    if(id==='shop'){setModal('shop');return;}
    if(outfit)setFitting(outfit);
    if(id==='mirror')setFitting(trial||player.outfit||'scout');
    setModal(id);
  }
  function useDesk(index){
    setError('');
    const station=wing*10+index+1;
    const f=desks.find(d=>d.station===station);select(f?.id||null);
    if(f?.status==='active'&&!['stopping','starting','error'].includes(f.workspace?.status)){
      say('Seated at '+f.name+'.');setLaunch({id:f.id,name:f.name,phase:'Connecting to your workspace…'});
    }else{setModal(f?'desk':'wreck');}
  }
  async function action(fn){
    if(pending.current)return;
    pending.current=true;setBusy(true);setError('');
    try{await fn();}catch(e){if(!lifecycle.current?.signal.aborted){fail(e);setLaunch(null);}}
    finally{pending.current=false;setBusy(false);}
  }
  function edit(event){
    event.preventDefault();const form=new FormData(event.currentTarget),mode=modal;
    action(async()=>{
      const name=String(form.get('name')||'').trim();
      if(mode!=='delete'&&!name)throw new Error('Enter a name for this Forge.');
      if(mode==='create'){
        const body=JSON.stringify({name,templateId:form.get('templateId')});
        if(creation.current?.body!==body)creation.current={body,key:crypto.randomUUID()};
        const result=await api('/forges',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':creation.current.key},body});
        setReceipt(result.forge);setDraft('');setStarter('');creation.current=null;setWing(Math.floor((result.forge.station-1)/10));setDesks(items=>[...items.filter(f=>f.id!==result.forge.id),result.forge]);say('Desktop '+result.forge.station+' restored for '+result.forge.name+'.');
      }else{
        await api(pathFor(selected),mode==='delete'?{method:'DELETE'}:{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({name})});
        say(mode==='delete'?'Workspace cleanup requested.':'Forge renamed.');
      }
      setModal(mode==='create'?'receipt':'');refresh(v=>v+1);
    });
  }
  useEffect(()=>{
    if(!launch)return;
    const ctrl=new AbortController();let timer;
    const deadline=setTimeout(()=>{
      ctrl.abort();
      clearTimeout(timer);
      setLaunch(null);
      setError('Startup is taking longer than expected. Check this desk again or stop the workspace.');
      setModal('desk');
      refresh(v=>v+1);
    },180000);
    const base=pathFor(launch.id)+'/workspace';
    async function request(start){
      try{
        if(document.hidden&&!start){timer=setTimeout(()=>request(false),2500);return;}
        const w=await api(base+(start?'/start':''),{method:start?'POST':'GET',signal:ctrl.signal});
        if(ctrl.signal.aborted)return;
        if(w.status==='ready'&&w.editorUrl===base+'/access/editor'){window.location.assign(w.editorUrl);return;}
        if(w.status==='error')throw new Error('We couldn’t start this workspace. Try opening it again or contact support.');
        if(!['starting','pending','running'].includes(w.status))throw new Error('Workspace is '+w.status+'. Return to the desk to try again.');
        timer=setTimeout(()=>request(false),2500);
      }catch(e){
        if(ctrl.signal.aborted)return;
        if(!start&&e.retry){timer=setTimeout(()=>request(false),e.retry);return;}
        setLaunch(null);
        if(e.status!==401)setModal('desk');
        fail(e);refresh(v=>v+1);
      }
    }
    timer=setTimeout(()=>request(true),matchMedia('(prefers-reduced-motion: reduce)').matches?0:320);
    return ()=>{ctrl.abort();clearTimeout(timer);clearTimeout(deadline);};
  },[launch]);
  function stop(){action(async()=>{await api(pathFor(selected)+'/workspace/stop',{method:'POST'});say('Stop requested. ForgePods will finish saving your files.');refresh(v=>v+1);});}
  const connected=access==='member';
  function dismiss(){if(!busy){setModal('');setError('');}}
  function reconnect(){setError('');refresh(v=>v+1);}
  const wingCount=Math.ceil(Math.max(1,...desks.map(f=>f.station))/10);
  const slots=Array.from({length:10},(_,i)=>desks.find(f=>f.station===wing*10+i+1));
  function savePlayer(changes){
    action(async()=>{
      if(connected){const {user:updated}=await api('/auth/me',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(changes)});setUser(updated);}
      else{
        const updated={...visitor,...changes};setVisitor(updated);
        try{localStorage.setItem('forgepods-yard-visitor',JSON.stringify(updated));}catch{}
      }
      if(changes.outfit)setTrial(null);
      say(changes.outfit?'Pip changed into the '+changes.outfit+' outfit.':'Player card updated.');setModal('');
    });
  }
  function chooseCharacter(id){
    if(!companionIds.includes(id))return;
    setCharacter(id);
    try{localStorage.setItem('forgepods-yard-character',id);}catch{}
    say('Your companion is now the '+id+'.');setModal('');
  }
  const title={shop:'Companion shop',draft:'Writing table',catalog:'Starter catalog',files:'Forge filing cabinet',press:'Player card press',mirror:'Runway mirror',swatches:'Tailor’s swatch book',receipt:'Registration receipt',create:'Forge registration',office:'Records office',wardrobe:'Changing room',desk:'Workstation',wreck:'Damaged workstation',rename:'Rename Forge',delete:'Delete Forge?'};
  return <main className="yard">
    <World forges={slots} wing={wing} wings={wingCount} onWing={setWing} onPlace={place} onDesk={useDesk} seated={!!launch} blocked={!!modal||!!launch} outfit={player.outfit} trial={trial} character={character} onLeaveStudio={()=>setTrial(null)} playerName={player.username} message={error&&!modal&&access==='member'?error:message} access={access} onReconnect={reconnect}/>
    {modal&&<Dialog title={title[modal]} close={dismiss}>
      {modal==='shop'?<><div className="companion-shop-intro"><p>Choose who you play as in Circuit Yard.</p><small>CHARACTER SELECTION · SAVED ON THIS DEVICE</small></div><div className="companion-shop-grid">{[['cat','Mallow','Quiet paws, curious eyes.'],['dog','Rook','Always ready to roam.'],['bear','Bruno','A gentle workshop giant.'],['hen','Pipkin','Small steps, big ideas.']].map(([id,name,tagline])=><article className="companion-card" data-selected={character===id} key={id}><div className={'companion-display display-'+id}><Player character={id} facing="south"/></div><h3>{name}</h3><p>{id[0].toUpperCase()+id.slice(1)}</p><button aria-pressed={character===id} onClick={()=>chooseCharacter(id)}>{character===id?'Currently exploring':'Choose companion'}</button></article>)}</div><p className="shop-coming-soon">Items and subscriptions · Coming later</p></>
      :modal==='draft'?<form onSubmit={e=>{e.preventDefault();say('Application saved. Take it to Mara at the desk.');dismiss();}}>
        <div className="permit-sheet"><small>CIRCUIT YARD · APPLICATION</small><label>Proposed Forge name<input required maxLength={100} value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Name your project"/></label><p>{starter?'Starter selected from the shelf.':'Choose a starter at the shelf or with Mara.'}</p></div>
        <button className="yard-primary">Fold application</button></form>
      :modal==='catalog'?<><p>Pick a starter to attach to your application.</p>
        {connected&&templates?.map(t=><button key={t.id} className="catalog-entry" onClick={()=>{setStarter(t.id);say(t.name+' attached. Visit Mara to register.');dismiss();}}><strong>{t.name}</strong><small>{t.language}</small><span>{t.description}</span></button>)}
        {connected&&templates?.length===0&&<p>No starters are available.</p>}{connected&&!templates&&!error&&<p>Opening the catalog…</p>}
        {!connected&&<p>The starter catalog opens when the service is connected and you are signed in. You can still draft a name at the writing table.</p>}</>
      :modal==='receipt'&&receipt?<div className="permit-sheet"><small>REGISTERED · CIRCUIT YARD</small><h3>{receipt.name}</h3><p>Desktop {receipt.station} is assigned to this Forge.</p><button className="yard-primary" onClick={dismiss}>Pocket receipt</button></div>
      :modal==='files'?<ForgeFiles forges={desks} connected={connected} open={id=>{select(id);setModal('desk');}}/>
      :modal==='press'?<CardPress player={player} connected={connected}/>
      :modal==='mirror'?<FittingMirror look={fitting} player={player} choose={setFitting} busy={busy||access==='loading'} wear={()=>fitting===player.outfit?(setTrial(null),dismiss()):savePlayer({outfit:fitting})}/>
      :modal==='swatches'?<><p>Pick a fabric to walk the runway. Visit the mirror to turn Pip, change the lighting, or keep the look.</p><div className="fabric-colors">{Object.entries(outfits).map(([id,[name,color]])=><button key={id} onClick={()=>{setTrial(id);say('Trying '+name+'. Visit the runway mirror to keep it.');dismiss();}}><i style={{background:color}}/>{name}</button>)}</div></>
      :modal==='create'?<form onSubmit={e=>{if(connected)edit(e);else e.preventDefault();}}>
        <div className="yard-clerk"><img src="/guard.svg" alt="Registrar Mara"/><p>“Pick a starter and give your Forge a name. I’ll get its desktop running.”</p></div>
        <label>Forge name<input name="name" maxLength={100} required value={draft} onChange={e=>setDraft(e.target.value)} placeholder="My first Forge"/></label>
        <label>Starter template<select name="templateId" required disabled={!connected} value={starter} onChange={e=>setStarter(e.target.value)}><option value="" disabled>{!connected?'Connect to load templates':templates===null?'Loading templates…':templates.length?'Choose a starter':'No templates available'}</option>{templates?.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
        {connected?<button className="yard-primary" disabled={busy||!templates?.length}>{busy?'Repairing desktop…':'Register Forge & restore desktop'}</button>:<div className="yard-actions">{access==='offline'?<><p>The registry is offline. Reconnect to register a Forge.</p><button type="button" onClick={reconnect}>Reconnect</button></>:<Link href="/login">Log in to register</Link>}</div>}
      </form>:modal==='office'?<>
        {connected&&admin&&<Link className="yard-primary" href="/admin">Admin dashboard</Link>}
        <div className="yard-pass"><Player character={character} outfit={player.outfit}/><div><small>{connected?'FORGEPODS PLAYER CARD':'VISITOR CARD · THIS DEVICE'}</small><h3>{player.username}</h3>{user&&<p>{user.email}</p>}</div></div>
        <form onSubmit={e=>{e.preventDefault();savePlayer({username:new FormData(e.currentTarget).get('username').trim()});}}><label>Player name<input name="username" defaultValue={player.username} minLength={3} maxLength={32} pattern="[A-Za-z0-9_]{3,32}" title="3–32 letters, numbers or underscores" required/></label><button className="yard-primary" disabled={busy||access==='loading'}>Update card</button></form>
        {desks.length>0&&<details className="yard-records"><summary>Manage saved Forges</summary>{desks.map(f=><button key={f.id} onClick={()=>{select(f.id);setModal('desk');}}>{f.station} · {f.name}</button>)}</details>}
      </>:modal==='wardrobe'?<>
        <div className="fitting-mirror"><Player character={character} outfit={fitting}/></div><h3>{outfits[fitting][0]}</h3>
        <button onClick={()=>{setTrial(fitting);say('Trying '+outfits[fitting][0]+'. Visit the runway mirror or another outfit stand.');dismiss();}}>Try on the runway</button>
        <p>{player.outfit===fitting?'Pip is wearing this outfit.':connected?'Try this look on your player card.':'This visitor outfit is saved on this device.'}</p>
        <button className="yard-primary" disabled={busy||access==='loading'} onClick={()=>player.outfit===fitting?dismiss():savePlayer({outfit:fitting})}>{player.outfit===fitting?'Back to the studio':'Wear this outfit'}</button>
      </>:modal==='wreck'?<p>The screen is cracked and the chair has tipped over. Visit Mara at registration to restore a desktop for a new Forge.</p>:modal==='desk'?<>
        <p>{selectedForge?.name} · {selectedForge?stateOf(selectedForge):'Unavailable'}</p>
        {selectedForge?.status==='error'&&<p role="alert">We couldn't prepare this Forge. We'll retry automatically. <Link href="/support">Get help</Link></p>}
        {savingFailed(selectedForge)&&<p role="alert">We couldn't finish saving. Your workspace storage is being kept while we retry. Please don’t delete this Forge. <Link href="/support">Get help</Link></p>}
        {selectedForge?.workspace?.status==='stopping'&&<p role="status">Saving files before closing your workspace…</p>}
        {selectedForge&&<div className="yard-actions">
          <button disabled={busy||savingFailed(selectedForge)||selectedForge.status!=='active'||stateOf(selectedForge)==='stopping'} onClick={()=>{setModal('');setLaunch({id:selected,name:selectedForge.name,phase:'Connecting to your workspace…'});}}>Open editor</button>
          {stateOf(selectedForge)==='ready'&&<a href={pathFor(selected)+'/workspace/access/preview'}>Live preview</a>}
          {selectedForge.status==='active'&&!['stopped','stopping'].includes(stateOf(selectedForge))&&<button disabled={busy} onClick={stop}>{savingFailed(selectedForge)?'Retry save':'Stop workspace'}</button>}
          <button disabled={selectedForge.status==='deleting'} onClick={()=>setModal('rename')}>Rename</button><button disabled={savingFailed(selectedForge)||['stopping','deleting'].includes(stateOf(selectedForge))} onClick={()=>setModal('delete')}>Delete</button>
        </div>}</>:<form onSubmit={edit}>{modal==='rename'?<label>Forge name<input name="name" required maxLength={100} defaultValue={selectedForge?.name}/></label>:<p>Delete {selectedForge?.name} and its saved files? This cannot be undone.</p>}<button className="yard-primary" disabled={busy}>{modal==='delete'?'Delete Forge':'Save name'}</button></form>}
      {error&&<p role="alert">{error}</p>}
    </Dialog>}
    {launch&&<Dialog cinematic title="Opening your editor" close={()=>{setLaunch(null);refresh(v=>v+1);}}><img className="boot-desk" src="/yard/online.svg" alt=""/><p role="status">{launch.name} · {launch.phase}</p><button disabled={busy} onClick={()=>{setLaunch(null);setModal('desk');refresh(v=>v+1);}}>View workspace status</button></Dialog>}
  </main>;
}

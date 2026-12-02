'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Panel from './Panel';

const sites = {
  board:{x:129,y:222,label:'Noticeboard',symbol:'▤'},
  login:{x:247,y:219,label:'Login gate',symbol:'◇'},
  register:{x:467,y:219,label:'Register gate',symbol:'✧'}
};
const keys = {ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0],ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1]};
const nearest = p => Object.entries(sites).find(([,s])=>Math.hypot(s.x-p.x,s.y-p.y)<28)?.[0];
function Icon({type}) {
  const paths = {
    sound:'M3 10h4l5-4v12l-5-4H3z M16 8q5 4 0 8 M19 5q8 7 0 14',
    mute:'M3 10h4l5-4v12l-5-4H3z M17 9l5 6m0-6-5 6',
    book:'M3 5q5-2 9 1 4-3 9-1v14q-6-2-9 1-4-3-9-1z M12 6v14',
    pin:'M18 9c0 5-6 11-6 11S6 14 6 9a6 6 0 0 1 12 0z M12 8v3',
    flag:'M5 21V3m1 1h13l-3 4 3 4H6',
    pad:'M6 7h12l3 10-2 2-5-4h-4l-5 4-2-2z M8 9v5m-2-3h5m5-1h1m1 3h1'
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round"><path d={paths[type]}/></svg>;
}
export default function Lobby() {
  const router = useRouter();
  const hero = useRef(null), viewport = useRef(null), world = useRef(null);
  const position = useRef({x:351,y:258}), target=useRef(null), held=useRef(new Set()), frame=useRef(0);
  const engine=useRef(null), audio=useRef(null), enabled=useRef(false), modal=useRef(null);
  const [panel,setPanel]=useState(null),[sound,setSound]=useState(false),[read,setRead]=useState(false);
  function note(freq=510) {
    const ctx=audio.current;
    if (!enabled.current || !ctx || ctx.state!=='running') return;
    const osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.type='sine';osc.frequency.setValueAtTime(freq,ctx.currentTime);gain.gain.setValueAtTime(.035,ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.25);osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.26);
  }
  async function toggleSound() {
    if (!enabled.current) {
      try { audio.current ||= new AudioContext(); await audio.current.resume(); } catch { return; }
    }
    enabled.current=!enabled.current;setSound(enabled.current);note();
  }
  function open(place) {
    target.current=null;held.current.clear();modal.current=place;setPanel(place);note(660);
    if(place==='board')setRead(true);
  }
  const gate = panel === 'login' || panel === 'register';
  useEffect(() => {
    if (!gate) return;
    const path = panel === 'login' ? '/login' : '/signup';
    router.prefetch(path);
    const delay = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450;
    const timer = setTimeout(() => router.push(path), delay);
    return () => clearTimeout(timer);
  }, [gate, panel, router]);
  function dismiss(){modal.current=null;setPanel(null);world.current?.focus({preventScroll:true});}
  function travel(key) {
    dismiss();target.current={...sites[key],arrival:key};engine.current?.();
  }
  useEffect(()=>{
    const view=viewport.current, map=world.current, sprite=hero.current;
    let last=0;
    function camera(x, initial=false) {
      if(view.scrollWidth<=view.clientWidth)return;
      const px=x/720*map.clientWidth,rel=px-view.scrollLeft;
      if(initial) { view.scrollLeft=px-view.clientWidth/2; return; }
      const margin=Math.min(view.clientWidth * .32,135);
      if(rel<margin)view.scrollLeft=px-margin;
      if(rel>view.clientWidth-margin)view.scrollLeft=px-view.clientWidth+margin;
    }
    const resize = new ResizeObserver(() => camera(position.current.x,true));
    resize.observe(view);
    camera(position.current.x,true);
    function tick(now) {
      frame.current=0;
      const dt=last?Math.min(.05,(now-last)/1000):.016;last=now;
      const p=position.current,t=target.current;let dx=0,dy=0,moving=false;
      for(const key of held.current){dx+=keys[key][0];dy+=keys[key][1];}
      if(t){dx=t.x-p.x;dy=t.y-p.y;}
      const dist=Math.hypot(dx,dy),step=dt*95;
      if(!modal.current && dist>.01){
        const k=(t?Math.min(step,dist):step)/dist;
        p.x=Math.max(80,Math.min(630,p.x+dx*k));p.y=Math.max(216,Math.min(303,p.y+dy*k));
        if(Math.abs(dx)>.1)sprite.style.setProperty('--face',dx<0?'-1':'1');
        sprite.style.left=p.x/720*100+'%';sprite.style.top=p.y/320*100+'%';camera(p.x);moving=true;
      }
      if (!t && dy < 0 && p.y <= 216) {
        const gate = ['login', 'register'].find(key => Math.abs(sites[key].x - p.x) <= 9);
        if (gate) open(gate);
      }
      if(t && dist<=step){target.current=null;if(t.arrival)open(t.arrival);}
      sprite.dataset.walk=String(moving);
      if(!modal.current && (held.current.size || target.current))frame.current=requestAnimationFrame(tick);
      else {last=0;sprite.dataset.walk='false';}
    }
    function start(){if(!frame.current)frame.current=requestAnimationFrame(tick);}
    engine.current=start;
    function down(e) {
      if(modal.current || e.ctrlKey || e.metaKey || e.altKey || (e.target instanceof HTMLElement && e.target.closest('input,textarea,select')))return;
      if(Object.hasOwn(keys,e.key)){e.preventDefault();held.current.add(e.key);target.current=null;start();}
      if(e.key.toLowerCase()==='e' && !e.repeat){const site=nearest(position.current);if(site)open(site);}
    }
    function up(e){held.current.delete(e.key);}
    function stop(){held.current.clear();target.current=null;}
    window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',stop);
    return ()=>{resize.disconnect();cancelAnimationFrame(frame.current);frame.current=0;window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',stop);engine.current=null;};
  },[]);
  function walk(e){
    const r=world.current.getBoundingClientRect(), y=(e.clientY-r.top)/r.height*320;
    if(y<212)return;
    target.current={x:Math.min(630,Math.max(80,(e.clientX-r.left)/r.width*720)),y:Math.min(303,Math.max(216,y))};engine.current?.();
  }
  return <main className="shell">
    <header className="top flex items-center justify-between">
      <a href="/" className="brand"><img src="/pod.svg" alt=""/>ForgePods</a>
      <nav className="flex items-center gap-3" aria-label="Lobby tools"><button className="icon-btn" onClick={toggleSound} aria-label={sound?'Mute sound effects':'Enable sound effects'} aria-pressed={sound}><Icon type={sound?'sound':'mute'}/></button><button className="guide-btn" onClick={()=>open('guide')}><Icon type="book"/>Field guide</button></nav>
    </header>
    <section className="arena" aria-labelledby="lobby-title">
      <div className="scene-head"><span className="eyebrow location"><Icon type="pin"/>STARTING ZONE</span><h1 id="lobby-title">The Forge Lobby<span>.</span></h1><p>Your browser-based coding adventure starts here.</p></div>
      <div className="pan" ref={viewport}><div className="world" ref={world} onClick={walk} tabIndex={0} aria-label="Playable lobby. Move with arrow keys or WASD. Press E near a destination.">
        {Object.entries(sites).map(([id,s])=><button key={id} className={'spot '+id} style={{left:s.x/720*100+'%',top:(id==='board'?176:153)/320*100+'%'}} onClick={e=>{e.stopPropagation();travel(id)}}><span className="sign"><b>{s.symbol}</b>{s.label}</span><i/></button>)}
        <div ref={hero} className="pip"><span className="you">YOU</span><div className="shadow"/><img src="/pip.svg" draggable="false" alt="Pip, your pink pixel adventurer"/></div>
      </div></div>
      <span className="map-caption"><i/> Lobby clearing</span>
    </section>
    <footer className="hud"><div className="quest"><span className="quest-icon"><Icon type="flag"/></span><div><span className="eyebrow">{read?'QUEST UPDATED':'FIRST QUEST'}</span><h2>{read?'Choose a gate':'Explore the lobby'}</h2><p>{read?'Visit a gate to create an account or log in.':'Meet the noticeboard, then choose a gate to enter.'}</p></div></div>
      <nav className="travel-dock" aria-label="Walk Pip to a destination">
        <span className="eyebrow">WALK TO</span>
        <div className="travel-options">{Object.entries(sites).map(([id,site]) =>
          <button key={id} onClick={()=>travel(id)}>
            <img src={'/location-'+id+'.png'} alt="" width="66" height="52"/>
            <span>{site.label}</span>
          </button>
        )}</div>
      </nav>
      <div className="controls"><span className="eyebrow"><Icon type="pad"/> CONTROLS</span><div><span><kbd>WASD</kbd> Move</span><span><kbd>E</kbd> Interact</span><span className="tap">or click a location</span></div></div>
    </footer>
    {gate && <div className="gate-transition" role="status"><img src="/pod.svg" alt=""/>{panel === "login" ? "Entering security hub…" : "Entering registry…"}<i/></div>}
    {panel && !gate && <Panel key={panel} place={panel} dismiss={dismiss} visit={travel}/>}
  </main>;
}

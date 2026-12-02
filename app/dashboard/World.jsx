'use client';
import {useCallback,useEffect,useLayoutEffect,useRef,useState} from 'react';
import Link from 'next/link';
import Player from './Player';
import Headphones,{HeadsetPixels} from './Headphones';
import {bays,services,shop,interiors,canWalk,roomEntry,roomExit,route,snap,STEP,WIDTH,HEIGHT} from './yard-map';

const bridge={west:{x:720,y:270},east:{x:810,y:270}};
const lightSwitch={id:'lights',x:672,y:288};
const lamps=[92,676].flatMap(x=>[185,280,386].map(y=>[x,y-15])).concat([[786,200],[786,260],[786,314]]);
const rack={id:'headphones',x:108,y:390};
const spawn={x:384,y:276};
const sceneWidth=room=>room?768:WIDTH;
const dir={ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]};
export default function World({forges,wing,wings,onWing,onPlace,onDesk,blocked,seated,outfit,trial,character,onLeaveStudio,message,access,playerName,onReconnect}){
  const cam=useRef(null),map=useRef(null),coords=useRef(spawn),steps=useRef([]),after=useRef(null),held=useRef(null),wake=useRef(null);
  const [point,setPoint]=useState(spawn),[facing,face]=useState('north'),[moving,setMoving]=useState(false),[guide,setGuide]=useState(false);
  const [room,setRoom]=useState(null),[crossing,setCrossing]=useState(false);
  const [night,setNight]=useState(false);
  useEffect(()=>{
    try{setNight(localStorage.getItem('forgepods-yard-light')==='night');}catch{}
  },[]);
  const [wearing,setWearing]=useState(false),[picker,setPicker]=useState(false),[returning,setReturning]=useState(false);
  const returningRef=useRef(false);
  const farBank=point.x>=bridge.east.x;
  const reveal=Math.max(0,Math.min(1,(point.x-bridge.west.x)/(bridge.east.x-bridge.west.x)));
  function crossBridge(){
    visit(farBank?bridge.west:bridge.east);
  }
  const pos=(x,y)=>({left:x/sceneWidth(room)*100+'%',top:y/HEIGHT*100+'%'});
  const roomRef=useRef(null),inDoor=useRef(false),curtain=useRef(null),alive=useRef(true),recenter=useRef(null);
  const latest=useRef(null);latest.current={onPlace,onDesk,onLeaveStudio,blocked:blocked||picker,night,wearing};
  const enterRoom=useCallback(async destination=>{
    if(inDoor.current||latest.current.blocked)return;
    const previous=roomRef.current;
    if(destination===previous)return;
    inDoor.current=true;setCrossing(true);setGuide(false);
    steps.current=[];after.current=null;held.current=null;setMoving(false);
    const veil=curtain.current;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    async function fade(from,to,duration){
      const animation=veil.animate([{opacity:from},{opacity:to}],{duration:reduced?0:duration,easing:'ease-in-out'});
      try{await animation.finished;}catch{}
      veil.style.opacity=String(to);
    }
    const img=new Image();img.src=destination?'/yard/interior-'+destination+'.png':'/yard/campus.png';
    try{
      await Promise.all([img.decode(),fade(0,1,180)]);
      if(!alive.current)return;
      const door=services.find(s=>s.id===previous);
      const arrival=destination?roomEntry:{x:door.x,y:162};
      if(previous==='wardrobe')latest.current.onLeaveStudio();
      roomRef.current=destination;coords.current=arrival;
      setRoom(destination);setPoint(arrival);face(destination?'north':'south');
      await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
      if(!alive.current)return;
      recenter.current?.(arrival,true);
      map.current.focus({preventScroll:true});
    }catch{if(alive.current)map.current.focus({preventScroll:true});}
    finally{
      if(alive.current){await fade(1,0,240);inDoor.current=false;if(alive.current)setCrossing(false);}
    }
  },[]);
  const interact=useCallback(target=>{
    if(typeof target==='number')latest.current.onDesk(target);
    else if(target==='headphones'){
      if(latest.current.wearing){setWearing(false);returningRef.current=false;setReturning(false);}
      else setPicker(true);
    }
    else if(target==='rack-exit'){
      void enterRoom(null).then(()=>{
        if(!alive.current)return;
        if(!roomRef.current)latest.current.visit(rack,rack.id);
        else {returningRef.current=false;setReturning(false);}
      });
    }
    else if(target==='lights'){
      const next=!latest.current.night;
      setNight(next);
      try{localStorage.setItem('forgepods-yard-light',next?'night':'day');}catch{}
    }
    else if(target==='exit')void enterRoom(null);
    else if(target==='shop')latest.current.onPlace('shop');
    else if(roomRef.current)latest.current.onPlace(target.id,target.outfit);
    else void enterRoom(target);
  },[enterRoom]);
  const visit=useCallback((p,id)=>{
    if(latest.current.blocked||inDoor.current||(returningRef.current&&id!==rack.id&&id!=='rack-exit'))return;
    setGuide(false);map.current.focus({preventScroll:true});held.current=null;
    const path=route(coords.current,p,roomRef.current);
    if(!path.length&&(coords.current.x!==snap(p.x)||coords.current.y!==snap(p.y)))return;
    steps.current=path;
    after.current=id!==undefined?()=>{face('north');interact(id);}:null;
    wake.current?.();
    if(!path.length){const done=after.current;after.current=null;done?.();}
  },[interact]);
  latest.current.visit=visit;
  function returnHeadphones(){
    if(blocked||inDoor.current||returningRef.current)return;
    returningRef.current=true;setReturning(true);
    if(roomRef.current)visit(roomExit,'rack-exit');
    else visit(rack,rack.id);
  }
  useEffect(()=>{
    alive.current=true;
    for(const id of Object.keys(interiors)){const img=new Image();img.src='/yard/interior-'+id+'.png';}
    const viewport=cam.current,grid=map.current;
    function camera(p,center=false){
      const x=p.x/sceneWidth(roomRef.current)*grid.clientWidth,y=p.y/HEIGHT*grid.clientHeight;
      if(!roomRef.current && p.x>=bridge.west.x){
        // Keep the bridge entrance at the same screen position until the player steps onto it.
        const progress=Math.min(1,(p.x-bridge.west.x)/(bridge.east.x-bridge.west.x));
        const rightEdge=(768+progress*(WIDTH-768))/WIDTH*grid.clientWidth;
        viewport.scrollLeft=rightEdge-viewport.clientWidth;
      }
      for(const [pixel,size,scroll,dimension] of [[x,viewport.clientWidth,'scrollLeft','width'],[y,viewport.clientHeight,'scrollTop','height']]){
        if(dimension==='width'&&!roomRef.current&&p.x>=bridge.west.x)continue;
        const margin=size*(dimension==='height'?.30:.27),offset=pixel-viewport[scroll];
        if(center)viewport[scroll]=pixel-size/2;
        else if(offset<margin)viewport[scroll]=pixel-margin;
        else if(offset>size-margin)viewport[scroll]=pixel-size+margin;
      }
    }
    recenter.current=camera;
    const obs=new ResizeObserver(()=>camera(coords.current,true));obs.observe(viewport);
    let frame=0,last=0,active=true;
    function tick(t){
      frame=0;
      if(t-last>=42){
        last=t;let next;
        if(!latest.current.blocked&&!inDoor.current){
          if(held.current){const [dx,dy]=dir[held.current];const p={x:coords.current.x+dx*STEP,y:coords.current.y+dy*STEP};if(canWalk(roomRef.current,p.x,p.y))next=p;}
          else next=steps.current.shift();
        }
        if(next){const dx=next.x-coords.current.x,dy=next.y-coords.current.y;face(dx?(dx>0?'east':'west'):(dy>0?'south':'north'));coords.current=next;setPoint(next);setMoving(true);camera(next);
          if(held.current){
            const door=!roomRef.current&&services.find(s=>Math.abs(next.x-s.x)<=12&&next.y===144);
            if(door&&dy<0)void enterRoom(door.id);
            if(roomRef.current&&dy>0&&next.y===roomExit.y&&Math.abs(next.x-roomExit.x)<=18)void enterRoom(null);
          }
        }
        else{setMoving(false);if(!latest.current.blocked&&after.current){const done=after.current;after.current=null;done();}if(!held.current||latest.current.blocked)return;}
      }
      if(active)frame=requestAnimationFrame(tick);
    }
    wake.current=()=>{if(!frame)frame=requestAnimationFrame(tick);};
    const release=e=>{if(held.current===e.key)held.current=null;};
    const stop=()=>{held.current=null;if(!returningRef.current){steps.current=[];after.current=null;}};
    window.addEventListener('keyup',release);window.addEventListener('blur',stop);
    return ()=>{active=false;alive.current=false;wake.current=null;cancelAnimationFrame(frame);obs.disconnect();window.removeEventListener('keyup',release);window.removeEventListener('blur',stop);};
  },[]);
  useLayoutEffect(()=>{if(!room && point.x>=bridge.west.x)recenter.current?.(point);},[room,point]);
  function key(e){
    if(blocked||picker||returningRef.current||inDoor.current||e.ctrlKey||e.metaKey||e.altKey)return;
    if(dir[e.key]){e.preventDefault();held.current=e.key;after.current=null;steps.current=[];wake.current?.();}
    else if(e.key.toLowerCase()==='e'&&!e.repeat){
      const stops=room?[...interiors[room].stations.map(s=>({...s,id:s})),roomExit]:[rack,lightSwitch,...services.map(p=>({...p,id:p.id})),{...shop.stand,id:shop.id},...bays.map((p,i)=>({...p,y:snap(p.y+22),id:i}))];
      const nearest=stops.sort((a,b)=>Math.hypot(a.x-point.x,a.y-point.y)-Math.hypot(b.x-point.x,b.y-point.y))[0];
      if(Math.hypot(nearest.x-point.x,nearest.y-point.y)<32)visit(nearest,nearest.id);
    }
  }
  function approachDoor(s){visit({x:s.x,y:144},s.id);}
  const online=forges.filter(Boolean).length;
  return <section className="yard-screen" data-night={night} aria-label={room?interiors[room].name:"Circuit Yard game arena"}>
    <div className="yard-camera" ref={cam}><div className={room?"":"yard-window"} style={room?undefined:{"--visible-fraction":(768+reveal*(WIDTH-768))/WIDTH}}><div className={"yard-ground"+(room?" inside-room":"")+(crossing?" in-doorway":"")} style={room?{backgroundImage:"url(/yard/interior-"+room+".png)"}:undefined} ref={map} tabIndex={0} autoFocus aria-label="Walk with WASD or arrows. Press E near a counter or desk." onKeyDown={key} onClick={e=>{
      if(e.target!==map.current)return;const r=map.current.getBoundingClientRect();const p={x:snap((e.clientX-r.left)/r.width*sceneWidth(room)),y:snap((e.clientY-r.top)/r.height*HEIGHT)};if(canWalk(roomRef.current,p.x,p.y))visit(p);
    }}>
      <div className="night-wash" aria-hidden="true"/>
      {!room&&<button className="headphone-rack" data-empty={wearing} style={pos(rack.x,rack.y-5)} onClick={()=>wearing?returnHeadphones():visit(rack,rack.id)} aria-label={wearing?'Return headphones to rack':'Pick up yard headphones'}><svg viewBox="0 0 24 26" aria-hidden="true" shapeRendering="crispEdges"><path fill="#433e40" d="M10 5h4v16h5v3H5v-3h5z"/><path fill="#b79269" d="M11 5h2v16h-2zM6 22h12v1H6z"/>{!wearing&&<HeadsetPixels/>}</svg></button>}
      {!room&&lamps.map(([x,y])=><i key={x+','+y} className="street-glow" aria-hidden="true" style={pos(x,y)}/>)}
      {!room&&<button className="light-switch" style={pos(676,280)} aria-label="Toggle night lighting" aria-pressed={night} onClick={()=>visit(lightSwitch,'lights')}><span aria-hidden="true">{night?'☾':'☀'}</span></button>}
      {!room&&<button className="shop-fingerpost" style={pos(705,247)} onClick={crossBridge} aria-label={farBank?'Cross back to the yard':'Cross the bridge toward the shop'}>Shop →</button>}
      {!room&&services.map((s,i)=><button className={'yard-building service-'+s.id} key={s.id} style={pos(s.x,129)} onClick={()=>approachDoor(s)}><span className="yard-sign">{s.name}</span>{i<2?<img src="/guard.svg" alt=""/>:<span className="hanger" aria-hidden="true">♢</span>}</button>)}
      {!room&&<button className="yard-bridge" style={pos(759,268)} onClick={crossBridge} aria-label={farBank?"Cross bridge back to the yard":"Cross the east bridge"}/>}
      {!room&&farBank&&<button className="yard-shop" style={pos(shop.x,shop.y)} onClick={()=>visit(shop.stand,shop.id)} aria-label="Visit the companion shop"><span>Companion shop</span></button>}
      {!room&&bays.map((b,i)=>{const f=forges[i];return <button key={i} className={'yard-workstation '+(f?'restored':'wreck')} style={pos(b.x,b.y)} onClick={()=>visit({x:b.x,y:snap(b.y+22)},i)} aria-label={'Station '+(wing*10+i+1)+': '+(f?.name||'broken desktop')}><img src={f?'/yard/online.svg':'/yard/wreck.svg'} alt=""/><span><b>{String(wing*10+i+1).padStart(2,'0')}</b>{f&&f.name}</span></button>;})}
      {room&&<>
        <div className={'room-atmosphere '+room} aria-hidden="true"><i/><i/><i/></div>
        {interiors[room].stations.map(st=><button key={st.outfit||st.id} className={'room-station '+(st.outfit?'clothes-stand':st.id==='office'||st.id==='create'?'staff-counter':'prop-station')} style={pos(st.x,st.y-18)} onClick={()=>visit(st,st)}>{(st.id==='office'||st.id==='create')&&<img src="/guard.svg" alt=""/>}<span>{st.label}</span></button>)}
        <button className="room-leave" style={pos(roomExit.x,roomExit.y)} onClick={()=>visit(roomExit,'exit')}>Exit to yard</button>
      </>}
      <div className={'yard-player'+(moving?' walking':'')+(seated?' seated':'')} style={pos(point.x,point.y)} aria-label={playerName}><Player facing={facing} outfit={room==='wardrobe'&&trial?trial:outfit} character={character} headphones={wearing}/></div>
    </div></div></div>
    <header className="yard-zone"><img src="/pod.svg" alt=""/><div><small>FORGEPODS</small><h1>{room?interiors[room].name:"Circuit Yard"}</h1></div></header>
    <nav className="yard-tools" aria-label="Travel"><button disabled={returning} onClick={()=>setGuide(!guide)} aria-expanded={guide}>Map</button>{room?<button onClick={()=>visit(roomExit,'exit')}>Exit</button>:<Link href="/lobby">Lobby</Link>}</nav>
    {guide&&<div className="yard-index"><strong>Walk to</strong>{room?interiors[room].stations.map(s=><button key={s.outfit||s.id} onClick={()=>visit(s,s)}>{s.label}</button>):<>{services.map(s=><button key={s.id} onClick={()=>approachDoor(s)}>{s.name}</button>)}<button onClick={()=>visit(lightSwitch,'lights')}>Streetlight switch</button><button onClick={()=>wearing?returnHeadphones():visit(rack,rack.id)}>Headphone rack</button><button onClick={crossBridge}>{farBank?"Return across bridge":"East bridge"}</button></>}{!room&&wings>1&&<label>Yard <select value={wing} onChange={e=>{held.current=null;steps.current=[];after.current=null;onWing(Number(e.target.value));setGuide(false);}}>{Array.from({length:wings},(_,i)=><option value={i} key={i}>{i+1}</option>)}</select></label>}</div>}
    <Headphones picker={picker} setPicker={setPicker} wearing={wearing} setWearing={setWearing} returning={returning} onReturn={returnHeadphones} onClose={()=>map.current?.focus({preventScroll:true})}/>
    <aside className="yard-hint"><span className="yard-lamp"/> <div><small>{room?'INSIDE CIRCUIT YARD':online+' / 10 RESTORED'}{!room&&wings>1?' · YARD '+(wing+1):''}</small><p role="status">{message||interiors[room]?.hint||'Visit registration to bring a desktop back to life.'}</p></div>{!room&&access==='offline'&&<button onClick={onReconnect}>Reconnect</button>}</aside>
    <div className="yard-curtain" ref={curtain} aria-hidden="true"/>
  </section>;
}

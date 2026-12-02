'use client';
import {useRef,useState} from 'react';
import Player from './Player';
import {outfits} from './yard-map';

export function ForgeFiles({forges,connected,open}){
  const [query,setQuery]=useState('');
  const filtered=forges.filter(f=>(f.name+' '+f.station+' '+(f.template?.name||'')).toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>a.station-b.station);
  return <div className="archive-drawer"><label>Find a file<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Forge, template or desk number"/></label>
    <p role="status">{!connected?'Sign in to search your Forge files.':filtered.length===0?(forges.length?'No matching file.':'Your first registered Forge will appear here.'):filtered.length+' matching '+(filtered.length===1?'file':'files')}</p>
    {filtered.map(f=><button key={f.id} onClick={()=>open(f.id)}><b>{String(f.station).padStart(2,'0')}</b><span>{f.name}<small>{f.template?.name} · {f.workspace?.status||f.status}</small></span></button>)}</div>;
}
export function CardPress({player,connected}){
  const svg=useRef(null),[stamped,stamp]=useState(false);
  function download(){
    const data=new XMLSerializer().serializeToString(svg.current);
    const url=URL.createObjectURL(new Blob([data],{type:'image/svg+xml'}));
    const a=document.createElement('a');a.href=url;a.download='circuit-yard-player-card.svg';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <><svg className="issued-pass" ref={svg} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 138" role="img" aria-label={'Circuit Yard pass for '+player.username}>
    <rect width="320" height="138" fill="#ded9b9"/><rect x="5" y="5" width="310" height="128" fill="none" stroke="#566e68" strokeWidth="2"/>
    <rect x="13" y="14" width="294" height="24" fill="#365952"/><text x="23" y="31" fontFamily="monospace" fontSize="13" fill="#fff4d6">CIRCUIT YARD / {connected?'PLAYER':'VISITOR'} PASS</text>
    <svg x="16" y="46" width="54" height="64" viewBox="0 0 24 26"><Player character={player.character} outfit={player.outfit}/></svg>
    <text x="80" y="66" fontFamily="monospace" fontSize={player.username.length>17?9:14} fill="#263d39">{player.username}</text>
    <text x="80" y="88" fontFamily="monospace" fontSize="11" fill="#42564e">{outfits[player.outfit||'scout']?.[0]} uniform</text>
    {stamped&&<g transform="translate(253 103) rotate(-9)"><rect x="-41" y="-12" width="83" height="23" fill="none" stroke="#94574c" strokeWidth="2"/><text textAnchor="middle" y="4" fontFamily="monospace" fontSize="12" fill="#94574c">YARD SEAL</text></g>}
  </svg><button className="yard-primary" onClick={stamped?download:()=>stamp(true)}>{stamped?'Download your player card':'Pull the stamp lever'}</button></>;
}
export function FittingMirror({look,player,choose,wear,busy}){
  const [turn,rotate]=useState(0),[light,setLight]=useState('day');
  return <><div className={'fitting-mirror tall-mirror '+light}><Player character={player.character} outfit={look} facing={['south','east','north','west'][turn]}/></div>
    <div className="mirror-controls"><button onClick={()=>rotate(n=>(n+1)%4)}>Turn around</button><button onClick={()=>setLight(l=>l==='day'?'evening':'day')}>{light==='day'?'Evening light':'Daylight'}</button></div>
    <div className="fabric-colors">{Object.entries(outfits).map(([id,[name,color]])=><button key={id} aria-pressed={look===id} onClick={()=>choose(id)}><i style={{background:color}}/>{name}</button>)}</div>
    <button className="yard-primary" disabled={busy} onClick={wear}>{look===player.outfit?'Keep current outfit':'Wear '+outfits[look][0]}</button></>;
}

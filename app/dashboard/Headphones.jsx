import {useEffect,useRef,useState} from 'react';

const tracks={'pip-patrol':'Pip Patrol','neon-sprint':'Neon Sprint','moon-garden':'Moon Garden'};

export function HeadsetPixels(){
  return <g className="headset-pixels"><path fill="#28283b" d="M3 6h2V3h3V1h9v2h3v3h2v10h-6V8h3V6h-2V4H8v2H6v2h2v8H2V8h1z"/><path fill="#c1c6ee" d="M6 4h2V2h9v2h2v2h-2V4H8v2H6z"/><path fill="#98e9d6" d="M3 9h4v5H3zm14 0h4v5h-4z"/></g>;
}

export default function Headphones({picker,setPicker,wearing,setWearing,returning,onReturn,onClose}){
  const audio=useRef(null),dialog=useRef(null);
  const [track,setTrack]=useState('pip-patrol'),[error,setError]=useState('');
  useEffect(()=>{
    if(picker){setError('');dialog.current.showModal();}
    else dialog.current.close();
  },[picker]);
  useEffect(()=>{if(returning)audio.current.pause();},[returning]);
  function choose(id){
    const el=audio.current;
    if(el.dataset.track!==id){el.src='/music/'+id+'.wav';el.dataset.track=id;}
    el.volume=.36;
    setError('');
    el.play().then(()=>{
      if(el.paused)return;
      setTrack(id);setWearing(true);setPicker(false);onClose();
    }).catch(err=>{if(err.name!=='AbortError')setError('Couldn’t play that track. Choose a track to try again.');});
  }
  return <>
    <audio loop preload="none" ref={audio}/>
    {wearing&&<div className="headphone-controls">
      <button disabled={returning} onClick={()=>setPicker(true)} aria-label="Change headphone music">♫ {tracks[track]}</button>
      <button disabled={returning} onClick={onReturn}>{returning?'Returning…':'Mute & return'}</button>
    </div>}
    <dialog ref={dialog} aria-labelledby="yard-headphones-title" onCancel={e=>{e.preventDefault();setPicker(false);onClose();}}>
      <div className="dialog-head"><h2 id="yard-headphones-title">Yard headphones</h2><button aria-label="Close music selection" onClick={()=>{setPicker(false);onClose();}}>×</button></div>
      <p>Choose a track to wear the headphones.</p>
      <div className="yard-tracks">{Object.entries(tracks).map(([id,name])=><button key={id} aria-pressed={wearing&&track===id} onClick={()=>choose(id)}>♫ {name}</button>)}</div>
      {error&&<p role="alert">{error}</p>}
    </dialog>
  </>;
}

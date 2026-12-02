'use client';

import { useEffect, useRef, useState } from 'react';

const tracks = {
  'pip-patrol': 'Pip Patrol',
  'neon-sprint': 'Neon Sprint',
  'moon-garden': 'Moon Garden',
  'ember-engine': 'Ember Engine'
};
const preferenceKey = 'forgepods.expedition-music';

function remember(track, muted) {
  try { localStorage.setItem(preferenceKey, JSON.stringify({track, muted})); } catch {}
}

export default function ExpeditionMusic() {
  const audio = useRef(null);
  const player = useRef(null);
  const [track, setTrack] = useState('pip-patrol');
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);

  function play() {
    const el = audio.current;
    setError(false);
    el.play().catch(err => {
      if (audio.current === el && err.name !== 'AbortError' && err.name !== 'NotAllowedError') setError(true);
    });
  }

  useEffect(() => {
    const el = audio.current;
    let saved;
    try { saved = JSON.parse(localStorage.getItem(preferenceKey)); } catch {}
    const initialTrack = Object.hasOwn(tracks, saved?.track) ? saved.track : 'pip-patrol';
    setTrack(initialTrack);
    el.src = '/music/' + initialTrack + '.wav';
    el.volume = .36;
    el.muted = saved?.muted === true;
    if (!el.muted) play();
    function startOnGesture(event) {
      if (el.muted || !el.paused || player.current?.contains(event.target)) return;
      if (event.type === 'keydown' && (event.repeat || event.ctrlKey || event.metaKey || event.altKey)) return;
      play();
    }
    document.addEventListener('click', startOnGesture);
    document.addEventListener('keydown', startOnGesture);
    return () => {
      document.removeEventListener('click', startOnGesture);
      document.removeEventListener('keydown', startOnGesture);
      el.pause();
    };
  }, []);

  function toggle() {
    const el = audio.current;
    const mute = !el.paused && !el.muted;
    el.muted = mute;
    remember(track, mute);
    if (mute) el.pause();
    else play();
  }

  function selectTrack(event) {
    const next = event.target.value;
    const el = audio.current;
    setTrack(next);
    setError(false);
    el.src = '/music/' + next + '.wav';
    remember(next, el.muted);
    if (!el.muted) play();
  }

  return <div className="exp-music" ref={player} role="group" aria-label="Expedition music">
    <audio ref={audio} loop preload="none" onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEmptied={()=>setPlaying(false)} onError={()=>setError(true)}/>
    <button type="button" onClick={toggle} aria-label={playing ? 'Mute music' : 'Play music'} title={playing ? 'Mute music' : 'Play music'}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 9h4l5-4v14l-5-4H3z"/>{playing ? <path d="M15 8q4 4 0 8m3-11q7 7 0 14"/> : <path d="m16 9 5 6m0-6-5 6"/>}</svg>
    </button>
    <select aria-label="Background music track" value={track} onChange={selectTrack}>{Object.entries(tracks).map(([id,name])=><option key={id} value={id}>{name}</option>)}</select>
    {error && <small role="status">Audio unavailable</small>}
  </div>;
}

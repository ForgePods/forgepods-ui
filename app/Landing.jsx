'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ForgeGuide from './ForgeGuide';
import ExpeditionMusic from './ExpeditionMusic';
import './landing.css';

const worlds = [
  { name: 'The clearing', title: 'Pack light.', line: 'Your old laptop can come too. Open ForgePods in a browser and the heavy lifting happens in the cloud.', image: '/lobby.png', icon: '✦' },
  { name: 'Circuit Yard', title: 'Find your plot.', line: 'See those little workstations? Pick a starter, give your project a name, and claim a place to build. We call that project a Forge.', image: '/yard/campus.png', icon: '⌖' },
  { name: 'The workshop', title: 'Make your mark.', line: 'Open your Forge and try one small change. A new headline for a fan page. A different sky for a game. The first move is yours.', image: '/yard/interior-create.png', icon: '✳' }
];
const skies = { arcade: 'Neon city', lunar: 'Moonrise', ember: 'Ember hills', bloom: 'Secret garden' };

function Waypoint({ children }) {
  return <div className="exp-label"><i aria-hidden="true"/> {children}</div>;
}
function Brand() {
  return <Link className="exp-brand" href="/"><img src="/pod.svg" alt=""/>ForgePods</Link>;
}
function Portal() {
  return <div className="exp-portal" aria-hidden="true"><div className="exp-ring"/><div className="exp-orbit"/><span>✧</span><b>✦</b></div>;
}

export default function Landing() {
  const root = useRef(null), digits = useRef(null);
  const [world, setWorld] = useState(0), [sky, setSky] = useState('arcade');
  const [secret, setSecret] = useState(false), [stored, setStored] = useState(false), [score, setScore] = useState(0);
  const stamps = useRef(new Set());
  function earn(id) {
    if (stamps.current.has(id)) return;
    stamps.current.add(id);
    setScore(stamps.current.size * 100);
  }
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add({ animate: '(prefers-reduced-motion: no-preference)', still: '(prefers-reduced-motion: reduce)' }, ({ conditions }) => {
      const el = root.current;
      const scenes = [...el.querySelectorAll('.exp-world')];
      const markers = [...el.querySelectorAll('.exp-mark')];
      let lastWorld = -1;
      function select(i) {
        if (i === lastWorld) return;
        lastWorld = i;
        setWorld(i);
        earn('world-' + i);
      }
      if (conditions.animate) {
        const tl = gsap.timeline({ scrollTrigger: {
          trigger: '.exp-crossing', start: 'top top', end: 'bottom bottom', scrub: true,
          onUpdate: ({ progress }) => select(Math.min(2, Math.floor(progress * 3))),
          onEnter: () => select(0)
        } });
        scenes.forEach((scene, i) => {
          tl.fromTo(scene.querySelector('.exp-world-art'), { scale: 1.02 }, { scale: 1.24, ease: 'none', duration: 1 }, i);
          if (i) tl.fromTo(scene, { clipPath: 'circle(0% at 68% 48%)' }, { clipPath: 'circle(150% at 68% 48%)', ease: 'power2.out', duration: .29 }, i - .12);
        });
        gsap.timeline({scrollTrigger:{trigger:'.exp-hero',start:'top top',end:'bottom top',scrub:true}})
          .to('.exp-pilot',{ yPercent:-30, rotation:9, ease:'none' },0)
          .to('.exp-hero .exp-ring',{scale:1.45,rotation:35,ease:'none'},0)
          .to('.exp-stars',{yPercent:35,ease:'none'},0);
        el.querySelectorAll('.exp-appear').forEach(node => gsap.from(node,{y:52,opacity:.2,duration:.8,scrollTrigger:{trigger:node,start:'top 94%'}}));
        gsap.from('.exp-loot button', { y: -125, rotation: 19, opacity: 0, duration: 1, ease: 'bounce.out', scrollTrigger: {trigger: '.exp-loot', start: 'top 82%'} });
        gsap.fromTo('.exp-end-glow', {scale: .24, opacity: .1}, {scale: 1.3, opacity: 1, ease: 'none', scrollTrigger: {trigger: '.exp-end',start:'top bottom',end:'center center',scrub:true}});
        gsap.fromTo('.exp-runner',{left:'4%'},{left:'86%',ease:'none',scrollTrigger:{trigger:'.exp-route',start:'top 85%',end:'bottom 42%',scrub:true}});
      } else {
        scenes.forEach((scene,i) => ScrollTrigger.create({ trigger:scene,start:'top 66%',onEnter:()=>select(i),onEnterBack:()=>select(i) }));
      }
      markers.forEach(node => ScrollTrigger.create({trigger:node,start:'top 65%',onEnter:()=>earn(node.id),onEnterBack:()=>earn(node.id)}));
    }, root);
    return () => media.revert();
  }, []);
  useEffect(() => {
    const points = { value: Number(digits.current.textContent) };
    const tween = gsap.to(points,{value:score,duration:matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : .55,onUpdate:()=>{if(digits.current)digits.current.textContent=Math.round(points.value);}});
    return () => tween.kill();
  }, [score]);
  function jump(i) {
    const crossing = root.current.querySelector('.exp-crossing');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      crossing.querySelectorAll('.exp-world')[i].scrollIntoView();
    } else {
      const distance = crossing.offsetHeight - crossing.querySelector('.exp-stage').offsetHeight;
      window.scrollBy({top:crossing.getBoundingClientRect().top + distance * ((i+.45)/3),behavior:'instant'});
    }
  }
  return <div className="exp" ref={root} id="top">
    <header className="exp-nav"><Brand/><nav aria-label="Main navigation"><a href="#route">Expedition</a><Link href="/lobby">Playable lobby</Link><Link href="/login">Log in</Link></nav></header>
    <main>
      <div className="exp-hud"><span><i/> FIELD LOG</span><ExpeditionMusic/><a href="#passport">Tour XP <b ref={digits}>0</b> / 600</a></div>
      <section className="exp-hero"><div className="exp-stars" aria-hidden="true"/><div className="exp-horizon" aria-hidden="true"/>
        <div className="exp-hero-inner"><div className="exp-opening"><Waypoint>Pip’s browser expedition</Waypoint>
          <h1>Enter the<br/><em>Forge.</em></h1>
          <p>A game world for your next big idea. Build a project, see it come to life, and take it with you. All you need is a browser.</p>
          <div className="exp-actions"><a className="exp-button" href="#route">Begin the expedition</a><Link href="/signup">Start building</Link></div></div>
          <div className="exp-hero-art"><Portal/><div className="exp-pilot"><ForgeGuide/></div><span className="exp-callout">PIP <small>Field guide</small></span></div>
        </div><div className="exp-edge"><span>✧ &nbsp; FORGEPODS / FRONTIER</span><a href="#route">SCROLL TO TRAVEL ↓</a></div>
      </section>
      <section className="exp-route exp-wrap" id="route"><div className="exp-appear"><Waypoint>Departure briefing</Waypoint><h2>Follow the signal.</h2><p>“I’m Pip. I’ve marked three stops between here and your first creation. Scroll to travel with me. Keep an eye out for anything that glows.”</p></div>
        <div className="exp-chart" aria-label="Route from the clearing through Circuit Yard to the workshop"><div className="exp-track"/><img className="exp-runner" src="/pip.svg" alt=""/>{worlds.map((w,i)=><button onClick={()=>jump(i)} key={w.name}><b>{w.icon}</b>{w.name}</button>)}</div>
      </section>
      <section className="exp-crossing" aria-label="Journey through three worlds"><div className="exp-stage">
        {worlds.map((w,i)=><article className="exp-world" key={w.name}><div className="exp-world-art" style={{backgroundImage:'url('+w.image+')'}}/><div className="exp-world-shade"/><div className="exp-world-text"><Waypoint>{w.name}</Waypoint><h2>{w.title}</h2><p>“{w.line}”</p><small>— Pip</small></div></article>)}
        <nav className="exp-stops" aria-label="Choose a destination">{worlds.map((w,i)=><button key={w.name} aria-current={world===i?'step':undefined} onClick={()=>jump(i)}><i/>{w.name}</button>)}</nav>
      </div></section>
      <section id="drop" className="exp-drop exp-wrap exp-mark"><div className="exp-appear"><Waypoint>Supply drop</Waypoint><h2>Something landed.</h2><p>“That wasn’t on my map. Give the capsule a tap. Whatever’s inside, we can try it at the next stop.”</p></div>
        <div className="exp-loot" data-open={secret}><button aria-label={secret?'Secret garden sky unlocked':'Open mystery capsule'} aria-expanded={secret} disabled={secret} onClick={()=>{setSecret(true);setSky('bloom');}}><span className="exp-lid"/><span className="exp-prize">✿</span><span className="exp-box">✦</span></button><strong role="status">{secret?'Unlocked · Secret garden sky':'Open the capsule'}</strong></div>
      </section>
      <section id="lab" className="exp-lab exp-mark"><div className="exp-wrap"><div className="exp-lab-head exp-appear"><div><Waypoint>Live preview lab</Waypoint><h2>Rewrite the sky.</h2></div><p>“In a Forge, you can open a live preview of what you’re building. Try my little scene here. Pick a sky and watch the whole room change.”</p></div>
        <div className="exp-screen"><img key={sky} src={'/rift/'+sky+'.png'} alt={skies[sky]+' scene'}/><span>◉ &nbsp; PIP’S ARCADE</span></div><div className="exp-controls" aria-label="Preview skies">{Object.entries(skies).filter(([k])=>k!=='bloom'||secret).map(([k,v])=><button key={k} aria-pressed={k===sky} onClick={()=>setSky(k)}><i data-sky={k}/>{v}</button>)}</div>
      </div></section>
      <section id="loft" className="exp-save exp-wrap exp-mark"><div className="exp-appear"><Waypoint>The save point</Waypoint><h2>Until next time.</h2><p>“When it’s time to go, stop your workspace. Your Forge keeps its files for your next visit. Let’s try it with the sky you picked.”</p>
        <button className="exp-button" onClick={()=>setStored(!stored)}>{stored?'Reopen demo workspace':'Stop demo workspace'}</button></div>
        <div className="exp-desk" data-stored={stored}><img src={'/rift/'+sky+'.png'} alt=""/><div className="exp-shutter"/><div className="exp-desk-caption" role="status">{stored?'Workspace stopped · '+skies[sky]+' saved':'Workspace open · '+skies[sky]}</div></div>
      </section>
      <section className="exp-end" id="passport"><div className="exp-end-glow"/><div className="exp-appear"><Waypoint>Expedition log · {score} XP</Waypoint><h2>Your turn<br/>to <em>build.</em></h2><p>The clearing is yours to explore. Walk through the gate, pick a starter, and make something you can come back to.</p><div className="exp-actions"><Link className="exp-button" href="/signup">Create my first Forge</Link><Link href="/lobby">Explore the lobby</Link></div></div></section>
    </main><footer className="exp-nav"><Brand/><nav aria-label="Help and policies"><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/support">Support</Link></nav></footer></div>;
}

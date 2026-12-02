import './checkpoints.css';

const scenes = {
  lost: ['Lost trail','lobby.png'], repair: ['Relay workshop','yard/interior-create.png'],
  mail: ['Lantern post','lobby.png'], key: ['Locksmith’s bench','yard/interior-office.png']
};
function Prop({scene}){
  const art={
    lost:<><path fill="#634d40" d="M12 3h4v27h-4z"/><path fill="#d2a46c" d="M3 5h21l5 4-5 4H3zm3 10h19v7H6l-5-4z"/><path fill="#75543f" d="M7 8h10v2H7zm5 9h10v2H12z"/></>,
    repair:<><path fill="#c6976f" d="M1 18h30v5H1zm2 5h4v7H3zm22 0h4v7h-4z"/><path fill="#284148" d="M5 3h21v15H5z"/><path fill="#81b2a0" d="M7 5h17v10H7z"/><path fill="#324d4e" d="M17 5l-4 5 4 1-3 4h-3l2-3-4-1 5-6z"/><path fill="#dcd6b4" d="M11 18h11v2H11z"/></>,
    mail:<><path fill="#795540" d="M13 17h5v13h-5z"/><path fill="#405e5b" d="M3 9h24v13H3z"/><path fill="#92bb98" d="M4 6h19l5 4H2z"/><path fill="#d9deb0" d="M6 12h13v7H6z"/><path fill="none" stroke="#9c9776" d="m6 12 6 4 7-4"/><path fill="#c87c60" d="M23 3h6v4h-4v9h-2z"/></>,
    key:<><path fill="#876745" d="M3 7h12v12H3zm12 4h15v7h-4v4h-3v-5h-4v3h-3z"/><path fill="#ebc57f" d="M3 5h11v12H3zm11 5h16v5h-4v4h-3v-5h-4v3h-3v-4h-2z"/><path fill="#685850" d="M6 8h5v5H6z"/><path fill="#ffdf9e" d="M4 6h9v2H4zm12 5h12v1H16z"/></>
  };
  return <svg viewBox="0 0 32 32" aria-hidden="true" shapeRendering="crispEdges">{art[scene]}</svg>;
}
export default function Checkpoint({scene,title,description,children}){
  const [location,image]=scenes[scene];
  return <main className={'checkpoint cp-'+scene}><div className="cp-frame">
    <a className="cp-brand" href="/"><img src="/pod.svg" alt=""/>ForgePods</a>
    <div className="cp-card">
      <div className="cp-scene" style={{backgroundImage:'url(/'+image+')'}} aria-hidden="true">
        <div className="cp-prop"><Prop scene={scene}/></div><img className="cp-pip" src="/pip.svg" alt=""/>
      </div>
      <section className="cp-body"><div className="cp-location">{scene==='lost'?'404 · ':''}{location}</div><h1>{title}</h1><p>{description}</p>{children}</section>
    </div>
  </div></main>;
}

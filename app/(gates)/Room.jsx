const colors = {login:['#243744','#314b58','#405c67','#87dace'], signup:['#49393b','#63484a','#805a50','#e8b87b']};
function Crate({x,y}) {
  return <g transform={`translate(${x} ${y})`}><rect width="24" height="18" fill="#332e30"/><rect x="2" y="2" width="20" height="14" fill="#93694c"/><path d="M3 3h18v2H3zm0 10h18v2H3zm3-8h3v8H6zm10 0h2v8h-2z" fill="#6b493c"/></g>;
}
function Screen({x,y}) {
  return <g transform={`translate(${x} ${y})`}><rect width="29" height="23" fill="#192832"/><rect x="2" y="2" width="25" height="16" fill="#375859"/><path d="M4 12h4V8h4v4h4V6h3v5h6" fill="none" stroke="#8ed4ae"/><path d="M12 19h5v3h5v2H7v-2h5z" fill="#809095"/></g>;
}
export default function Room({signup, active, busy, success, line}) {
  const [wall,trim,light,accent]=colors[signup?'signup':'login'];
  const animated=active || busy;
  return <figure className="room-frame" data-working={animated} data-success={success}>
    <div className="room-bar"><span><i/> {signup?'REGISTRY INTERIOR':'CHECKPOINT INTERIOR'}</span><span>◆</span></div>
    <div className="room-window"><svg className="room-art" viewBox="0 0 320 196" role="img" aria-label={signup?'Pip writes in the ledger at a wooden desk beside the registry clerk.':'Pip stands under a scanner beside a uniformed guard and a security console.'} shapeRendering="crispEdges">
      <defs>
        <pattern id="bricks" width="42" height="18" patternUnits="userSpaceOnUse"><rect width="42" height="18" fill={wall}/><path d="M0 0h42M0 9h42M12 0v9m22 0v9" stroke={trim}/><path d="M2 1h8m6 0h13M3 10h14" stroke={light} opacity=".38"/></pattern>
        <pattern id="floor" width="36" height="14" patternUnits="userSpaceOnUse" patternTransform="skewX(-24)"><rect width="36" height="14" fill={signup?'#70554b':'#455862'}/><path d="M0 0h36v14" fill="none" stroke={wall} strokeWidth="2"/></pattern>
        <pattern id="hatch" width="10" height="6" patternUnits="userSpaceOnUse"><rect width="10" height="6" fill="#364449"/><path d="M-4 6l6-6h5L1 6zm10 0 6-6h5l-6 6z" fill="#b69a63"/></pattern>
        <clipPath id="window"><rect x="26" y="29" width="105" height="54"/></clipPath>
      </defs>
      <rect width="320" height="196" fill="url(#bricks)"/><rect y="109" width="320" height="87" fill="url(#floor)"/>
      <path d="M0 106h320v5H0zM0 6h320v7H0z" fill="#202830"/><path d="M0 13h320v2H0z" fill={light}/>
      {[8,145,302].map(x=><g key={x}><rect x={x} y="13" width="6" height="95" fill={trim}/><rect x={x} y="13" width="2" height="95" fill={light}/></g>)}
      <rect x="22" y="25" width="113" height="64" fill="#1f272c"/><g clipPath="url(#window)"><image href="/lobby.png" x="-5" y="4" width="336" height="149"/></g>
      <path d="M60 29h3v54h-3zm34 0h3v54h-3zM26 53h105v2H26z" fill={trim}/><rect x="19" y="84" width="119" height="5" fill={light}/>
      <path d="M169 16v9h126v68" fill="none" stroke="#242931" strokeWidth="5"/><path d="M169 15v9h126v68" fill="none" stroke={light} strokeWidth="2"/>
      <path d="M206 4v14h-12l-5 7h38l-6-7h-12V4z" fill="#242831"/><rect x="192" y="25" width="32" height="3" fill="#f4d8a3"/>
      <Crate x={9} y={117}/><Crate x={17} y={103}/>
      {signup ? <>
        <rect x="195" y="37" width="82" height="52" fill="#3b3232"/>{[44,64].map(y=><g key={y}>{Array.from({length:13},(_,i)=><rect key={i} x={198+i*6} y={y+i%3} width={4+i%2} height={14-i%3} fill={['#a86d59','#bea47b','#687f77','#a99583'][i%4]}/>)}<rect x="193" y={y+14} width="86" height="3" fill="#b38963"/></g>)}
        <path d="M58 135h184l11 26H50z" fill="#9c725d"/><path d="M61 138h177l7 19H56z" fill="#705159"/>
        <path d="M109 111h25v28h-25z" fill="#4e3632"/><image href="/pip.svg" x="105" y="101" width="33" height="37"/>
        <image href="/guard.svg" x="174" y="94" width="29" height="33"/>
        <path d="M89 124h123l9 9H81z" fill="#ce9869"/><path d="M81 133h140v11H81zm5 10h7v14h-7zm120 0h7v14h-7z" fill="#654538"/><rect x="83" y="134" width="136" height="3" fill="#aa7955"/>
        <path d="M119 126h12l4 2 3-2h13l3 6h-16l-3-1-3 1h-16z" fill="#f5dcb1"/>
        <g className="quill"><path d="M127 128l4-9 7-5-2 8-7 5z" fill="#c4e2c0"/><path d="M126 130l8-10" stroke="#715d4f"/><rect x="120" y="125" width="8" height="4" fill="#efb1bd"/></g>
        <rect x="193" y="120" width="7" height="7" fill="#77473f"/><rect x="192" y="119" width="9" height="3" fill="#d5b187"/>
      </> : <>
        <Screen x={238} y={61}/><Screen x={266} y={64}/>
        <path d="M230 86h65l6 9h-75z" fill="#7e9596"/><path d="M226 95h75v27h-75z" fill="#344751"/><path d="M232 100h22v3h-22zm0 6h22v2h-22z" fill="#799598"/>
        <path d="M85 140h87l9 9H78z" fill="#283a40"/><path d="M87 139h83l6 6H82z" fill="url(#hatch)"/>
        <path d="M91 137V70l7-8h59l8 8v67h-9V75l-4-4h-50l-3 4v62z" fill="#24343c"/><path d="M91 133V70l7-8h59l7 7v64h-4V72l-5-6h-55l-5 6v61z" fill="#728890"/>
        <path d="M102 70h50v3h-50zm-6 12h2v39h-2zm63 0h2v39h-2z" fill={accent}/>
        <image href="/pip.svg" x="111" y="101" width="34" height="38"/>
        <g className="scan-beam"><rect x="99" y="80" width="58" height="6" fill="#82efc5" opacity=".18"/><rect x="99" y="85" width="58" height="1" fill="#afffe0"/></g>
        <g className="guard-check"><image href="/guard.svg" x="177" y="99" width="34" height="38"/><path d="M178 117h-7v4h9z" fill="#e6bb9c"/><rect x="166" y="114" width="8" height="5" fill="#314a50"/><rect x="166" y="115" width="3" height="3" fill="#a2edd2"/></g>
      </>}
      <path d="M0 186h320v10H0z" fill="#252b30"/><rect y="185" width="320" height="2" fill={light}/>
    </svg></div>
    <figcaption><img src="/guard.svg" alt=""/><div><b>{signup?'Registry clerk':'Gatekeeper'}</b><p>{line}</p></div></figcaption>
  </figure>;
}

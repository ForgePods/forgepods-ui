import {HeadsetPixels} from './Headphones';
import {outfits} from './yard-map';
const companions={
  cat:{name:'Cat',body:'#ddad78',shade:'#a87854',ear:'#f1b7a6',nose:'#9f6570'},
  dog:{name:'Dog',body:'#c88956',shade:'#875c42',ear:'#76513d',nose:'#493b3a'},
  bear:{name:'Bear',body:'#b98468',shade:'#805746',ear:'#e6b5a2',nose:'#41363a'},
  hen:{name:'Hen',body:'#f0d48a',shade:'#c39758',ear:'#c94f54',nose:'#df9159'}
};
export const companionIds=Object.keys(companions);
export default function Player({outfit='scout',facing='south',character='pip',headphones=false}){
  const [,light,dark]=outfits[outfit]||outfits.scout;
  const back=facing==='north';
  if(companions[character]){
    const c=companions[character];
    return <svg className={'yard-avatar companion companion-'+character} viewBox="0 0 24 26" aria-hidden="true" shapeRendering="crispEdges"><g transform={facing==='west'?'translate(24 0) scale(-1 1)':undefined}>
      {character==='cat'&&<path fill={c.shade} d="M3 9V2h2l4 4h6l4-4h2v7z"/>}
      {character==='dog'&&<path fill={c.shade} d="M3 6h4v4H5v6H2V9h1zm14 0h4v3h2v7h-3v-6h-3z"/>}
      {character==='bear'&&<><path fill={c.shade} d="M3 3h5v5H3zm13 0h5v5h-5z"/><path fill={c.ear} d="M4 4h3v3H4zm13 0h3v3h-3z"/></>}
      {character==='hen'&&<><path fill={c.ear} d="M9 4h2V1h3v2h3v4H9z"/><path fill={c.shade} d="M3 12h4v7H4z"/></>}
      <path fill={c.shade} d="M5 7h14v3h2v8h-2v4h-4v-2H9v2H5v-4H3v-8h2z"/>
      <path fill={c.body} d="M6 8h12v3h2v6h-2v3h-4v-2h-4v2H6v-3H4v-6h2z"/>
      {character==='cat'&&<path fill={c.ear} d="M5 8h3v4H5zm11 0h3v4h-3z"/>}
      {character==='hen'&&<path fill={c.nose} d="M8 11h8v3h-3v3h-2v-3H8z"/>}
      {!back&&<g transform={facing==='east'||facing==='west'?'translate(2 0)':undefined}><path fill="#fff0d7" d="M7 10h3v4H7zm7 0h3v4h-3z"/><path fill="#30333a" d="M8 11h2v3H8zm7 0h2v3h-2z"/>{character!=='hen'&&<path fill={c.nose} d="M10 15h4v2h-4z"/>}</g>}
      {character==='dog'&&<path fill="#f0d6bb" d="M10 17h4v2h-4z"/>}
      {character==='hen'&&<path fill={c.ear} d="M9 18h6v3h-6z"/>}
      <path fill={dark} d="M6 18h12v3H6z"/><path fill={light} d="M6 18h12v1H6z"/>
      <path fill="#625046" d="M6 21h4v2H6zm8 0h4v2h-4z"/>
    {headphones&&<HeadsetPixels/>}</g></svg>;
  }
  return <svg className="yard-avatar" viewBox="0 0 24 26" aria-hidden="true" shapeRendering="crispEdges"><g transform={facing==='west'?'translate(24 0) scale(-1 1)':undefined}>
    <path fill="#413542" d="M3 3h4v2h9V2h4v4h2v9h-2v5h2v4h-8v-2h-4v2H3v-4H2v-5H1V7h2z"/>
    <path fill="#c7859b" d="M4 4h2v3h12V4h1v4h2v6h-2v3H4v-4H3V8h1z"/>
    <path fill="#efb1be" d="M5 6h2v2h10V6h2v5h1v3h-2v2H5v-2H3v-3h2z"/>
    {!back&&<g transform={facing==='east'||facing==='west'?'translate(2 0)':undefined}><path fill="#ffe0cf" d="M7 9h9v1h2v4h-2v1H7v-1H5v-4h2z"/><path fill="#423746" d="M7 10h2v3H7zm7 0h2v3h-2zm-4 3h3v1h-3z"/></g>}
    <path fill={dark} d="M4 16h15v4h-3v3H7v-3H4z"/><path fill={light} d="M4 16h15v2H8v3H5v-3H4z"/>
    {outfit==='pilot'&&<path fill="#936448" d="M4 7h16v2H4zm2-2h5v4H6zm7 0h5v4h-5z"/>}
    {outfit==='botanist'&&<path fill="#628252" d="M3 8h18v2H3zm4-2h10v2H7zm6-3h4v3h-4z"/>}
    {outfit==='mechanic'&&<path fill="#716885" d="M4 7h16v2H4zm3-3h9v3H7zm3 14h2v3h-2z"/>}
    <path fill="#ac8074" d="M4 22h5v1H4zm11 0h5v1h-5z"/>
  {headphones&&<HeadsetPixels/>}</g></svg>;
}

export const WIDTH=896, HEIGHT=480, STEP=6;
export const shop={id:'shop',name:'Companion shop',x:838,y:196,stand:{x:840,y:246}};
export const services=[
  {id:'office',name:'Records office',x:162,y:126},
  {id:'create',name:'Registration',x:384,y:126},
  {id:'wardrobe',name:'Changing room',x:606,y:126}
];
export const bays=Array.from({length:10},(_,i)=>({x:144+120*(i%5),y:i<5?213:315}));
export const outfits={
  scout:['Scout','#92c6a3','#466e62'], pilot:['Sky pilot','#dcb077','#906043'],
  botanist:['Botanist','#abbd73','#577750'], mechanic:['Mechanic','#afa0d1','#686285']
};
export function openTile(x,y){
  if(x%STEP||y%STEP)return false;
  if(x>=90&&x<=678&&y>=168&&y<=396){
    return !bays.some(b=>Math.abs(x-b.x)<=24&&y>=b.y-12&&y<=b.y+12);
  }
  if(x>=366&&x<=402&&y>=396&&y<=444)return true;
  // The stone path reaches a narrow bridge over the river and continues to the far bank.
  if(x>=678&&x<=792&&y>=258&&y<=282)return true;
  if(x>=792&&x<=864&&y>=246&&y<=282)return true;
  return services.some(s=>(Math.abs(x-s.x)<=16&&y>=144&&y<=168)||(Math.abs(x-s.x)<=48&&y>=120&&y<=144));
}
export const snap=v=>Math.round(v/STEP)*STEP;
const offsets=[[0,STEP],[STEP,0],[0,-STEP],[-STEP,0]];
// All input methods use the same walkable tiles. Furniture and walls stay solid.
export function route(start,goal,room=null){
  const to={x:snap(goal.x),y:snap(goal.y)};
  if(!canWalk(room,to.x,to.y))return [];
  const key=p=>p.y*WIDTH+p.x, queue=[start], parents=new Map([[key(start),null]]);
  for(let i=0;i<queue.length;i++){
    const p=queue[i];
    if(p.x===to.x&&p.y===to.y){
      const steps=[];let n=p;
      while(parents.get(key(n))){steps.push(n);n=parents.get(key(n));}
      return steps.reverse();
    }
    for(const [dx,dy] of offsets){
      const n={x:p.x+dx,y:p.y+dy};
      if(canWalk(room,n.x,n.y)&&!parents.has(key(n))){parents.set(key(n),p);queue.push(n);}
    }
  }
  return [];
}

// Map coordinates are twice the interior artwork’s native pixel size.
export const roomEntry={x:384,y:360};
export const roomExit={id:'exit',label:'Circuit Yard',x:384,y:396};
export const interiors={
  create:{name:'Registration hall',hint:'Walk up to Mara’s desk to register a Forge.',stations:[{id:'create',label:'Registration desk',x:384,y:204},{id:'draft',label:'Writing table',x:156,y:372},{id:'catalog',label:'Starter shelf',x:594,y:372}],blocks:[[100,316,212,360],[548,310,644,362],[80,90,174,156],[590,90,690,156],[114,200,196,296],[570,200,660,296],[282,142,486,190]]},
  office:{name:'Records office',hint:'Visit the filing counter to update your card or manage your Forges.',stations:[{id:'office',label:'Records counter',x:384,y:210},{id:'files',label:'Forge files',x:570,y:180},{id:'press',label:'Card press',x:576,y:372}],blocks:[[524,302,630,358],[76,88,224,166],[544,88,692,166],[80,186,176,332],[584,186,688,332],[266,144,490,198]]},
  wardrobe:{name:'Fitting studio',hint:'Walk to an outfit to try it on, then choose whether to wear it.',stations:[...Object.entries(outfits).map(([id,[label]],i)=>({id:'wardrobe',outfit:id,label,x:228+i*104,y:210})),{id:'mirror',label:'Runway mirror',x:384,y:312},{id:'swatches',label:'Swatch book',x:150,y:372}],blocks:[[104,314,198,362],[94,92,186,198],[584,92,676,198],[334,58,436,154],[90,240,166,284],[596,240,668,284],[204,144,568,198]]}
};
export function canWalk(room,x,y){
  if(!room)return openTile(x,y);
  if(x%STEP||y%STEP||x<84||x>684||y<96||y>396)return false;
  return !interiors[room].blocks.some(([l,t,r,b])=>x>=l&&x<=r&&y>=t&&y<=b);
}

'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

const board = [
  ['Your cloud editor', 'A Forge is your saved coding project. Open its workspace to write and run code in a browser, even on a low-powered laptop.'],
  ['Pick up where you left off', 'Save your files in the editor. When you stop the workspace, ForgePods backs them up so you can reopen the same Forge later.'],
  ['See your changes live', 'Run your web app on port 3000 inside the workspace and open Live Preview to see what you built.']
];
export default function Panel({ place, dismiss, visit }) {
  const dialog = useRef(null);
  const [page, setPage] = useState(0);
  useEffect(() => { const el = dialog.current; el.showModal(); return () => el.close(); }, []);
  const title = place === 'guide' ? 'Field guide' : 'The noticeboard';
  return <dialog ref={dialog} onCancel={dismiss} aria-labelledby="dialog-title" onClick={e=>{if(e.target===dialog.current)dismiss();}}>
    <article className="panel"><div className="flex items-center justify-between"><span className="eyebrow">LOBBY JOURNAL</span><button className="close" aria-label="Close dialog" onClick={dismiss}>×</button></div>
    <h2 id="dialog-title">{title}</h2>
    {place==='guide' ? <><p className="touch-guide">Tap the path to move Pip. Tap a sign or choose a destination under Walk to. Pip will walk there and interact.</p><p className="keyboard-guide">Move Pip along the village path with the arrow keys or WASD. Press E beside a sign to interact. You can also click or tap a destination.</p><div className="links">{['board','login','register'].map((key,i)=><button key={key} onClick={()=>visit(key)}>{['Read noticeboard','Visit login gate','Visit register gate'][i]}</button>)}<Link className="guide-btn" href="/dashboard">Visit Circuit Yard</Link></div></> :
      <><span className="count">NOTE {page+1} / 3</span><h3>{board[page][0]}</h3><p>{board[page][1]}</p><button className="primary" onClick={()=>page===2?dismiss():setPage(page+1)}>{page===2?'Return to lobby':'Read next note'}</button></>}
    </article></dialog>;
}

'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Icon } from './Icons.jsx';
import { rem, clamp, reduce, P } from '../lib/client.js';

const presets = (W) => (W < 50
  ? { t: [1, 17], s: [22, 8], v: [22.5, 27] }
  : { t: [5, 17], s: [36, 8], v: [36, 27] });

export default function Dashboard() {
  const dash = useRef(), stage = useRef();
  const tRef = useRef(), sRef = useRef(), vRef = useRef();
  const refs = { t: tRef, s: sRef, v: vRef };

  const [pos, setPos] = useState(() => presets(100));
  const [sizes, setSizes] = useState({ t: [19, 9], s: [18, 5], v: [19, 9] });
  const [view, setView] = useState({ W: 80.5, H: 41.1 });
  const [zoom, setZoom] = useState(0.8);
  const [held, setHeld] = useState(null);
  const [hintGone, setHintGone] = useState(false);
  const [status, setStatus] = useState('Saved just now');
  const [published, setPublished] = useState(false);
  const drag = useRef(null);
  const statusTimer = useRef();

  const changeZoom = (z) => setZoom(clamp(Math.round(z * 10) / 10, 0.6, 1.1));

  // Measure the canvas and the three steps (in rem) and reset positions on resize.
  useLayoutEffect(() => {
    const apply = () => {
      const r = rem();
      const W = stage.current.clientWidth / r;
      setView({ W, H: stage.current.clientHeight / r });
      const s = {};
      for (const k of ['t', 's', 'v']) s[k] = [refs[k].current.offsetWidth / r, refs[k].current.offsetHeight / r];
      setSizes(s);
      setPos(presets(W));
    };
    apply();
    addEventListener('resize', apply);
    return () => removeEventListener('resize', apply);
  }, []);

  // Tilt toward the cursor, eased at 8% per frame.
  useEffect(() => {
    if (reduce) return;
    let ry = 0, rx = 0, ty = 0, raf;
    const loop = () => {
      ry += ((P.x - 0.5) * 2 * 4.5 - ry) * 0.08;
      rx += (-(P.y - 0.5) * 2 * 4 - rx) * 0.08;
      ty += ((0.5 - P.y) * 1.2 * rem() - ty) * 0.08;
      if (dash.current) dash.current.style.transform = `translateY(${ty.toFixed(2)}px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const down = (k) => (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { k, id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: pos[k][0], oy: pos[k][1] };
    setHeld(k); setHintGone(true); e.preventDefault();
  };
  const move = (k) => (e) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const r = rem(), [w, h] = sizes[k];
    setPos((p) => ({ ...p, [k]: [
      clamp(d.ox + (e.clientX - d.sx) / (r * zoom), 0, view.W - w),
      clamp(d.oy + (e.clientY - d.sy) / (r * zoom), 0, view.H - h),
    ] }));
  };
  const up = (e) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null; setHeld(null);
    setStatus('Saving…');
    clearTimeout(statusTimer.current);
    statusTimer.current = setTimeout(() => setStatus('Saved just now'), 800);
  };
  const handlers = (k) => ({ onPointerDown: down(k), onPointerMove: move(k), onPointerUp: up, onPointerCancel: up });

  const curve = (b) => {
    const x1 = pos.t[0] + sizes.t[0], y1 = pos.t[1] + sizes.t[1] / 2;
    const x2 = pos[b][0], y2 = pos[b][1] + sizes[b][1] / 2;
    const d = Math.max(8, Math.abs(x2 - x1) * 0.5);
    return `M${x1} ${y1} C${x1 + d} ${y1} ${x2 - d} ${y2} ${x2} ${y2}`;
  };
  const place = (k) => ({ left: pos[k][0] + 'rem', top: pos[k][1] + 'rem' });
  const cls = (k, base) => `step ${base}${held === k ? ' hold' : ''}`;

  return (
    <div className="dash-wrap">
      <div className="dash" ref={dash}>
        <aside className="side">
          <div className="top">git-watch<Icon n="collapse" /></div>
          <div className="search"><Icon n="search" />Search viewers…<b>⌘ F</b></div>
          <div className="lbl">OVERVIEW</div>
          <a href="#"><Icon n="home" />Overview</a>
          <a href="#" className="on"><Icon n="flow" />Viewers</a>
          <a href="#"><Icon n="key" />My links</a>
          <a href="#"><Icon n="tpl" />Settings</a>
        </aside>
        <div className="bar">
          <div className="crumbs">Profiles / my-profile / <b>Visitors</b></div>
          <span className="sp" />
          <span className="rb"><Icon n="chat" /></span><span className="rb"><Icon n="bell" /></span>
          <span className="ai">Weekly digest <Icon n="spark" /></span><span className="av" />
        </div>
        <div className="work">
          <div className="stage" ref={stage} style={{ transform: `scale(${zoom})` }}>
            <svg className="conn" viewBox={`0 0 ${view.W} ${view.H}`} preserveAspectRatio="none">
              <path d={curve('s')} /><path d={curve('v')} />
            </svg>
            <div ref={tRef} className={cls('t', 'card-s')} style={place('t')} {...handlers('t')}>
              <div className="h">Trigger <span>⋮</span></div><div className="b">README link opened</div>
            </div>
            <div ref={sRef} className={cls('s', 'pill-s')} style={place('s')} {...handlers('s')}>
              <span className="r"><Icon n="x" /></span>Ignore bots
            </div>
            <div ref={vRef} className={cls('v', 'card-s')} style={place('v')} {...handlers('v')}>
              <div className="h">Validate <span>⋮</span></div><div className="b">Log visitor details</div>
            </div>
          </div>
          <div className="float title">
            <Icon n="back" />My profile README <span className="tag">DRAFT</span>
            <span className="sv"><Icon n="sync" /><span>{status}</span></span>
            <span className="stack"><span className="av a1" /><span className="av a3" /><span className="av a4" /></span><hr />
            <button className="ol">Save Draft</button>
            <button className={`bk${published ? ' done' : ''}`} onClick={() => setPublished((p) => !p)}>{published ? 'Published ✓' : 'Publish'}</button>
            <span>⋮</span>
          </div>
          <div className="float undo">
            <button aria-label="Undo" onClick={() => { setPos(presets(view.W)); setZoom(0.8); }}><Icon n="undo" /></button>
            <button aria-label="Redo"><Icon n="redo" /></button>
          </div>
          <div className="float zoom">
            <button aria-label="Zoom out" onClick={() => changeZoom(zoom - 0.1)}>−</button>
            <span>{Math.round(zoom * 100)}%</span>
            <button aria-label="Zoom in" onClick={() => changeZoom(zoom + 0.1)}>+</button>
          </div>
          <div className={`float hint${hintGone ? ' gone' : ''}`}>✥ Drag the steps</div>
          <div className="float panel">
            <div className="ph"><span className="o"><Icon n="bolt" /></span>Alert<span className="x">×</span></div>
            <div className="field">Log visitor details<Icon n="edit" /></div>
            <div className="nx">Next Step</div>
            <div className="field">Notify me by email<Icon n="chev" /></div>
          </div>
        </div>
      </div>
    </div>
  );
}

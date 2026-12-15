'use client';

import { Fragment, useEffect, useRef, useState } from 'react';
import { Icon } from './Icons.jsx';
import { rem, clamp, reduce } from '../lib/client.js';

/* ---------- card 1: two discs joined by a rod, sprung + flingable ---------- */
export function PhysicsScene() {
  const root = useRef(), a = useRef(), b = useRef(), rod = useRef();

  useEffect(() => {
    const card = root.current.parentElement;
    const ac = new AbortController(), { signal } = ac;
    const bodies = [a, b].map((r) => ({ el: r.current, x: 0, y: 0, vx: 0, vy: 0, hx: 0, hy: 0, r: 0, drag: false, init: false }));
    let cursor = null, D = 0, raf = 0;

    const homes = () => {
      const r = rem(), w = card.clientWidth, ang = (Math.PI * 35) / 180;
      D = 12.3 * r;
      const ax = w / 2 - D * Math.cos(ang) * 0.5, ay = 21 * r;
      bodies[0].hx = ax; bodies[0].hy = ay;
      bodies[1].hx = ax + D * Math.cos(ang); bodies[1].hy = ay + D * Math.sin(ang);
      bodies.forEach((p) => { p.r = p.el.offsetWidth / 2; if (!p.init) { p.x = p.hx; p.y = p.hy; p.init = true; } });
    };
    homes();
    addEventListener('resize', homes, { signal });
    card.addEventListener('pointermove', (e) => { const rc = card.getBoundingClientRect(); cursor = { x: e.clientX - rc.left, y: e.clientY - rc.top }; }, { signal });
    card.addEventListener('pointerleave', () => { cursor = null; }, { signal });

    bodies.forEach((p) => {
      let id = null, offx = 0, offy = 0, lx = 0, ly = 0;
      p.el.addEventListener('pointerdown', (e) => {
        id = e.pointerId; p.el.setPointerCapture(id); p.drag = true; p.el.classList.add('hold');
        const rc = card.getBoundingClientRect();
        offx = e.clientX - rc.left - p.x; offy = e.clientY - rc.top - p.y; lx = p.x; ly = p.y; p.vx = p.vy = 0;
        e.preventDefault();
      }, { signal });
      p.el.addEventListener('pointermove', (e) => {
        if (id !== e.pointerId) return;
        const rc = card.getBoundingClientRect();
        const nx = e.clientX - rc.left - offx, ny = e.clientY - rc.top - offy;
        p.vx = (nx - lx) * 0.6 + p.vx * 0.4; p.vy = (ny - ly) * 0.6 + p.vy * 0.4;
        lx = p.x = nx; ly = p.y = ny;
      }, { signal });
      const end = (e) => { if (id !== e.pointerId) return; id = null; p.drag = false; p.el.classList.remove('hold'); };
      p.el.addEventListener('pointerup', end, { signal });
      p.el.addEventListener('pointercancel', end, { signal });
    });

    const tick = () => {
      const R = 20 * rem();
      bodies.forEach((p) => {
        if (p.drag) return;
        let ax = (p.hx - p.x) * 0.03, ay = (p.hy - p.y) * 0.03;
        if (cursor) {
          const dx = cursor.x - p.x, dy = cursor.y - p.y, d = Math.hypot(dx, dy);
          if (d < R && d > 1) { const f = (1 - d / R) * 0.04; ax += dx * f; ay += dy * f; }
        }
        p.vx = (p.vx + ax) * 0.86; p.vy = (p.vy + ay) * 0.86; p.x += p.vx; p.y += p.vy;
      });
      const [A, B] = bodies;
      for (let k = 0; k < 3; k++) {
        const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1, c = (d - D) / d;
        if (A.drag && !B.drag) { B.x -= dx * c; B.y -= dy * c; }
        else if (B.drag && !A.drag) { A.x += dx * c; A.y += dy * c; }
        else if (!A.drag) { A.x += (dx * c) / 2; A.y += (dy * c) / 2; B.x -= (dx * c) / 2; B.y -= (dy * c) / 2; }
      }
      bodies.forEach((p) => { p.el.style.transform = `translate(${p.x - p.r}px,${p.y - p.r}px)`; });
      rod.current.style.width = Math.hypot(B.x - A.x, B.y - A.y) + 'px';
      rod.current.style.transform = `translate(${A.x}px,${A.y}px) rotate(${Math.atan2(B.y - A.y, B.x - A.x)}rad)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { ac.abort(); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div className="scene" ref={root}>
      <div className="rod" ref={rod} />
      <div className="disc" ref={a} style={{ width: '9.6rem', height: '9.6rem' }}><Icon n="brief" style={{ width: '4rem', height: '4rem', strokeWidth: 1.5 }} /></div>
      <div className="disc" ref={b} style={{ width: '7.4rem', height: '7.4rem' }}>
        <svg viewBox="0 0 60 44" style={{ width: '5rem' }}>
          <circle cx="21" cy="22" r="16" fill="#fff" stroke="#000" strokeWidth="2.4" />
          <circle cx="37" cy="22" r="16" fill="#fff" stroke="#000" strokeWidth="2.4" />
          <text x="21" y="29" fontSize="20" fontWeight="600" textAnchor="middle" fontFamily="Geist,sans-serif">$</text>
          <text x="37" y="29" fontSize="20" fontWeight="600" textAnchor="middle" fontFamily="Geist,sans-serif">$</text>
        </svg>
      </div>
    </div>
  );
}

/* ---------- card 2: step row, pulses along the lines, lagging label cursor ---------- */
const STEPS = [
  { h: 'Link opened', b: 'Someone views your README', t: 'good flow' },
  { h: 'Identify', b: 'Capture visit details', t: 'ship it' },
  { h: 'Record', b: 'Save to your dashboard', t: 'approved', tags: ['time', 'country', 'referrer', 'device'] },
];

export function FlowScene() {
  const root = useRef(), cur = useRef();
  const stepEls = useRef([]);
  const hov = useRef(-1);
  const [label, setLabel] = useState('ship it');
  const [lines, setLines] = useState([{ k: 0, d: 0 }, { k: 0, d: 0 }]);

  const pulse = (i, d) => setLines((ls) => ls.map((l, j) => (j === i ? { k: l.k + 1, d } : l)));

  useEffect(() => {
    const card = root.current.parentElement;
    const ac = new AbortController(), { signal } = ac;
    let target = null, raf = 0, idle = 0;
    const p = { x: 0, y: 0, init: false };

    card.addEventListener('pointermove', (e) => { const rc = card.getBoundingClientRect(); target = { x: e.clientX - rc.left, y: e.clientY - rc.top }; }, { signal });
    card.addEventListener('pointerleave', () => { target = null; setLabel('ship it'); }, { signal });

    const rest = () => {
      const rc = card.getBoundingClientRect(), sr = stepEls.current[1].getBoundingClientRect();
      return { x: sr.right - rc.left - rem() * 8, y: sr.bottom - rc.top - rem() * 4 };
    };
    const tick = () => {
      const t = target || rest();
      if (!p.init) { p.x = t.x; p.y = t.y; p.init = true; }
      p.x += (t.x - p.x) * 0.14; p.y += (t.y - p.y) * 0.14;
      cur.current.style.transform = `translate(${p.x}px,${p.y}px)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const iv = setInterval(() => { if (hov.current < 0 && !reduce) { pulse(idle % 2, 0); idle++; } }, 1400);
    return () => { ac.abort(); cancelAnimationFrame(raf); clearInterval(iv); };
  }, []);

  const enter = (i) => () => { hov.current = i; setLabel(STEPS[i].t); for (let j = 0; j < i; j++) pulse(j, j * 0.35); };

  return (
    <div className="scene" ref={root}>
      <div className="row">
        {STEPS.map((s, i) => (
          <Fragment key={i}>
            <div className="st" ref={(el) => { stepEls.current[i] = el; }} onPointerEnter={enter(i)} onPointerLeave={() => { hov.current = -1; }}>
              <div className="h">{s.h} <span>⋮</span></div>
              <div className="b">{s.b}{s.tags && <div className="tags">{s.tags.map((t) => <i key={t}>{t}</i>)}</div>}</div>
            </div>
            {i < STEPS.length - 1 && (
              <div key={`ln${lines[i].k}`} className={`ln${lines[i].k ? ' p' : ''}`} style={{ '--d': lines[i].d + 's' }} />
            )}
          </Fragment>
        ))}
      </div>
      <div className="cur" ref={cur}>
        <svg viewBox="0 0 24 24"><path d="M3 2l7 19 3-8 8-3z" /></svg>
        <div className="pl"><span className="av a2" /><span>{label}</span></div>
      </div>
    </div>
  );
}

/* ---------- card 3: rising curve with a dot that follows the pointer ---------- */
const X0 = 30, X1 = 570, YB = 285, T_REST = 0.3874;
const fy = (t) => 245 - 190 * (0.55 * t + 0.45 * t * t) - 8 * Math.sin(t * 10) * t;
const CURVE = Array.from({ length: 61 }, (_, i) => `${i ? 'L' : 'M'}${(X0 + ((X1 - X0) * i) / 60).toFixed(1)} ${fy(i / 60).toFixed(1)}`).join('');

export function ChartScene() {
  const chart = useRef(), svg = useRef(), dot = useRef(), halo = useRef(), drop = useRef(), pill = useRef();
  const [count, setCount] = useState(124);
  const [pct, setPct] = useState(18);

  useEffect(() => {
    let tT = T_REST, tC = T_REST, raf = 0;
    const el = svg.current;
    const move = (e) => { const rc = el.getBoundingClientRect(); tT = (clamp(((e.clientX - rc.left) / rc.width) * 600, X0, X1) - X0) / (X1 - X0); };
    const leave = () => { tT = T_REST; };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);

    const tick = () => {
      tC += (tT - tC) * 0.12;
      const x = X0 + (X1 - X0) * tC, y = fy(tC);
      for (const c of [dot.current, halo.current]) { c.setAttribute('cx', x); c.setAttribute('cy', y); }
      const d = drop.current;
      d.setAttribute('x1', x); d.setAttribute('x2', x); d.setAttribute('y1', y); d.setAttribute('y2', YB);
      setCount(Math.round(38 + tC * 222));
      setPct(Math.round(4 + 23 * Math.pow(tC, 0.55)));
      const rc = el.getBoundingClientRect(), cr = chart.current.getBoundingClientRect(), p = pill.current;
      const px = rc.left - cr.left + (x / 600) * rc.width, py = rc.top - cr.top + (y / 300) * rc.height;
      const flip = px > cr.width - 120;
      p.style.transform = `translate(${flip ? px - rem() * 3 - p.offsetWidth : px + rem() * 2.4}px,${py - p.offsetHeight / 2}px)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  }, []);

  return (
    <div className="scene">
      <div className="chart" ref={chart}>
        <h4>Profile Views Trend</h4>
        <div className="big"><b>+{pct}%</b><span>Views Increase</span></div>
        <svg ref={svg} viewBox="0 0 600 300" preserveAspectRatio="none">
          <defs><linearGradient id="cf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".22" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient></defs>
          <path d={`${CURVE}L${X1} ${YB}L${X0} ${YB}Z`} fill="url(#cf)" />
          <path d={CURVE} fill="none" stroke="#fff" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
          <line ref={drop} stroke="#fff" strokeOpacity=".6" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
          <circle ref={halo} r="14" fill="#F5E9CC" fillOpacity=".28" />
          <circle ref={dot} r="6" fill="#F5E9CC" />
        </svg>
        <div ref={pill} style={{ position: 'absolute', left: 0, top: 0, background: '#fff', color: '#000', borderRadius: '99rem', padding: '.6rem 1.4rem', fontSize: '1.4rem', fontWeight: 500, whiteSpace: 'nowrap', pointerEvents: 'none' }}>{count} views</div>
      </div>
    </div>
  );
}

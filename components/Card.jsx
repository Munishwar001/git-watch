'use client';

import { useEffect, useRef, useState } from 'react';
import { rem } from '../lib/client.js';

// Use-case card: dot grid, decorations, parallax grass image, fade-in on scroll.
export default function Card({ cls, index, img, imgStyle, decos, children }) {
  const ref = useRef(), grass = useRef();
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { setInView(true); io.disconnect(); }
    }, { threshold: 0.12 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  const onMove = (e) => {
    const rc = ref.current.getBoundingClientRect(), r = rem();
    const nx = (e.clientX - rc.left) / rc.width - 0.5, ny = (e.clientY - rc.top) / rc.height - 0.5;
    grass.current.style.transform = `translate(${-nx * 2 * 1.6 * r}px,${-ny * 2 * 1.6 * r}px)`;
  };

  return (
    <article ref={ref} className={`card ${cls}${inView ? ' in' : ''}`} style={{ transitionDelay: `${(index % 2) * 0.1}s` }}
      onPointerMove={onMove} onPointerLeave={() => { grass.current.style.transform = ''; }}>
      <div className="dots" />
      {decos.map((d, i) => <div key={i} className="deco" style={d} />)}
      <img ref={grass} className="gr" alt="" src={img} style={imgStyle} />
      <div className="fade" />
      {children}
    </article>
  );
}

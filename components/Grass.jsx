'use client';

import { useEffect, useRef, useState } from 'react';
import { rem, clamp, reduce, P } from '../lib/client.js';

const VID = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261204_012027_448324b2-f1f7-48a8-8981-0699adc017d7.mp4';
const STILL = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261204_011841_525d6bab-30c3-4351-8bc6-64494d1c6e19.png&w=1600&q=88';
const FRAG = 'precision mediump float;varying vec2 v;uniform sampler2D a,b;uniform float m;void main(){vec4 c=mix(texture2D(a,v),texture2D(b,v),m);float mx=max(c.r,c.g);float d=c.b-mx;float al=1.-smoothstep(.05,.26,d);c.b=min(c.b,mx+.02);gl_FragColor=vec4(c.rgb*al,al);}';
const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';

// Wind-clip hills: blue is keyed out in a shader; the cursor scrubs through cached video frames.
export default function Grass() {
  const cv = useRef();
  const [noGl, setNoGl] = useState(false);

  useEffect(() => {
    const canvas = cv.current;
    let gl = null;
    try { gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false }); } catch (e) { /* no webgl */ }
    if (!gl) { setNoGl(true); return; }

    const shader = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram();
    gl.attachShader(pr, shader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(pr, shader(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { setNoGl(true); return; }
    gl.useProgram(pr);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1i(gl.getUniformLocation(pr, 'a'), 0);
    gl.uniform1i(gl.getUniformLocation(pr, 'b'), 1);
    const uM = gl.getUniformLocation(pr, 'm');
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const tex = () => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return t;
    };

    let stillTex = null, cached = false, failed = false, alive = true, raf = 0, vid = null;
    const frames = [];

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try { stillTex = tex(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); }
      catch (e) { stillTex = null; setNoGl(true); }
    };
    img.onerror = () => setNoGl(true);
    img.src = STILL;

    if (!reduce) {
      vid = document.createElement('video');
      vid.crossOrigin = 'anonymous'; vid.muted = true; vid.playsInline = true; vid.preload = 'auto'; vid.src = VID;
      const oc = document.createElement('canvas'); oc.width = 1440; oc.height = 617;
      const ox = oc.getContext('2d');
      let next = 0;
      const grab = () => {
        try {
          ox.drawImage(vid, 0, 0, 1440, 617);
          const t = tex();
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, oc);
          frames.push(t);
        } catch (e) { failed = true; }
      };
      vid.addEventListener('ended', () => { if (!failed) { grab(); cached = frames.length > 2; } });
      const pump = () => {
        if (!alive || cached || failed) return;
        if (!vid.paused && vid.currentTime >= next) { grab(); next += 0.12; }
        requestAnimationFrame(pump);
      };
      vid.addEventListener('playing', () => requestAnimationFrame(pump));
      const pl = vid.play(); if (pl && pl.catch) pl.catch(() => {});
    }

    let sx = 0.5;
    const draw = (t) => {
      if (!stillTex && !cached) return;
      sx += (P.x - sx) * 0.08;
      let a, b, m = 0;
      if (cached && !failed) {
        const p = clamp(sx + 0.09 * (Math.sin(t / 1700) * 0.6 + Math.sin(t / 731 + 1) * 0.4), 0, 1) * (frames.length - 1);
        const i = Math.min(Math.floor(p), frames.length - 2);
        m = p - i; a = frames[i]; b = frames[i + 1];
      } else { a = b = stillTex; }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b);
      gl.uniform1f(uM, m);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      const r = rem();
      canvas.style.transform = `translate(${(-(P.x - 0.5) * 2 * 1.2 * r).toFixed(2)}px,${(-(P.y - 0.5) * 2 * 0.5 * r).toFixed(2)}px)`;
    };
    const loop = (t) => { if (!alive) return; draw(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      if (vid) { vid.pause(); vid.removeAttribute('src'); vid.load(); }
    };
  }, []);

  return noGl
    ? <div className="grass-fb" style={{ display: 'block' }} />
    : <canvas className="grass" ref={cv} width={1440} height={617} />;
}

import { useEffect, useRef, useState } from "react";
import { FRAG, VERT } from "./glassShader";
import { hasSlot, slotImage } from "../../data/runtime";

// Live glass molecule over water. A still poster (generated from this same shader) shows first, and stays for
// reduced motion or when WebGL is unavailable. The canvas fades in over it after the first frame.
const STILL_T = 5.0;

function layout(w: number, h: number) {
  const aspect = w / h;
  if (aspect >= 1.15) return { scale: 0.82, ox: 0.19 * aspect, oy: 0.04 };
  return { scale: 0.34 + 0.12 * aspect, ox: 0.02, oy: -0.1 };
}

function ShaderHero({ className = "" }: { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const cv = canvas.current, box = wrap.current;
    if (!cv || !box) return;
    const gl = cv.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
    if (!gl) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return; // the poster is the still frame

    const compile = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
    const vs = compile(gl.VERTEX_SHADER, VERT), fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "aPos"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(prog, n);
    const u = { res: U("uRes"), time: U("uTime"), mouse: U("uMouse"), off: U("uOffset"), scale: U("uScale"), fade: U("uFade") };

    let quality = Math.min(window.devicePixelRatio || 1, 1.5) * (window.innerWidth < 700 ? 0.75 : 1);
    const maxQ = quality;
    let w = 0, h = 0;
    const size = () => {
      const r = box.getBoundingClientRect();
      w = Math.max(2, Math.floor(r.width * quality)); h = Math.max(2, Math.floor(r.height * quality));
      cv.width = w; cv.height = h; gl.viewport(0, 0, w, h);
      const l = layout(r.width, r.height);
      gl.uniform2f(u.res, w, h); gl.uniform2f(u.off, l.ox, l.oy); gl.uniform1f(u.scale, l.scale); gl.uniform1f(u.fade, 1);
    };
    size();
    const ro = new ResizeObserver(size); ro.observe(box);

    let mx = 0, my = 0, tx = 0, ty = 0;
    const move = (e: PointerEvent) => { const r = box.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - 0.5) * 2; ty = -((e.clientY - r.top) / r.height - 0.5) * 2; };
    window.addEventListener("pointermove", move, { passive: true });

    let visible = true, raf = 0, last = performance.now(), t0 = last, slow = 0, frames = 0, first = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } });
    io.observe(box);
    const frame = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = now - last; last = now;
      // adaptive resolution: back off if frames run long
      if (dt > 34) slow++; else slow = Math.max(0, slow - 1);
      if (slow > 20 && quality > maxQ * 0.5) { quality *= 0.85; slow = 0; size(); }
      mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
      gl.uniform1f(u.time, STILL_T + (now - t0) / 1000); gl.uniform2f(u.mouse, mx, my);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (first && ++frames > 1) { first = false; setLive(true); }
      raf = requestAnimationFrame(frame);
    };
    const vis = () => { if (!document.hidden && visible && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    document.addEventListener("visibilitychange", vis);
    const lost = (e: Event) => { e.preventDefault(); setLive(false); if (raf) cancelAnimationFrame(raf); raf = 0; visible = false; };
    cv.addEventListener("webglcontextlost", lost);
    // A lost context is not rebuilt in place; the poster stays, which is a graceful end state.
    raf = requestAnimationFrame(frame);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      window.removeEventListener("pointermove", move); document.removeEventListener("visibilitychange", vis); cv.removeEventListener("webglcontextlost", lost);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return (
    <div ref={wrap} className={`absolute inset-0 overflow-hidden bg-emerald ${className}`} aria-hidden="true">
      <picture>
        <source media="(min-aspect-ratio: 23/20)" srcSet="/images/hero/water-wide.avif" type="image/avif" />
        <source media="(min-aspect-ratio: 23/20)" srcSet="/images/hero/water-wide.webp" type="image/webp" />
        <source srcSet="/images/hero/water-tall.avif" type="image/avif" />
        <img src="/images/hero/water-tall.webp" alt="" width={540} height={1000} fetchPriority="high" className="absolute inset-0 size-full object-cover" />
      </picture>
      <canvas ref={canvas} className={`absolute inset-0 size-full transition-opacity duration-1000 ${live ? "opacity-100" : "opacity-0"}`} />
    </div>
  );
}

// A photo uploaded in /admin (Website, Photos) replaces the animated glass hero.
function PhotoHero({ className = "" }: { className?: string }) {
  const wide = slotImage("hero.photo", ""), tall = slotImage("hero.photoMobile", wide);
  return (
    <div className={`absolute inset-0 overflow-hidden bg-emerald ${className}`} aria-hidden="true">
      <picture>
        <source media="(min-aspect-ratio: 23/20)" srcSet={wide} />
        <img src={tall} alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover" />
      </picture>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.88),rgba(255,255,255,0.55)_45%,rgba(255,255,255,0)_75%)]" />
    </div>
  );
}
export function GlassHero(props: { className?: string }) { return hasSlot("hero.photo") ? <PhotoHero {...props} /> : <ShaderHero {...props} />; }

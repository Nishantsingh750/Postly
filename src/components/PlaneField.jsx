import { useEffect, useRef } from "react";

/**
 * PlaneField — the Postly paper plane, flying.
 * Idle: it glides on a slow looping route across the hero, trailing a ribbon.
 * Pointer inside the hero: it steers toward your cursor with real momentum,
 * so it overshoots and swings round instead of snapping to the mouse.
 */
const TRAIL = 90;

export default function PlaneField({ className = "" }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0, h = 0, raf = 0, running = true, last = performance.now(), clock = 0;
    const plane = { x: 0, y: 0, vx: 2.4, vy: 0, a: 0, turn: 0 };
    const trail = [];
    const mouse = { x: 0, y: 0, seen: -99 };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!plane.x) { plane.x = w * 0.55; plane.y = h * 0.7; }
      if (reduced) drawStatic();
    };

    const route = (t) => ({
      x: w * (0.58 + 0.34 * Math.sin(t * 0.37)),
      y: h * (0.5 + 0.32 * Math.sin(t * 0.61 + 1.2)),
    });

    const drawPlane = () => {
      ctx.save();
      ctx.translate(plane.x, plane.y);
      ctx.rotate(plane.a);
      ctx.rotate(plane.turn * 0.6); // bank into turns
      const s = Math.min(1.25, Math.max(0.8, w / 900)) * 2;
      ctx.scale(s, s);
      ctx.shadowColor = "rgba(75,51,207,0.35)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = "#4338ca";
      ctx.beginPath(); // lower wing
      ctx.moveTo(14, 0); ctx.lineTo(-10, 8); ctx.lineTo(-3, 0); ctx.closePath(); ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); // upper wing
      ctx.moveTo(14, 0); ctx.lineTo(-10, -8); ctx.lineTo(-3, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#8b73ff";
      ctx.beginPath(); // keel
      ctx.moveTo(-3, 0); ctx.lineTo(-10, 8); ctx.lineTo(-6, 1.5); ctx.closePath(); ctx.fill();
      ctx.restore();
    };

    const drawTrail = () => {
      ctx.lineCap = "round";
      for (let i = 1; i < trail.length; i++) {
        const k = i / trail.length; // 0 old -> 1 new
        ctx.strokeStyle = `rgba(96,70,240,${0.5 * k * k})`;
        ctx.lineWidth = 1 + k * 5;
        ctx.beginPath();
        ctx.moveTo(trail[i - 1][0], trail[i - 1][1]);
        ctx.lineTo(trail[i][0], trail[i][1]);
        ctx.stroke();
      }
    };

    function drawStatic() {
      ctx.clearRect(0, 0, w, h);
      trail.length = 0;
      for (let i = 0; i < TRAIL; i++) {
        const p = route(i * 0.045 + 1);
        trail.push([p.x, p.y]);
      }
      const e = trail[trail.length - 1], p = trail[trail.length - 2];
      plane.x = e[0]; plane.y = e[1]; plane.a = Math.atan2(e[1] - p[1], e[0] - p[0]);
      drawTrail(); drawPlane();
    }

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      if (mouse.x >= 0 && mouse.x <= r.width && mouse.y >= 0 && mouse.y <= r.height) mouse.seen = clock;
    };

    const tick = (now) => {
      if (!running) return;
      const dt = Math.min((now - last) / 16.67, 3); // frames
      last = now; clock += dt / 60;

      const chasing = clock - mouse.seen < 2.5;
      const target = chasing ? mouse : route(clock);
      const dx = target.x - plane.x, dy = target.y - plane.y;
      const dist = Math.hypot(dx, dy) || 1;
      const speed = chasing ? Math.min(7, 1.5 + dist * 0.02) : 2.6;
      // steer: nudge velocity toward the target direction, preserving momentum
      plane.vx += ((dx / dist) * speed - plane.vx) * 0.045 * dt;
      plane.vy += ((dy / dist) * speed - plane.vy) * 0.045 * dt;
      plane.x += plane.vx * dt; plane.y += plane.vy * dt;
      const na = Math.atan2(plane.vy, plane.vx);
      let da = na - plane.a;
      while (da > Math.PI) da -= 2 * Math.PI;
      while (da < -Math.PI) da += 2 * Math.PI;
      plane.turn += (da * 6 - plane.turn) * 0.1;
      plane.a += da * 0.12 * dt;

      trail.push([plane.x, plane.y]);
      if (trail.length > TRAIL) trail.shift();

      ctx.clearRect(0, 0, w, h);
      drawTrail(); drawPlane();
      raf = requestAnimationFrame(tick);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    if (!reduced) {
      window.addEventListener("pointermove", onMove, { passive: true });
      raf = requestAnimationFrame(tick);
    }
    const onVis = () => {
      running = !document.hidden;
      if (running && !reduced) { last = performance.now(); raf = requestAnimationFrame(tick); }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}

import { useEffect, useRef, useState } from 'react';
import srcStatic from '../../assets/hero-pets.webp';
import srcStaticSmall from '../../assets/hero-pets-1000.webp';
import { prefersReducedMotion } from '../../hooks/motion';
import { createWarp, loadImage, spring, S, clamp, rand, DEG } from '../../lib/warp';

/*
  «Живе» фото першого екрана: пес і кіт стежать за курсором — плавно водять
  головою й очима вгору-вниз і в боки, не змінюючи пози (без різких поворотів).

  • Голова — невеликий зсув і нахил навколо шиї; морда зсувається трохи більше
    (паралакс глибини) — так рух читається як справжній поворот голови.
  • Очі — окремий зсув райдужки.
  • У пса «дихає» язик, у кота посмикується вухо.
  • Без WebGL або з «зменшеним рухом» показується звичайне фото.
*/

const W = 1881;
const H = 836;

const DOG_EYES = [930, 140];
const CAT_EYES = [1238, 395];
const sat = (v, k) => v / (Math.abs(v) + k);

function deformers(st, t) {
  const dy = st.dogYaw.x, dp = st.dogPitch.x, cy = st.catYaw.x, cp = st.catPitch.x;
  const pant = Math.sin(t * 7.5) * (0.035 + st.excite * 0.03);
  const breathe = Math.sin(t * 1.9) * 0.006;
  return [
    [860, 560, 300, 170, 860, 700, 0, 1 + breathe, 0, 0, 0.2, 1 + breathe * 0.5],
    // голова пса
    [880, 215, 235, 205, 870, 440, dy * 5 * DEG + dp * 2.6 * DEG, 1, dy * 16, dp * 15, 0.45, 1],
    // морда й ніс — рухаються більше за голову
    [985, 222, 125, 112, 985, 222, 0, 1, dy * 16, dp * 16, 0.3, 1],
    // очі
    [867, 145, 17, 14, 867, 145, 0, 1, dy * 4.6, dp * 4.6, 0.35, 1],
    [992, 133, 11, 10, 992, 133, 0, 1, dy * 3.4, dp * 3.6, 0.35, 1],
    // язик
    [994, 298, 66, 46, 994, 262, 0, 1 + pant, 0, 0, 0.25, 1 + pant * 0.3],
    // кіт
    [1207, 408, 128, 150, 1200, 570, cy * 4 * DEG + cp * 2 * DEG, 1, cy * 12, cp * 12, 0.45, 1],
    [1252, 440, 72, 62, 1252, 440, 0, 1, cy * 12, cp * 12, 0.3, 1],
    [1200, 393, 17, 15, 1200, 393, 0, 1, cy * 5, cp * 4.6, 0.4, 1],
    [1134, 298, 44, 62, 1142, 348, st.earL.x * DEG, 1, 0, 0, 0.35, 1],
  ];
}

export default function PetsGaze({ className = '' }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    const warp = createWarp(canvas, { srcW: W, srcH: H });
    if (!warp) return undefined;

    const st = {
      t: 0,
      dogYaw: S(), dogPitch: S(), catYaw: S(), catPitch: S(), earL: S(),
      pointer: null, lastMove: -1e9,
      wander: { x: W, y: 0, next: 0 },
      twitch: { at: -1, next: 2 },
      excite: 0,
    };

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      st.pointer = { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
      st.lastMove = st.t;
    };

    let loaded = false;
    let raf = 0;
    let running = false;
    let last = performance.now();

    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      st.t += dt;
      const t = st.t;
      const f = dt * 60;

      const idle = !st.pointer || t - st.lastMove > 4;
      if (idle && t > st.wander.next) {
        const spots = [
          { x: W * 1.1, y: -H * 0.2 }, { x: W * 0.3, y: H * 0.1 }, { x: W * 0.6, y: H * 1.1 },
          { x: W * 0.85, y: -H * 0.4 }, { x: W * 0.95, y: H * 0.7 },
        ];
        st.wander = { ...spots[Math.floor(Math.random() * spots.length)], next: t + rand(2.6, 4.8) };
      }
      const tg = idle ? st.wander : st.pointer;
      const aim = (eyes) => ({
        yaw: clamp(sat(tg.x - eyes[0], 480) * 1.15, -1, 1),
        pitch: clamp(sat(tg.y - eyes[1], 260) * 1.2, -1, 1),
      });
      const d = aim(DOG_EYES);
      const c = aim(CAT_EYES);
      // м’які пружини без перескоку: пес трохи жвавіший, кіт — лінивий
      spring(st.dogYaw, d.yaw, 0.035 * f, 0.86);
      spring(st.dogPitch, d.pitch, 0.035 * f, 0.86);
      spring(st.catYaw, c.yaw, 0.024 * f, 0.88);
      spring(st.catPitch, c.pitch, 0.024 * f, 0.88);

      const near = st.pointer && !idle && Math.hypot(st.pointer.x - 900, st.pointer.y - 250) < 450;
      st.excite += ((near ? 1 : 0) - st.excite) * 0.04;
      if (t > st.twitch.next) st.twitch = { at: t, next: t + rand(2.5, 6) };
      spring(st.earL, t - st.twitch.at < 0.18 ? -9 : 0, 0.35, 0.55);

      if (loaded) warp.draw(deformers(st, t));
      if (running) raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running || !loaded) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    let visible = true;
    const resize = () => {
      const r = wrap.getBoundingClientRect();
      warp.resize(r.width, r.height);
    };
    const need = wrap.getBoundingClientRect().width * Math.min(window.devicePixelRatio || 1, 2);
    let alive = true;
    loadImage(need > 1100 ? srcStatic : srcStaticSmall)
      .then((img) => {
        if (!alive) return;
        warp.setTexture('uTexA', img);
        loaded = true;
        resize();
        setReady(true);
        if (visible && !document.hidden) start();
      })
      .catch(() => {});

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      visible && !document.hidden ? start() : stop();
    });
    io.observe(wrap);
    const ro = new ResizeObserver(() => loaded && resize());
    ro.observe(wrap);
    const onVis = () => (visible && !document.hidden ? start() : stop());
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onMove, { passive: true });

    return () => {
      alive = false;
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onMove);
      warp.destroy();
    };
  }, []);

  return (
    <div ref={wrapRef} className={`pets-gaze ${ready ? 'is-live' : ''} ${className}`}>
      <img
        className="pets-gaze__img"
        src={srcStaticSmall}
        srcSet={`${srcStaticSmall} 1000w, ${srcStatic} 1881w`}
        sizes="(max-width: 767px) 120vw, 860px"
        width={W}
        height={H}
        alt="Золотистий ретривер і сірий пухнастий кіт поруч із мискою корму, лежанкою та клубочком"
        fetchpriority="high"
      />
      <canvas ref={canvasRef} className="pets-gaze__canvas" aria-hidden="true" />
    </div>
  );
}

import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../../hooks/motion';

/*
  Кастомний курсор-лапка (лише для миші/тачпада).
  • слідує за вказівником без затримки, нахиляється в бік руху;
  • над посиланнями й кнопками збільшується і зафарбовується;
  • при кліку «натискає» і залишає слід лапки, що згасає;
  • над полями вводу ховається — там лишається звичайний текстовий курсор.
*/

const PAW = (
  <>
    <path d="M13 4C13 5.10457 12.1046 6 11 6C9.89543 6 9 5.10457 9 4C9 2.89543 9.89543 2 11 2C12.1046 2 13 2.89543 13 4Z" />
    <path d="M20 8C20 9.10457 19.1046 10 18 10C16.8954 10 16 9.10457 16 8C16 6.89543 16.8954 6 18 6C19.1046 6 20 6.89543 20 8Z" />
    <path d="M22 16C22 17.1046 21.1046 18 20 18C18.8954 18 18 17.1046 18 16C18 14.8954 18.8954 14 20 14C21.1046 14 22 14.8954 22 16Z" />
    <path d="M9 10C9.6566 10 10.3068 10.1293 10.9134 10.3806C11.52 10.6319 12.0712 11.0002 12.5355 11.4645C12.9998 11.9288 13.3681 12.48 13.6194 13.0866C13.8707 13.6932 14 14.3434 14 15V18.5C13.9997 19.3365 13.6999 20.1452 13.1548 20.7796C12.6097 21.4141 11.8554 21.8324 11.0286 21.9587C10.2017 22.085 9.35695 21.9111 8.64729 21.4683C7.93763 21.0255 7.41001 20.3432 7.16 19.545C6.73333 18.1683 5.83333 17.2667 4.46 16.84C3.66218 16.5901 2.98016 16.0629 2.53735 15.3538C2.09455 14.6446 1.92021 13.8004 2.04588 12.9739C2.17155 12.1473 2.58893 11.3931 3.2225 10.8476C3.85607 10.3021 4.66396 10.0015 5.5 10H9Z" />
  </>
);

export function PawIcon({ size = 24, className = '', filled = false, ...rest }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...rest}
    >
      {PAW}
    </svg>
  );
}

const INTERACTIVE = 'a, button, [role="button"], label, select, summary, .is-clickable';
const TEXTUAL = 'input:not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]), textarea, [contenteditable="true"]';

export default function PawCursor() {
  const ref = useRef(null);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!fine.matches) return;
    const el = ref.current;
    const root = document.documentElement;
    root.classList.add('has-paw-cursor');
    const calm = prefersReducedMotion();

    let x = -100;
    let y = -100;
    let px = x;
    let tilt = 0;
    let tiltV = 0;
    let raf = 0;
    let hover = false;
    let down = false;
    let hidden = true;

    const paint = () => {
      raf = 0;
      if (!calm) {
        const vx = x - px;
        px = x;
        tiltV = (tiltV + (clampN(vx * 1.6, -28, 28) - tilt) * 0.18) * 0.72;
        tilt += tiltV;
        if (Math.abs(tiltV) > 0.05 || Math.abs(tilt) > 0.05) schedule();
      }
      const s = (hover ? 1.35 : 1) * (down ? 0.82 : 1);
      el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${tilt.toFixed(2)}deg) scale(${s})`;
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };

    const onMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      x = e.clientX;
      y = e.clientY;
      const t = e.target instanceof Element ? e.target : null;
      const textual = t && t.closest(TEXTUAL);
      const h = !!(t && !textual && t.closest(INTERACTIVE));
      if (h !== hover) {
        hover = h;
        el.classList.toggle('is-hover', h);
      }
      const hide = !!textual;
      if (hide !== hidden) {
        hidden = hide;
        el.classList.toggle('is-hidden', hide);
      }
      schedule();
    };
    const onDown = (e) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      down = true;
      schedule();
      if (!calm && !hidden) stamp(e.clientX, e.clientY);
    };
    const onUp = () => {
      down = false;
      schedule();
    };
    const onLeave = () => {
      hidden = true;
      el.classList.add('is-hidden');
    };
    const onEnter = () => {
      hidden = false;
      el.classList.remove('is-hidden');
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('mouseenter', onEnter);
    return () => {
      root.classList.remove('has-paw-cursor');
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('mouseenter', onEnter);
    };
  }, []);

  return (
    <div ref={ref} className="paw-cursor-el is-hidden" aria-hidden="true">
      <PawIcon size={30} />
    </div>
  );
}

function clampN(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

// Слід лапки на місці кліку
function stamp(x, y) {
  const s = document.createElement('div');
  s.className = 'paw-stamp';
  s.style.left = `${x}px`;
  s.style.top = `${y}px`;
  s.style.setProperty('--r', `${Math.round(Math.random() * 40 - 20)}deg`);
  s.innerHTML =
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.05c-.43-1.38-1.33-2.28-2.7-2.7A3.5 3.5 0 0 1 5.5 10z"/></svg>';
  document.body.appendChild(s);
  s.addEventListener('animationend', () => s.remove());
}

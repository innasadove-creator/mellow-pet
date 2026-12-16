import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import catSitSrc from '../../assets/cat-sit.webp';
import walkSheetSrc from '../../assets/cat-walk-sheet.webp';
import ballSrc from '../../assets/yarn-ball.webp';
import { createWarp, loadImage, spring, S, clamp, rand, DEG } from '../../lib/warp';
import { prefersReducedMotion } from '../../hooks/motion';

/*
  Кіт із клубочком — постійний герой сайту.
  Живе внизу екрана й «спускається» сторінкою разом із користувачем.

  • Хода — покадрова анімація з розкадровки (15 кадрів, 5×3 у спрайті).
    Між сусідніми кадрами — плавне перехресне змішування, а темп кроків
    прив’язаний до швидкості руху, тож лапи не «ковзають».
  • Скрол → кіт встає (кадр 1) і йде, ведучи клубочок лапою, як футболіст м’яч:
    клубочок котиться поруч, не відривається й не тікає за край.
  • Біля краю екрана кіт із клубочком виходять разом і з’являються з іншого боку.
  • Скрол зупинився → кіт сідає біля клубочка; довго на сторінці → грається лапою,
    час від часу встає й відводить клубочок трохи далі.
  • Сидячи, стежить очима й головою за курсором (WebGL-деформація фото).
  • Клік по коту — «мур», по клубочку — легкий удар, кіт іде слідом.
*/

const SIT = { w: 975, h: 1316 };
const SHEET = { cols: 5, rows: 3, fw: 360, fh: 336 };
const STAND = 0; // кадр «початок руху»
const LOOP_FROM = 1; // цикл ходи: кадри 2…15
const LOOP_LEN = 14;

function sitDefs(st, t) {
  const yaw = st.yaw.x;
  const pitch = st.pitch.x;
  const b = Math.sin(t * 1.8) * 0.008;
  return [
    [500, 760, 340, 320, 500, 1300, 0, 1 + b, 0, 0, 0.3, 1 + b * 0.6],
    [580, 260, 270, 240, 580, 540, yaw * 4.5 * DEG + pitch * 2.5 * DEG, 1, yaw * 14, pitch * 12, 0.45, 1],
    [690, 300, 120, 100, 690, 300, 0, 1, yaw * 14, pitch * 12, 0.3, 1],
    [563, 248, 30, 26, 563, 248, 0, 1, yaw * 7, pitch * 6, 0.4, 1],
    [718, 250, 24, 22, 718, 250, 0, 1, yaw * 6, pitch * 5.5, 0.4, 1],
    [430, 110, 70, 100, 455, 200, st.earL.x * DEG, 1, 0, 0, 0.35, 1],
    [720, 100, 60, 90, 700, 175, st.earR.x * DEG, 1, 0, 0, 0.35, 1],
    [170, 1150, 200, 150, 380, 1195, (Math.sin(t * 1.4) * 4 + st.tailFlick.x) * DEG, 1, 0, 0, 0.25, 1],
    [505, 1180, 100, 160, 505, 1040, 0, 1, st.paw.x * 0.25, -st.paw.x, 0.3, 1],
  ];
}

export default function CatCompanion() {
  const { pathname } = useLocation();
  const rootRef = useRef(null);
  const catRef = useRef(null);
  const sitRef = useRef(null);
  const walkRef = useRef(null);
  const ballRef = useRef(null);
  const shadowRef = useRef(null);
  const bubbleRef = useRef(null);
  const homeRef = useRef(pathname === '/');
  const [calm] = useState(prefersReducedMotion);

  useEffect(() => {
    homeRef.current = pathname === '/';
  }, [pathname]);

  useEffect(() => {
    if (calm) return;
    const root = rootRef.current;
    const sitW = createWarp(sitRef.current, { srcW: SIT.w, srcH: SIT.h });
    const wctx = walkRef.current.getContext('2d');
    let sheet = null;
    let sitReady = false;

    const st = {
      t: 0,
      x: window.innerWidth * 0.8,
      v: 0,
      dir: -1,
      shown: false,
      appear: 0,
      walk: S(0),
      slowFor: 0,
      frame: 0, // позиція в циклі ходи (дробова)
      started: 0, // скільки триває хода (для кадру «початок руху»)
      ball: { x: window.innerWidth * 0.8 - 80, vx: 0, y: 0, vy: 0, rot: 0 },
      lastScroll: -1e9,
      sv: 0,
      lastY: window.scrollY,
      chase: false,
      nextPlay: 4,
      nextWander: 14,
      yaw: S(), pitch: S(), earL: S(), earR: S(), paw: S(), tailFlick: S(),
      nextTwitch: 2, twitch: null, twitchAt: 0,
      pointer: null, lastMove: -1e9,
      purr: 0,
    };

    // Розміри: кіт ~116px заввишки на десктопі, ~82px на телефоні
    let D;
    const sizeAll = () => {
      const small = window.innerWidth < 768;
      const cat = small ? 82 : 116;
      const hW = cat / 0.875; // кадр має невеликі поля
      D = {
        hW, wW: (hW * SHEET.fw) / SHEET.fh, body: cat * 1.3,
        hS: small ? 96 : 134, r: small ? 15 : 21, ground: small ? 8 : 12,
      };
      D.wS = (D.hS * 420) / 567;
      root.style.setProperty('--hw', `${D.hW}px`);
      root.style.setProperty('--ww', `${D.wW}px`);
      root.style.setProperty('--hs', `${D.hS}px`);
      root.style.setProperty('--ws', `${D.wS}px`);
      root.style.setProperty('--br', `${D.r * 2}px`);
      root.style.setProperty('--ground', `${D.ground}px`);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      walkRef.current.width = Math.round(D.wW * dpr);
      walkRef.current.height = Math.round(D.hW * dpr);
      sitW?.resize(D.wS, D.hS);
    };
    sizeAll();

    loadImage(walkSheetSrc).then((img) => {
      sheet = img;
      root.classList.add('has-sheet');
    }).catch(() => {});
    loadImage(catSitSrc).then((img) => {
      if (!sitW) return;
      sitW.setTexture('uTexA', img);
      sitReady = true;
      root.classList.add('is-gl');
    }).catch(() => {});

    const drawWalk = (pos) => {
      if (!sheet) return;
      const c = walkRef.current;
      wctx.clearRect(0, 0, c.width, c.height);
      const i0 = Math.floor(pos);
      const k = pos - i0;
      const idx = (n) => (n === STAND ? STAND : LOOP_FROM + (((n - LOOP_FROM) % LOOP_LEN) + LOOP_LEN) % LOOP_LEN);
      const a = idx(i0);
      const b = i0 === STAND ? LOOP_FROM : idx(i0 + 1);
      const blit = (n, alpha) => {
        if (alpha <= 0.01) return;
        const sx = (n % SHEET.cols) * SHEET.fw;
        const sy = Math.floor(n / SHEET.cols) * SHEET.fh;
        wctx.globalAlpha = alpha;
        wctx.drawImage(sheet, sx, sy, SHEET.fw, SHEET.fh, 0, 0, c.width, c.height);
      };
      // плавне змішування: наступний кадр проявляється поверх поточного
      blit(a, 1);
      // кадр тримається, і лише в останній третині плавно перетікає в наступний
      const m = clamp((k - 0.62) / 0.38, 0, 1);
      blit(b, m * m * (3 - 2 * m));
      wctx.globalAlpha = 1;
    };

    const onScroll = () => {
      st.lastScroll = st.t;
    };
    const onMove = (e) => {
      st.pointer = { x: e.clientX, y: e.clientY };
      st.lastMove = st.t;
    };
    const kickBall = () => {
      const b = st.ball;
      const inward = b.x < window.innerWidth / 2 ? 1 : -1;
      b.vx = inward * rand(4.5, 6.5);
      b.vy = -rand(4, 6);
      st.chase = true;
      st.nextPlay = st.t + 6;
    };
    const purr = () => {
      st.purr = 1.8;
      st.tailFlick.v += 6;
    };
    const ballEl = ballRef.current;
    const catEl = catRef.current;
    ballEl.addEventListener('click', kickBall);
    catEl.addEventListener('click', purr);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('resize', sizeAll);

    let raf = 0;
    let last = performance.now();

    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      st.t += dt;
      const t = st.t;
      const f = dt * 60;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const b = st.ball;
      const front = () => st.x + st.dir * D.wW * 0.36; // передні лапи

      // швидкість скролу
      const y = window.scrollY;
      st.sv += ((y - st.lastY) / Math.max(f, 0.5) - st.sv) * 0.18;
      st.lastY = y;

      // показ: на головній кіт з’являється після першого екрана й викочує свій клубочок
      const want = homeRef.current ? y > vh * 0.55 : true;
      if (want && !st.shown) {
        st.shown = true;
        st.dir = st.sv >= 0 ? 1 : -1;
        st.x = st.dir > 0 ? -D.wW * 0.6 : vw + D.wW * 0.6;
        b.x = front() + st.dir * D.r * 1.2;
        b.y = 0;
        b.vx = st.dir * 4.8; // штовхає клубочок на екран і йде слідом
        st.chase = true;
      }
      if (!want && st.shown && y < vh * 0.3) st.shown = false;
      st.appear += ((st.shown ? 1 : 0) - st.appear) * 0.12;

      // бажана швидкість ходи
      const scrolling = t - st.lastScroll < 0.3 && Math.abs(st.sv) > 0.5;
      let target = 0;
      if (scrolling) {
        target = clamp(st.sv * 0.25, -3.4, 3.4);
        if (Math.abs(target) < 1.4) target = Math.sign(target) * 1.4;
      } else if (st.chase) {
        const gap = b.x - front();
        if (Math.abs(gap) > D.r * 1.8 || Math.abs(b.vx) > 1) {
          target = clamp(gap * 0.035, -2.4, 2.4);
          if (Math.abs(target) < 1.3) target = Math.sign(gap) * 1.3;
        } else {
          st.chase = false;
          st.nextPlay = t + rand(2.5, 4);
        }
      }
      // плавний розгін і гальмування
      st.v += (target - st.v) * (Math.abs(target) > Math.abs(st.v) ? 0.05 : 0.08) * f;
      if (Math.abs(st.v) > 0.3) {
        const nd = st.v > 0 ? 1 : -1;
        if (nd !== st.dir) {
          // розворот: кіт підчіплює клубочок лапою й перекочує його собі наперед
          st.dir = nd;
          st.sweepAt = st.t;
          if ((b.x - front()) * st.dir < D.r) {
            b.vx = st.dir * (Math.abs(st.v) + rand(6.5, 8));
            b.vy = -rand(2.5, 4);
          }
        }
      }
      st.x += st.v * f;

      // поза
      const moving = Math.abs(st.v) > 0.4;
      st.slowFor = moving ? 0 : st.slowFor + dt;
      spring(st.walk, moving || st.slowFor < 0.3 ? 1 : 0, 0.14, 0.7);
      st.walk.x = clamp(st.walk.x, 0, 1);
      if (moving) {
        st.started += dt;
        // спокійний темп: ~5–8 кадрів/с, прив’язаний до швидкості, щоб лапи не «мельтешили»
        const fps = clamp(Math.abs(st.v) * 2.3, 4, 8);
        if (st.started > 0.18) st.frame += fps * dt;
      } else {
        st.started = 0;
        st.frame = 0;
      }
      const framePos = st.started <= 0.18 ? STAND : LOOP_FROM + st.frame;

      // клубочок: ведення лапою — котиться поруч і не відривається
      const lead = (b.x - front()) * st.dir;
      if (moving && lead > -D.r && lead < D.r * 0.9) {
        b.vx = st.v * 1.18 + st.dir * rand(0.6, 1.4);
        if (b.y > -1 && Math.random() < 0.12) b.vy = -rand(2, 3.5);
      }
      if (moving && lead > D.r * 2.6) b.vx *= 0.9; // занадто далеко — пригальмовує, кіт наздоганяє
      // клубочок опинився позаду — котиться навздогін і виходить наперед, а не лишається за котом
      if (moving && lead < -D.r) {
        const want = st.v + st.dir * 7;
        b.vx += (want - b.vx) * 0.25 * f;
        if (b.y > -1 && t - (st.sweepAt || 0) > 0.6) {
          b.vy = -rand(2, 3.5);
          st.sweepAt = t;
        }
      }
      {
        b.vy += 0.55 * f;
        b.y += b.vy * f;
        if (b.y > 0) {
          b.y = 0;
          b.vy = Math.abs(b.vy) > 1.5 ? -b.vy * 0.45 : 0;
        }
        b.vx *= Math.pow(0.97, f);
        b.x += b.vx * f;
        b.rot += ((b.vx * f) / D.r) * (180 / Math.PI);
      }

      // вихід за край і поява з іншого боку — кіт і клубочок разом
      const pairOut = st.dir > 0 ? Math.min(st.x - D.wW / 2, b.x - D.r) > vw : Math.max(st.x + D.wW / 2, b.x + D.r) < 0;
      if (moving && pairOut) {
        const shift = st.dir > 0 ? -(vw + D.wW * 1.6) : vw + D.wW * 1.6;
        st.x += shift;
        b.x += shift;
      }
      // без ходи клубочок відбивається від країв і не зникає з екрана
      if (!moving) {
        if (b.x < D.r) { b.x = D.r; b.vx = Math.abs(b.vx) * 0.5; }
        if (b.x > vw - D.r) { b.x = vw - D.r; b.vx = -Math.abs(b.vx) * 0.5; }
        if (st.x < D.wW * 0.4) st.chase = true;
        if (st.x > vw - D.wW * 0.4) st.chase = true;
      }

      // гра, коли користувач довго на сторінці
      const sitting = st.walk.x < 0.2;
      if (st.shown && !scrolling && !st.chase && sitting && t > st.nextPlay) {
        if (t > st.nextWander && Math.random() < 0.5) {
          st.paw.v += 26;
          const inward = b.x < vw * 0.3 ? 1 : b.x > vw * 0.7 ? -1 : Math.random() < 0.5 ? 1 : -1;
          b.vx = inward * rand(3, 4.5);
          b.vy = -rand(2.5, 4);
          st.chase = true;
          st.nextWander = t + rand(12, 20);
        } else {
          st.paw.v += 26;
          setTimeout(() => {
            b.vy = -rand(4, 6);
            b.vx += st.dir * rand(0.4, 1.2) * (Math.random() < 0.35 ? -1 : 1);
          }, 120);
          st.nextPlay = t + rand(2.2, 4.2);
        }
      }
      if (!scrolling && !st.chase && sitting && Math.abs(b.x - front()) > D.wW * 0.8) st.chase = true;

      // погляд сидячого кота: курсор → клубочок
      const mirrored = st.dir < 0;
      const catTop = vh - D.ground - D.hS * 0.8;
      let lx, ly;
      if (st.pointer && t - st.lastMove < 3) {
        lx = st.pointer.x; ly = st.pointer.y;
      } else {
        lx = b.x; ly = vh - D.ground - D.r + b.y;
      }
      const yawS = clamp((lx - st.x) / (Math.abs(lx - st.x) + 260), -1, 1) * (mirrored ? -1 : 1);
      const pitchS = clamp((ly - catTop) / (Math.abs(ly - catTop) + 200), -1, 1);
      spring(st.yaw, yawS, 0.045 * f, 0.84);
      spring(st.pitch, pitchS, 0.045 * f, 0.84);
      spring(st.paw, 0, 0.12, 0.72);
      st.paw.x = Math.max(0, st.paw.x);
      spring(st.tailFlick, 0, 0.08, 0.85);
      if (t > st.nextTwitch) {
        st.twitch = Math.random() > 0.5 ? 'L' : 'R';
        st.twitchAt = t;
        st.nextTwitch = t + rand(2.5, 6);
      }
      const tw = t - st.twitchAt < 0.18;
      spring(st.earL, tw && st.twitch === 'L' ? -10 : 0, 0.35, 0.55);
      spring(st.earR, tw && st.twitch === 'R' ? 9 : 0, 0.35, 0.55);
      st.purr = Math.max(0, st.purr - dt);

      // запис у DOM
      const wk = st.walk.x;
      const sitOffset = st.dir * D.wW * 0.16;
      const cx = st.x + sitOffset * (1 - wk);
      catEl.style.opacity = st.appear.toFixed(3);
      catEl.style.visibility = st.appear < 0.02 ? 'hidden' : 'visible';
      ballEl.style.opacity = st.appear.toFixed(3);
      ballEl.style.visibility = st.appear < 0.02 ? 'hidden' : 'visible';
      catEl.style.transform = `translate3d(${cx.toFixed(1)}px, 0, 0)`;
      sitRef.current.parentElement.style.opacity = (1 - wk).toFixed(3);
      sitRef.current.parentElement.style.transform = `translateX(-50%) scaleX(${mirrored ? -1 : 1}) scale(${(0.95 + 0.05 * (1 - wk)).toFixed(3)})`;
      walkRef.current.parentElement.style.opacity = wk.toFixed(3);
      walkRef.current.parentElement.style.transform = `translateX(-50%) scaleX(${st.dir > 0 ? -1 : 1})`;
      shadowRef.current.style.transform = `translateX(-50%) scaleX(${(0.8 + wk * 0.5).toFixed(3)})`;
      ballEl.style.transform = `translate3d(${(b.x - D.r).toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotate(${b.rot.toFixed(1)}deg)`;
      const pk = st.purr > 0 ? Math.min(1, st.purr * 4, (1.8 - st.purr) * 8) : 0;
      bubbleRef.current.style.opacity = pk.toFixed(2);
      bubbleRef.current.style.transform = `translate(-50%, ${(-(1.8 - st.purr) * 12).toFixed(1)}px) scale(${(0.7 + pk * 0.3).toFixed(2)})`;

      if (st.appear > 0.02) {
        if (wk < 0.99 && sitReady) sitW.draw(sitDefs(st, t));
        if (wk > 0.01) drawWalk(framePos);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const onVis = () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVis);
      ballEl.removeEventListener('click', kickBall);
      catEl.removeEventListener('click', purr);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', sizeAll);
      sitW?.destroy();
    };
  }, [calm]);

  if (calm) {
    return (
      <div className="companion companion--static" aria-hidden="true">
        <img className="companion__static-cat" src={catSitSrc} alt="" />
        <img className="companion__static-ball" src={ballSrc} alt="" />
      </div>
    );
  }

  return (
    <div ref={rootRef} className="companion" aria-hidden="true">
      <div ref={catRef} className="companion__cat" title="Погладити кота">
        <span ref={shadowRef} className="companion__shadow" />
        <div className="companion__pose companion__pose--sit">
          <img src={catSitSrc} alt="" />
          <canvas ref={sitRef} />
        </div>
        <div className="companion__pose companion__pose--walk">
          <canvas ref={walkRef} />
        </div>
        <span ref={bubbleRef} className="companion__bubble">мур ♥</span>
      </div>
      <img ref={ballRef} className="companion__ball" src={ballSrc} alt="" title="Кинути клубочок" draggable="false" />
    </div>
  );
}

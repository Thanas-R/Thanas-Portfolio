import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import roomImage from '@/assets/404.webp';
import haunterImage from '@/assets/haunter.png';
import NoiseRain from './NoiseRain';
import SocialScroll from './SocialScroll';
import FaultyTerminal from './FaultyTerminal';
import FishLoader from '@/components/ui/fish-loader';
import PaperCrumple from '@/components/ui/paper-crumple';
import { BackButton } from '@/components/ui/back-button';
import manuscript from '@/assets/manuscript.jpg';

const ROOM_ASPECT = 1672 / 941;

/**
 * ─────────────────────────────────────────────────────────────
 * BOOK SPINES — how to edit
 * ─────────────────────────────────────────────────────────────
 * All values are percentages of the room artwork (1672 × 941).
 *
 *   left    horizontal centre of the spine      0 = left, 100 = right
 *   top     TOP edge of the spine                0 = top, 100 = bottom
 *   height  how long the spine is                16 = tall, 8 = short
 *   width   how thick the spine is               ≈3 = normal, 4 = chunky
 *   tilt    lean in degrees                      negative = lean left
 *   label   the single word written on the spine
 *   shape   the pentagon outline (see below)
 *
 * Shape is five points in the spine's own 0–100 box, written as:
 *   topLeft / peakX / peakY / topRight / bottomRight / bottomLeft
 * The top edge bends at (peakX, peakY). If topLeft < topRight the left end
 * is taller; swap those two values to make the right end taller.
 *
 * Percentages map straight onto the artwork, so you can measure a book in
 * any image editor and convert:
 *   left   = xCentre / 1672 * 100
 *   top    = yTop    / 941  * 100
 *   height = yBottom-yTop / 941 * 100
 *   width  = xRight-xLeft / 1672 * 100
 *
 * Example — swap left/right height on "home":
 *   { topLeft: 0, peakX: 34, peakY: 4, topRight: 10, bottomRight: 100, bottomLeft: 95 }
 *   makes the left end taller (left runs 0 → 95, right runs 10 → 100).
 *   Set topLeft: 10 / topRight: 0 and bottomLeft: 100 / bottomRight: 95 to
 *   flip the taller end to the right.
 *
 * The four spines sit on real books in the painting:
 *   upper shelf → blogs (tall red book) + resume (short green book)
 *   lower shelf → home (red book) + projects (dark book)
 *
 * To line one up: open /404?edit, then change left/top/height/width slowly.
 * The dashed rectangle in edit mode is the clickable spine exactly.
 * Nothing else needs changing — the outline and text follow these values.
 *
 * Sizes live in src/styles/notfound.css:
 *   .nf-book-face         hover outline inset + stroke (corner sharpness)
 *   .nf-book-title        label font size / letter spacing
 *   .nf-social-link       social icon button size
 *   .nf-paper-grid        social icon columns + gap on the paper sheet
 *   .nf-paper-credits     credit line type on the paper sheet
 * ─────────────────────────────────────────────────────────────
 */
type BookShape = {
  topLeft: number;
  peakX: number;
  peakY: number;
  topRight: number;
  bottomRight: number;
  bottomLeft: number;
};

const BOOKS: {
  label: string;
  to: string;
  left: number;
  top: number;
  height: number;
  width: number;
  tilt: number;
  shape: BookShape;
}[] = [
  {
    label: 'home',
    to: '/',
    left: 6.05,
    top: 36.1,
    height: 21.7,
    width: 2.4,
    tilt: -0.2,
    /* Left end taller. */
    shape: { topLeft: 2, peakX: 34, peakY: 3, topRight: 7, bottomRight: 100, bottomLeft: 100 },
  },
  {
    label: 'projects',
    to: '/projects',
    left: 9.35,
    top: 38.25,
    height: 19.5,
    width: 1.9,
    tilt: -4.1,
    /* Right end taller — the spine leans into the shelf. */
    shape: { topLeft: 1, peakX: 31, peakY: 3, topRight: 7, bottomRight: 102, bottomLeft: 100 },
  },
  {
    label: 'blogs',
    to: '/blogs',
    left: 5.4,
    top: 14.9,
    height: 16.2,
    width: 1.61,
    tilt: 0.2,
    /* Left end taller. */
    shape: { topLeft: 3, peakX: 30, peakY: 3, topRight: 9, bottomRight: 98, bottomLeft: 92 },
  },
  {
    label: 'resume',
    to: '/resume',
    left: 8.58,
    top: 19.8,
    height: 11.9,
    width: 1.78,
    tilt: -1.5,
    /* Right end taller. */
    shape: { topLeft: 0, peakX: 60, peakY: 5, topRight: 9, bottomRight: 107, bottomLeft: 98 },
  },
];

const INVADER_ROWS = [
  '00100000100',
  '00010001000',
  '00111111100',
  '01101110110',
  '11111111111',
  '10111111101',
  '10100000101',
  '00011011000',
];

const Invader = ({ className = '', style }: { className?: string; style?: React.CSSProperties }) => (
  <svg
    className={className}
    style={style}
    viewBox="0 0 11 8"
    fill="currentColor"
    aria-hidden="true"
    shapeRendering="crispEdges"
  >
    {INVADER_ROWS.flatMap((row, y) =>
      row.split('').map((cell, x) =>
        cell === '1' ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" /> : null,
      ),
    )}
  </svg>
);

type BurstPoint = { id: number; x: number; y: number };
type Bubble = { id: number; text: string; x: number; y: number; align: 'left' | 'right' };
type ZoomPhase = 'idle' | 'in' | 'open' | 'out';

const BURST_MAX = 5;
const BURST_LIFE = 760;
const BURST_COOLDOWN = 130;
const IDLE_EVENT_MIN = 15000;
const IDLE_EVENT_MAX = 20000;

const Burst = ({ x, y }: { x: number; y: number }) => {
  const particles = useMemo(
    () =>
      Array.from({ length: 13 }).map((_, index) => {
        const angle = (Math.PI * 2 * index) / 13 + Math.random() * 0.36;
        const distance = 46 + Math.random() * 190;
        return {
          id: index,
          dx: Math.cos(angle) * distance,
          dy: Math.sin(angle) * distance * 0.74,
          size: 11 + Math.random() * 15,
          delay: Math.random() * 0.035,
          duration: 0.46 + Math.random() * 0.2,
          rotation: -36 + Math.random() * 72,
          scale: 0.8 + Math.random() * 0.6,
        };
      }),
    [],
  );

  return (
    <div className="nf-burst" style={{ left: `${x}%`, top: `${y}%` }} aria-hidden="true">
      {particles.map(particle => (
        <Invader
          key={particle.id}
          className="nf-invader"
          style={
            {
              '--dx': `${particle.dx}px`,
              '--dy': `${particle.dy}px`,
              '--size': `${particle.size}px`,
              '--delay': `${particle.delay}s`,
              '--dur': `${particle.duration}s`,
              '--rot': `${particle.rotation}deg`,
              '--scale': particle.scale,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};

const SparkleBurst = () => {
  const particles = useMemo(
    () =>
      Array.from({ length: 14 }).map((_, index) => {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.7;
        const distance = 12 + Math.random() * 46;
        return {
          id: index,
          dx: `${Math.cos(angle) * distance}px`,
          dy: `${Math.sin(angle) * distance}px`,
          size: `${1.5 + Math.random() * 3.2}px`,
          delay: `${Math.random() * 0.34}s`,
          dur: `${0.8 + Math.random() * 0.7}s`,
        };
      }),
    [],
  );

  return (
    <div className="nf-sparkle" aria-hidden="true">
      {particles.map(particle => (
        <i
          key={particle.id}
          style={
            {
              '--dx': particle.dx,
              '--dy': particle.dy,
              '--size': particle.size,
              '--delay': particle.delay,
              '--dur': particle.dur,
              animationDelay: particle.delay,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};

const useMobileViewport = () => {
  const [mobile, setMobile] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches,
  );
  useEffect(() => {
    const query = window.matchMedia('(max-width: 767px)');
    const update = () => setMobile(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return mobile;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/* ── The screen behind the screen ─────────────────────────── */

const ZoomScreen = ({ onBack, closing }: { onBack: () => void; closing: boolean }) => (
  <motion.div
    className="nf-zoom"
    initial={{ opacity: 0 }}
    animate={
      closing
        ? { opacity: 0, transition: { duration: 0.46, ease: [0.32, 0.72, 0, 1] } }
        : { opacity: 1, transition: { duration: 0.36, delay: 0.12, ease: [0.32, 0.72, 0, 1] } }
    }
    exit={{ opacity: 0 }}
    style={{ pointerEvents: closing ? 'none' : undefined }}
  >
    <div className="nf-zoom-crt">
      <div className="nf-zoom-bg" aria-hidden="true">
        <FaultyTerminal
          tint="#82D4A8"
          glyphs="dots"
          scale={1.15}
          gridMul={[2, 1]}
          digitSize={1.45}
          timeScale={0.34}
          brightness={0.5}
          glow={0.42}
          persistence={0.5}
          mouseStrength={0.5}
          mouseGlow={0.55}
          scramble={0.45}
          curvature={0.07}
          vignette={0.32}
          scanlineIntensity={0.22}
          clickEffect="glitch"
        />
      </div>

      <div className="nf-zoom-body">
        <div className="nf-zoom-back-slot">
          <BackButton
            label="Esc"
            onClick={onBack}
            ariaLabel="Close the 404 screen (Esc)"
          />
        </div>

        <div className="nf-zoom-core">
          <h1 className="nf-zoom-num" aria-label="404">
            404
          </h1>
          <p className="nf-zoom-title">page not found</p>

          <nav className="nf-zoom-links" aria-label="Way out">
            <Link to="/">home</Link>
            <Link to="/projects">projects</Link>
            <Link to="/blogs">blogs</Link>
            <Link to="/resume">resume</Link>
          </nav>
        </div>
      </div>

      <span className="nf-zoom-scan" aria-hidden="true" />
      <span className="nf-zoom-vignette" aria-hidden="true" />
    </div>
  </motion.div>
);

/* ── The room ─────────────────────────────────────────────── */

/* The artwork is the whole scene; keep the fish cover up until it is painted
   so the room never assembles itself in front of the visitor. */
const RoomBoot = () => (
  <motion.div
    className="nf-boot"
    role="status"
    aria-label="Loading the lost room"
    initial={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.4, ease: [0.32, 0.72, 0, 1] }}
  >
    <FishLoader size={168} />
  </motion.div>
);

const RoomScene = () => {
  const isMobile = useMobileViewport();
  const navigate = useNavigate();
  const frameRef = useRef<HTMLDivElement | null>(null);

  const timers = useRef<number[]>([]);
  const bubbleTimer = useRef<number | null>(null);
  const lastBurstAt = useRef(0);

  const windowLock = useRef(false);
  const quakeLock = useRef(false);
  const zoomRef = useRef<ZoomPhase>('idle');
  const socialRef = useRef(false);
  const torchRef = useRef(true);
  const ghostRef = useRef(false);
  const rainRef = useRef(false);

  const editMode =
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('edit');

  const [rect, setRect] = useState({ width: 0, height: 0, left: 0, top: 0 });
  const [roomReady, setRoomReady] = useState(false);
  const [torchLit, setTorchLit] = useState(true);
  const [windowDark, setWindowDark] = useState(false);
  /* The room opens with only the candle burning. The window light joins three
     seconds later, so the haunter has no stage until the visitor has settled
     into the scene. */
  const [windowLit, setWindowLit] = useState(false);
  const [raining, setRaining] = useState(false);
  const [ghostActive, setGhostActive] = useState(false);
  const [quaking, setQuaking] = useState(false);
  const [prismLit, setPrismLit] = useState(false);
  const [screenPress, setScreenPress] = useState(0);
  const [socialOpen, setSocialOpen] = useState(false);
  const [paperOrigin, setPaperOrigin] = useState<{ x: number; y: number } | null>(null);
  const [bubble, setBubble] = useState<Bubble | null>(null);
  const [bursts, setBursts] = useState<BurstPoint[]>([]);
  const [sparkles, setSparkles] = useState<{ id: number }[]>([]);
  const [lightning, setLightning] = useState(0);
  const [zoomPhase, setZoomPhase] = useState<ZoomPhase>('idle');

  /* A cached image can finish before onLoad is attached — catch it here. */
  const attachRoomImage = useCallback((node: HTMLImageElement | null) => {
    if (node?.complete && node.naturalWidth > 0) setRoomReady(true);
  }, []);

  /* Never leave the fish cover up on a stalled request. */
  useEffect(() => {
    if (roomReady) return;
    const id = window.setTimeout(() => setRoomReady(true), 8000);
    return () => window.clearTimeout(id);
  }, [roomReady]);

  /* Tell the app-level fish when the room is actually painted. */
  useEffect(() => {
    if (!roomReady) return;
    document.documentElement.dataset.nfRoom = 'ready';
    window.dispatchEvent(new Event('nf:room-ready'));
  }, [roomReady]);

  /* Torch first, window later: the glass warms up once the room is on screen. */
  useEffect(() => {
    const id = window.setTimeout(() => setWindowLit(true), 3000);
    return () => window.clearTimeout(id);
  }, []);

  /* Warm the one asset that is otherwise fetched on the first window click,
     plus the phosphor fonts used by the 404 overlay. */
  useEffect(() => {
    const ghost = new Image();
    ghost.src = haunterImage;

    const sheet = new Image();
    sheet.src = manuscript;
    void sheet.decode?.().catch(() => undefined);

    if ('fonts' in document) {
      void document.fonts.load('400 16px "Press Start 2P"');
      void document.fonts.load('400 16px "Silkscreen"');
    }
  }, []);

  /* A single timer home keeps every ambient sequence disposable. */
  const after = useCallback((ms: number, fn: () => void) => {
    const id = window.setTimeout(() => {
      timers.current = timers.current.filter(timer => timer !== id);
      fn();
    }, ms);
    timers.current.push(id);
    return id;
  }, []);

  /* The room's first beat is always a blackout: every lamp drops at once and
     the dark holds for a breath, but the haunter never appears. It proves the
     room is alive before the real scares start, so a first-time visitor knows
     to poke around. */
  const introBlackoutDone = useRef(false);
  const introBlackout = useCallback(() => {
    if (introBlackoutDone.current) return;
    introBlackoutDone.current = true;
    windowLock.current = true;
    setTorchLit(false);
    setWindowDark(true);
    setPrismLit(false);
    after(2200, () => {
      setWindowDark(false);
      setTorchLit(true);
      windowLock.current = false;
    });
  }, [after]);

  useEffect(() => {
    if (!roomReady) return;
    let cancelled = false;
    let id = 0;
    /* If a click is mid-haunt when the intro lands, wait for the room to
       settle and then run it — the first beat must still be the blackout. */
    const run = () => {
      if (cancelled) return;
      if (windowLock.current) {
        id = window.setTimeout(run, 700);
        return;
      }
      introBlackout();
    };
    id = window.setTimeout(run, 4200);
    return () => {
      cancelled = true;
      window.clearTimeout(id);
    };
  }, [introBlackout, roomReady]);

  useEffect(() => {
    zoomRef.current = zoomPhase;
  }, [zoomPhase]);
  useEffect(() => {
    socialRef.current = socialOpen;
  }, [socialOpen]);
  useEffect(() => {
    torchRef.current = torchLit;
  }, [torchLit]);
  useEffect(() => {
    ghostRef.current = ghostActive;
  }, [ghostActive]);
  useEffect(() => {
    rainRef.current = raining;
  }, [raining]);

  /* Full-bleed cover crop. Desktop leans left so the shelf stays in play;
     phones crop evenly around the room's centre so the monitor stays put. */
  useEffect(() => {
    const compute = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let width = vw;
      let height = vw / ROOM_ASPECT;
      if (height < vh) {
        height = vh;
        width = vh * ROOM_ASPECT;
      }
      const bias = isMobile ? 0.5 : 0.42;
      setRect({
        width,
        height,
        left: (vw - width) * bias,
        top: (vh - height) * 0.5,
      });
    };
    compute();
    window.addEventListener('resize', compute);
    window.addEventListener('orientationchange', compute);
    return () => {
      window.removeEventListener('resize', compute);
      window.removeEventListener('orientationchange', compute);
    };
  }, [isMobile]);

  const showBubble = useCallback(
    (text: string, x: number, y: number, align: Bubble['align'] = 'left') => {
      if (bubbleTimer.current) window.clearTimeout(bubbleTimer.current);
      setBubble({
        id: Date.now(),
        text,
        x: clamp(x, align === 'right' ? 24 : 6, align === 'right' ? 99 : 86),
        y: clamp(y, 12, 80),
        align,
      });
      bubbleTimer.current = window.setTimeout(() => setBubble(null), 2600);
    },
    [],
  );

  /* When the crop eats the right edge, keep the globe reachable on the sliver
     that is still visible rather than leaving its hotspot off screen. */
  const visibleRight = rect.width ? ((window.innerWidth - rect.left) / rect.width) * 100 : 100;
  const globeX = Math.min(93, Math.max(6, visibleRight - 1.8));

  /* The scroll belongs to the right-hand drawers under the desk. */
  const visibleLeft = rect.width ? Math.max(0, (-rect.left / rect.width) * 100) : 0;
  const drawerX = Math.max(65, visibleLeft + 3.2);

  /* Big dust motes are stable for the whole visit. */
  const dust = useMemo(
    () =>
      Array.from({ length: 8 }).map(() => ({
        x: `${6 + Math.random() * 88}%`,
        dur: `${18 + Math.random() * 14}s`,
        delay: `${Math.random() * 14}s`,
        drift: `${-20 + Math.random() * 40}px`,
      })),
    [],
  );

  /* ── Ambient events ─────────────────────────────────────── */

  const flashPrism = useCallback(() => {
    setPrismLit(true);
    after(2200 + Math.random() * 900, () => setPrismLit(false));
  }, [after]);

  const flashLightning = useCallback(() => {
    const id = Date.now() + Math.random();
    setLightning(id);
    after(1800, () => setLightning(current => (current === id ? 0 : current)));
  }, [after]);

  const addBurst = useCallback(
    (x: number, y: number) => {
      const id = Date.now() + Math.random();
      setBursts(previous =>
        previous.length >= BURST_MAX ? previous : [...previous, { id, x, y }],
      );
      after(BURST_LIFE, () => setBursts(previous => previous.filter(burst => burst.id !== id)));
    },
    [after],
  );

  const bannerStorm = useCallback(() => {
    const points = Array.from({ length: 3 }).map(() => ({
      x: 22 + Math.random() * 15,
      y: 16 + Math.random() * 32,
    }));
    points.forEach((point, index) => after(index * 240, () => addBurst(point.x, point.y)));
  }, [addBurst, after]);

  /* Sirip occasionally gives off a small green constellation. */
  const sparkleTurtle = useCallback(() => {
    const id = Date.now() + Math.random();
    setSparkles(previous => [...previous.slice(-2), { id }]);
    after(1900, () => setSparkles(previous => previous.filter(sparkle => sparkle.id !== id)));
  }, [after]);

  const candleDip = useCallback(() => {
    if (!torchRef.current || ghostRef.current) return;
    setTorchLit(false);
    after(1400 + Math.random() * 2600, () => setTorchLit(true));
  }, [after]);

  /* The haunter visits for a short beat — never long enough to wear out.
     The window and candle can return before, with, or after the ghost. */
  const haunt = useCallback(() => {
    if (windowLock.current) return;
    windowLock.current = true;

    const ghostLife = 1500 + Math.random() * 1500; // 1.5s – 3s
    const windowLife = ghostLife * (0.5 + Math.random() * 0.95);
    const candleOut = Math.random() < 0.6;
    const candleLife = ghostLife * (0.55 + Math.random() * 1.35);

    setGhostActive(true);
    setWindowDark(true);
    if (candleOut) setTorchLit(false);

    after(ghostLife, () => setGhostActive(false));
    after(windowLife, () => setWindowDark(false));
    if (candleOut) after(candleLife, () => setTorchLit(true));

    after(Math.max(ghostLife, windowLife, candleLife) + 100, () => {
      windowLock.current = false;
    });
  }, [after]);

  /* A dry window dip: the glass darkens, nothing visits. */
  const windowDip = useCallback(() => {
    if (windowLock.current) return;
    windowLock.current = true;
    setWindowDark(true);
    const life = 1800 + Math.random() * 2400;
    after(life, () => {
      setWindowDark(false);
      windowLock.current = false;
    });
  }, [after]);

  /* A real shower: the rain streaks only exist for this 15s beat, and the
     window only dips halfway rather than going fully dark. */
  const rainStorm = useCallback(() => {
    if (windowLock.current || rainRef.current) return;
    windowLock.current = true;
    setRaining(true);
    setWindowDark(true);

    after(2400, flashLightning);
    after(9200, flashLightning);

    after(15000, () => {
      setRaining(false);
      setWindowDark(false);
      windowLock.current = false;
    });
  }, [after, flashLightning]);

  const screenGlitch = useCallback(() => {
    setScreenPress(press => press + 1);
  }, []);

  const runRandomEvent = useCallback(() => {
    if (zoomRef.current !== 'idle' || socialRef.current || rainRef.current) return;
    const roll = Math.random();
    if (roll < 0.14) flashPrism();
    else if (roll < 0.28) candleDip();
    else if (roll < 0.42) windowDip();
    else if (roll < 0.58) rainStorm();
    else if (roll < 0.72) haunt();
    else if (roll < 0.84) screenGlitch();
    else if (roll < 0.92) bannerStorm();
    else if (roll < 0.97) sparkleTurtle();
    else flashLightning();
  }, [
    bannerStorm,
    candleDip,
    flashLightning,
    flashPrism,
    haunt,
    rainStorm,
    screenGlitch,
    sparkleTurtle,
    windowDip,
  ]);

  useEffect(() => {
    let cancelled = false;
    let timer = 0;
    const loop = () => {
      timer = window.setTimeout(
        () => {
          if (cancelled) return;
          if (zoomRef.current === 'idle' && !socialRef.current) sparkleTurtle();
          loop();
        },
        15000 + Math.random() * 12000,
      );
    };
    loop();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [sparkleTurtle]);

  useEffect(() => {
    let cancelled = false;
    let timer = 0;
    const loop = () => {
      timer = window.setTimeout(
        () => {
          if (cancelled) return;
          runRandomEvent();
          loop();
        },
        IDLE_EVENT_MIN + Math.random() * (IDLE_EVENT_MAX - IDLE_EVENT_MIN),
      );
    };
    loop();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [runRandomEvent]);

  /* ── Click interactions ─────────────────────────────────── */

  const toggleCandle = () => {
    setTorchLit(lit => !lit);
  };

  /* The paper lives in the drawers; the wad starts low in the drawer front,
     not at its centre, so it visibly climbs out. */
  const openSocial = () => {
    /* Phones don't get the paper sheet; the room keeps its other secrets. */
    if (isMobile) return;
    const drawers = document.querySelector<HTMLElement>('.nf-spot--drawers');
    const box = drawers?.getBoundingClientRect();
    setPaperOrigin(
      box
        ? { x: box.left + box.width / 2, y: box.top + box.height * 0.84 }
        : { x: window.innerWidth * 0.72, y: window.innerHeight * 0.92 },
    );
    setSocialOpen(true);
  };

  const handleWindow = () => {
    if (windowLock.current) return;
    haunt();
  };

  const handleGlobe = () => {
    if (isMobile) return;
    const bubbleX = Math.min(99, visibleRight - 0.1, globeX + 3.6);
    showBubble('no budget to animate', bubbleX, 23, 'right');
  };

  const handleQuake = () => {
    if (quakeLock.current) return;
    quakeLock.current = true;
    setQuaking(true);
    after(720, () => {
      setQuaking(false);
      quakeLock.current = false;
    });
  };

  const spawnBurst = (event: React.MouseEvent<HTMLButtonElement>) => {
    const frame = frameRef.current;
    if (!frame) return;
    const now = performance.now();
    if (now - lastBurstAt.current < BURST_COOLDOWN) return;
    lastBurstAt.current = now;

    const box = frame.getBoundingClientRect();
    addBurst(
      ((event.clientX - box.left) / box.width) * 100,
      ((event.clientY - box.top) / box.height) * 100,
    );
  };

  /* ── Zoom into the monitor ──────────────────────────────── */

  const openZoom = useCallback(() => {
    if (zoomRef.current !== 'idle') return;
    setSocialOpen(false);
    setZoomPhase('in');
    /* The CRT page fades in while the room is still flying into the monitor. */
    after(800, () => setZoomPhase(phase => (phase === 'in' ? 'open' : phase)));
  }, [after]);

  const closeZoom = useCallback(() => {
    /* The 404 fades while the room scales back out of the monitor — both
       animations run together, so there is never a black gap in between. */
    setZoomPhase(phase => {
      if (phase === 'in' || phase === 'open') return 'out';
      return phase;
    });
    after(720, () => setZoomPhase(phase => (phase === 'out' ? 'idle' : phase)));
  }, [after]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (zoomRef.current !== 'idle') {
        if (event.key === 'Escape') closeZoom();
        return;
      }
      if (socialRef.current) {
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (event.key === 'Tab' || event.key === 'Shift' || event.key === 'Escape') return;
      if (event.key === 'Enter' || event.key.length === 1) openZoom();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closeZoom, openZoom]);

  useEffect(() => {
    document.body.classList.toggle('nf-zoomed', zoomPhase !== 'idle');
    return () => document.body.classList.remove('nf-zoomed');
  }, [zoomPhase]);

  useEffect(
    () => () => {
      timers.current.forEach(timer => window.clearTimeout(timer));
      if (bubbleTimer.current) window.clearTimeout(bubbleTimer.current);
    },
    [],
  );

  /* A ghost visit blackens the room; the monitor keeps its own glow. */
  const windowDim = !windowLit || windowDark;
  const darkLevel = Math.min(
    0.68,
    (torchLit ? 0 : 0.3) + (ghostActive ? 0.55 : windowDim ? 0.16 : 0),
  );
  /* The monitor is its own light source: it dims only a hair with the room. */
  const screenLight = 1 - darkLevel * 0.12;

  return (
    <div
      className={`nf-root${editMode ? ' nf-edit' : ''}${isMobile ? ' nf-root--mobile' : ''}`}
      data-zoom={zoomPhase}
      data-haunt={ghostActive}
      onContextMenu={event => event.preventDefault()}
      onDragStart={event => event.preventDefault()}
      style={
        {
          '--nf-dark': darkLevel,
          '--nf-screen-light': screenLight,
        } as React.CSSProperties
      }
    >
      <div
        ref={frameRef}
        className="nf-frame"
        data-quake={quaking}
        aria-hidden={zoomPhase !== 'idle'}
        style={{ width: rect.width, height: rect.height, left: rect.left, top: rect.top }}
      >
        {!roomReady && <div className="nf-room-skeleton" />}
        <img
          ref={attachRoomImage}
          src={roomImage}
          alt="A lost medieval room with a vintage computer displaying 404, a turtle plush, a candle and a window"
          className="nf-room"
          draggable={false}
          decoding="async"
          onLoad={() => setRoomReady(true)}
          onError={() => setRoomReady(true)}
          onContextMenu={event => event.preventDefault()}
        />

        <div className="nf-grade" />
        <div
          className="nf-window-rays"
          data-on={!windowDim}
          data-intro={!windowLit}
          aria-hidden="true"
        />
        <div className="nf-window-rain" data-on={raining} aria-hidden="true" />
        {roomReady && zoomPhase === 'idle' && <NoiseRain className="nf-window-noise" />}

        {/* The haunter only visits on a click or a rare idle beat. */}
        <div className="nf-haunter" data-on={ghostActive} aria-hidden="true">
          <img src={haunterImage} alt="" draggable={false} decoding="async" />
        </div>

        {lightning > 0 && <div key={lightning} className="nf-lightning" aria-hidden="true" />}

        <div className="nf-dark" />
        <div className="nf-vignette" />

        <div className="nf-dust" aria-hidden="true">
          {dust.map((mote, index) => (
            <i
              key={index}
              style={
                {
                  '--x': mote.x,
                  '--dur': mote.dur,
                  '--delay': mote.delay,
                  '--drift': mote.drift,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        {/* The monitor keeps its own light, even when the room dims. */}
        <img
          src={roomImage}
          alt=""
          className="nf-screen-copy"
          draggable={false}
          decoding="async"
          aria-hidden="true"
        />
        {screenPress > 0 && (
          <>
            <div key={`press-${screenPress}`} className="nf-screen-press" aria-hidden="true" />
            <div key={`type-${screenPress}`} className="nf-screen-type" aria-hidden="true" />
            <div key={`cursor-${screenPress}`} className="nf-screen-cursor" aria-hidden="true">
              <svg viewBox="0 0 14 20" aria-hidden="true">
                <path
                  d="M1 1 1 15 4.2 12 6.8 18.5 9.1 17.5 6.5 11.2 11 11.2Z"
                  fill="#d7ffe0"
                  stroke="#07130c"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div key={`caret-${screenPress}`} className="nf-screen-caret" aria-hidden="true" />
          </>
        )}
        <button
          type="button"
          className="nf-screen-hit"
          aria-label="Open the 404 screen"
          onClick={openZoom}
        />

        <div className="nf-flame" style={{ left: '82.5%', top: '37%' }} data-out={!torchLit} />
        <div
          className="nf-snuff"
          style={{ left: '82.4%', top: '37.5%' }}
          data-on={!torchLit}
          aria-hidden="true"
        />
        <div className="nf-smoke" data-on={!torchLit} aria-hidden="true">
          <i />
          <i />
        </div>

        <div
          className="nf-prism-glow"
          data-on={prismLit}
          style={{ left: '12.9%', top: '29%' }}
          aria-hidden="true"
        />

        {/* Book-spine navigation: dark carved lettering, a warm spine on hover. */}
        <nav className="nf-books" aria-label="Page volumes">
          {BOOKS.map(book => (
            <Link
              key={book.to}
              to={book.to}
              className="nf-book-spine"
              aria-label={book.label}
              style={
                {
                  left: `${book.left}%`,
                  top: `${book.top}%`,
                  height: `${book.height}%`,
                  width: `${book.width}%`,
                  '--book-tilt': `${book.tilt}deg`,
                } as React.CSSProperties
              }
            >
              <svg
                className="nf-book-face"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <polygon
                  points={`0,${book.shape.topLeft} ${book.shape.peakX},${book.shape.peakY} 100,${book.shape.topRight} 100,${book.shape.bottomRight} 0,${book.shape.bottomLeft}`}
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              <span className="nf-book-label">
                <span
                  className={`nf-book-title${
                    book.label === 'projects' || book.label === 'resume'
                      ? ' nf-book-title--tight'
                      : ''
                  }`}
                >
                  {book.label}
                </span>
              </span>
            </Link>
          ))}
        </nav>

        {/* Banner: every click launches a small burst from the click point. */}
        <button
          type="button"
          className="nf-spot nf-spot--banner"
          style={{ left: '28.5%', top: '29%', width: '11.5%', height: '36.4%' }}
          aria-label="Touch the strange banner"
          onClick={spawnBurst}
        />

        <button
          type="button"
          className="nf-spot nf-spot--turtle"
          style={{ left: '37.55%', top: '61.5%', width: '7.1%', height: '10.2%' }}
          aria-label="Visit sirip the turtle"
          onClick={() => navigate('/turtle')}
        />
        <button
          type="button"
          className="nf-spot nf-spot--candle"
          style={{ left: '82.4%', top: '37.5%', width: '4.6%', height: '16%' }}
          aria-label={torchLit ? 'Snuff the candle' : 'Relight the candle'}
          onClick={toggleCandle}
        />
        <button
          type="button"
          className="nf-spot nf-spot--window"
          style={{ left: '64.5%', top: '29%', width: '19%', height: '57%' }}
          aria-label={windowDim ? 'Something waits behind the window' : 'Tap the window glass'}
          onClick={handleWindow}
        />
        {!isMobile && (
          <button
            type="button"
            className="nf-spot nf-spot--globe"
            style={{ left: `${globeX}%`, top: '35.5%', width: '9%', height: '21%' }}
            aria-label="Inspect the globe"
            onClick={handleGlobe}
          />
        )}
        <button
          type="button"
          className="nf-spot nf-spot--prism"
          style={{ left: '12.9%', top: '29%', width: '4.6%', height: '11%' }}
          aria-label="Touch the prism"
          onClick={flashPrism}
        />
        <button
          type="button"
          className="nf-spot nf-spot--mouse"
          style={{ left: '61.6%', top: '65.4%', width: '7.4%', height: '5.2%' }}
          aria-label="Press the desk mouse"
          onClick={screenGlitch}
        />
        <button
          type="button"
          className="nf-spot nf-spot--keyboard"
          style={{ left: '51.2%', top: '59.6%', width: '12%', height: '5.2%' }}
          aria-label="Press a key"
          onClick={screenGlitch}
        />
        <button
          type="button"
          className="nf-spot nf-spot--chair"
          style={{ left: '50.5%', top: '82%', width: '13.5%', height: '30%' }}
          aria-label="Nudge the chair"
          onClick={handleQuake}
        />
        {!isMobile && (
          <button
            type="button"
            className="nf-spot nf-spot--drawers"
            style={{ left: `${drawerX}%`, top: '79.5%', width: '14.5%', height: '22%' }}
            aria-label="Open the social scroll"
            aria-expanded={socialOpen}
            onClick={openSocial}
          />
        )}
        <a
          href="https://thanasos.thanas.dev/"
          target="_blank"
          rel="noreferrer"
          className="nf-spot nf-spot--apple"
          style={{ left: '46.1%', top: '59.2%', width: '2.6%', height: '3.4%' }}
          aria-label="Open thanasOS"
        />

        {bursts.map(burst => (
          <Burst key={burst.id} x={burst.x} y={burst.y} />
        ))}

        {sparkles.map(sparkle => (
          <div key={sparkle.id} className="nf-sparkle-anchor" aria-hidden="true">
            <SparkleBurst />
          </div>
        ))}

        <AnimatePresence>
          {bubble && (
            <div
              key={`anchor-${bubble.id}`}
              className="nf-bubble-anchor"
              data-align={bubble.align}
              style={{ left: `${bubble.x}%`, top: `${bubble.y}%` }}
            >
              <motion.div
                key={bubble.id}
                className="nf-bubble"
                data-align={bubble.align}
                initial={{ opacity: 0, y: 6, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -3, scale: 0.98 }}
                transition={{ duration: 0.2, ease: [0.34, 1.4, 0.64, 1] }}
              >
                {bubble.text}
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>

      {isMobile && <div className="nf-mobile-fade" aria-hidden="true" />}

      {/* Pre-build the drawer sheet — fold, texture and shaders — while the
          room is still loading, so the first open never pops in. */}
      {!isMobile && !socialOpen && (
        <div className="nf-paper-preload" aria-hidden="true">
          <PaperCrumple
            src={manuscript}
            alt=""
            width={360}
            height={407}
            sceneHeight={520}
            imageFit="contain"
            disabled
            passive
            initialCrumple={1}
            crumpleTarget={1}
            releaseDuration={0.5}
            crumpleDuration={0.4}
            foldCount={9}
            foldSharpness={0.72}
            wrinkleDepth={0.92}
            paperColor="#e7d8b4"
            paperTexture={0.05}
            lightIntensity={1.22}
            lightAngle={-30}
            shadow
            shadowOpacity={0.16}
            rotation={-0.4}
            seed={12}
            detail={72}
            className="nf-paper-canvas"
          />
        </div>
      )}

      {/* The drawers under the desk hide a small sheet of paper. */}
      {socialOpen && (
        <SocialScroll origin={paperOrigin} onClose={() => setSocialOpen(false)} />
      )}

      <AnimatePresence>
        {zoomPhase !== 'idle' && (
          <ZoomScreen key="zoom" onBack={closeZoom} closing={zoomPhase === 'out'} />
        )}
      </AnimatePresence>

      <AnimatePresence>{!roomReady && <RoomBoot />}</AnimatePresence>
    </div>
  );
};

export default RoomScene;

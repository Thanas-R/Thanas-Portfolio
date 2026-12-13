import { Analytics } from '@vercel/analytics/react';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { lazy, Suspense, useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import FishLoader from "./components/ui/fish-loader";
import CommandPalette from "./components/CommandPalette";
import CommandButton from "./components/CommandButton";
import roomImage from "./assets/404.webp";

/* RoomScene fires this once its artwork is decoded and painted. */
const ROOM_READY_EVENT = 'nf:room-ready';

/* Every page is its own chunk: the 404 room never pays for the home page. */
const Index = lazy(() => import("./pages/Index"));
const ProjectsPage = lazy(() => import("./pages/ProjectsPage"));
const ProjectDetailPage = lazy(() => import("./pages/ProjectDetailPage"));
const ResumePage = lazy(() => import("./pages/ResumePage"));
const BlogsPage = lazy(() => import("./pages/BlogsPage"));
const NotFound = lazy(() => import("./pages/NotFound"));
const TurtlePage = lazy(() => import("./pages/TurtlePage"));

/* Warm the route chunks after first paint. Otherwise every client-side
   navigation suspends on a cold chunk and the full-screen fish flashes. */
const routePreloaders: Array<() => Promise<unknown>> = [
  () => import("./pages/Index"),
  () => import("./pages/ProjectsPage"),
  () => import("./pages/ProjectDetailPage"),
  () => import("./pages/ResumePage"),
  () => import("./pages/BlogsPage"),
  () => import("./pages/TurtlePage"),
];
let routesPrefetched = false;
const prefetchRoutes = () => {
  if (routesPrefetched) return;
  routesPrefetched = true;
  routePreloaders.forEach((load) => {
    void load().catch(() => undefined);
  });
};

/* The branded first-paint loader belongs to the first load of a tab, not to
   every refresh and not to client-side navigation. */
const FIRST_PAINT_KEY = 'thanas:first-paint-done';
const firstPaintAlreadySeen = () => {
  try {
    return sessionStorage.getItem(FIRST_PAINT_KEY) === '1';
  } catch {
    return false;
  }
};

/* Any wrong URL lands on the room, and the room owns /404. */
const NotFoundRedirect = () => {
  const location = useLocation();
  return <Navigate to={{ pathname: "/404", search: location.search }} replace />;
};

const queryClient = new QueryClient();

/* First paint shows the fish loop, then fades out. On the room we keep the
   fish up until the room artwork is actually painted, so nothing pops in
   after the animation is gone. */
const FirstPaintLoader = () => {
  const [visible, setVisible] = useState(() => !firstPaintAlreadySeen());
  const { pathname } = useLocation();
  const isRoom = pathname === '/404';

  useEffect(() => {
    if (!visible) return;

    let cancelled = false;
    let fadeTimer = 0;
    const started = performance.now();

    const finish = () => {
      try {
        sessionStorage.setItem(FIRST_PAINT_KEY, '1');
      } catch {
        /* Private mode: fall back to the in-memory flag for this mount. */
      }
      setVisible(false);
    };

    const fadeOut = () => {
      if (cancelled) return;
      window.clearTimeout(fadeTimer);
      const wait = Math.max(0, 750 - (performance.now() - started));
      fadeTimer = window.setTimeout(() => {
        if (!cancelled) finish();
      }, wait);
    };

    if (!isRoom) {
      const onLoad = () => fadeOut();

      if (document.readyState === 'complete') fadeOut();
      else window.addEventListener('load', onLoad, { once: true });

      const cap = window.setTimeout(fadeOut, 1600);

      return () => {
        cancelled = true;
        window.clearTimeout(cap);
        window.clearTimeout(fadeTimer);
        window.removeEventListener('load', onLoad);
      };
    }

    /* Warm the room chunk and artwork while the fish covers the page, so the
       transition and every 404 component are already loaded when it lifts. */
    void import("./pages/NotFound");

    const room = new Image();
    room.src = roomImage;
    void room.decode?.().catch(() => undefined);

    /* The tab reads 404 before the lazy room chunk even arrives. */
    document.title = '404';

    const onRoomReady = () => fadeOut();

    if (document.documentElement.dataset.nfRoom === 'ready') {
      fadeOut();
    } else {
      window.addEventListener(ROOM_READY_EVENT, onRoomReady, { once: true });
    }

    /* Never trap someone on a room that failed to load. */
    const cap = window.setTimeout(fadeOut, 7000);

    return () => {
      cancelled = true;
      window.clearTimeout(cap);
      window.clearTimeout(fadeTimer);
      window.removeEventListener(ROOM_READY_EVENT, onRoomReady);
    };
  }, [isRoom, visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          data-app-loader
          className={`pointer-events-none fixed inset-0 z-[9998] flex items-center justify-center ${
            isRoom ? 'bg-[#030707]' : 'bg-background'
          }`}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: [0.32, 0.72, 0, 1] }}
          aria-hidden="true"
        >
          <FishLoader size={168} />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/* Client-side route fallback stays invisible: routes are preloaded after the
   first paint, so a navigation should never slap the full-screen fish on top
   of the page again. The 404 room keeps its own dark fallback below. */
const RouteFallback = () => null;

/* The room gets its own dark fish fallback so client-side visits stay in theme. */
const RoomFallback = () => (
  <div className="flex min-h-[100dvh] w-full items-center justify-center bg-[#030707]">
    <FishLoader size={144} />
  </div>
);

const GlowCardPointerTracker = () => {
  useEffect(() => {
    const getCard = (event: PointerEvent) => {
      const t = event.target;
      if (!t || !(t instanceof Element)) return null;
      return t.closest<HTMLElement>('.glow-card');
    };

    const handlePointerMove = (event: PointerEvent) => {
      const target = getCard(event);
      if (!target) return;
      const bounds = target.getBoundingClientRect();
      target.style.setProperty('--glow-x', `${event.clientX - bounds.left}px`);
      target.style.setProperty('--glow-y', `${event.clientY - bounds.top}px`);
    };

    const handlePointerLeave = (event: PointerEvent) => {
      const target = getCard(event);
      if (!target) return;
      target.style.removeProperty('--glow-x');
      target.style.removeProperty('--glow-y');
    };

    document.addEventListener('pointermove', handlePointerMove);
    document.addEventListener('pointerleave', handlePointerLeave, true);

    return () => {
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave, true);
    };
  }, []);

  return null;
};


/* /cv is a direct shortcut to the PDF, not the resume page. */
const CvRedirect = () => {
  useEffect(() => {
    window.location.replace('/Thanas-Resume.pdf');
  }, []);
  return null;
};

const HashScrollHandler = () => {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    const id = location.hash.replace('#', '');
    // Delay to allow page transition animation to complete
    const timer = setTimeout(() => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [location.pathname, location.hash]);

  return null;
};

const AnimatedRoutes = () => {
  const location = useLocation();
  /* The room is already fully composed under the first-paint fish, so it
     should not slide/fade in again once the loader lets go. */
  const isRoomRoute = location.pathname === '/404';
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        className="min-h-[100dvh]"
        initial={isRoomRoute ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
      >
          <Routes location={location}>
            <Route path="/" element={<Suspense fallback={<RouteFallback />}><Index /></Suspense>} />
            <Route path="/projects" element={<Suspense fallback={<RouteFallback />}><ProjectsPage /></Suspense>} />
            <Route path="/projects/:slug" element={<Suspense fallback={<RouteFallback />}><ProjectDetailPage /></Suspense>} />
            <Route path="/resume" element={<Suspense fallback={<RouteFallback />}><ResumePage /></Suspense>} />
            <Route path="/cv" element={<CvRedirect />} />
            <Route path="/blogs" element={<Suspense fallback={<RouteFallback />}><BlogsPage /></Suspense>} />
            <Route path="/blogs/:slug" element={<Suspense fallback={<RouteFallback />}><BlogsPage /></Suspense>} />
            <Route path="/turtle" element={<Suspense fallback={<RouteFallback />}><TurtlePage /></Suspense>} />
            <Route path="/404" element={<Suspense fallback={<RoomFallback />}><NotFound /></Suspense>} />
            <Route path="*" element={<NotFoundRedirect />} />
          </Routes>
      </motion.div>
    </AnimatePresence>
  );
};

/* Pull every route chunk in after first paint (or as soon as the visitor
   reaches for an internal link), so navigation never shows the fish fallback. */
const RoutePrefetcher = () => {
  useEffect(() => {
    const timer = window.setTimeout(prefetchRoutes, 1000);

    const onPointerOver = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest<HTMLAnchorElement>('a[href]');
      if (!anchor) return;
      const href = anchor.getAttribute('href') ?? '';
      if (href.startsWith('/') && !href.startsWith('//')) prefetchRoutes();
    };

    window.addEventListener('pointerover', onPointerOver, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointerover', onPointerOver);
    };
  }, []);

  return null;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <GlowCardPointerTracker />
      <Analytics />
      <BrowserRouter>
        <FirstPaintLoader />
        <RoutePrefetcher />
        <HashScrollHandler />
        <CommandPalette />
        <CommandButton />
        <AnimatedRoutes />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

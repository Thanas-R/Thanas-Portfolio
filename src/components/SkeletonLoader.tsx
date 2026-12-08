import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import FishLoader from '@/components/ui/fish-loader';

type SkeletonVariant = 'home' | 'projects' | 'blogs' | 'resume' | 'detail' | 'gallery' | 'notfound';

const variantFromPath = (pathname: string): SkeletonVariant => {
  if (pathname.startsWith('/projects/')) return 'detail';
  if (pathname.startsWith('/projects')) return 'projects';
  if (pathname.startsWith('/blogs')) return 'blogs';
  if (pathname.startsWith('/resume')) return 'resume';
  if (pathname.startsWith('/turtle')) return 'gallery';
  if (pathname === '/') return 'home';
  return 'notfound';
};

/* Pages with a real content skeleton: only home and projects. */
const SKELETON_VARIANTS: SkeletonVariant[] = ['home', 'projects'];

const Block = ({ className = '', style }: { className?: string; style?: CSSProperties }) => (
  <div className={`skeleton-block rounded-md ${className}`} style={style} aria-hidden="true" />
);

const TopBar = () => (
  <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-6 md:h-16 md:px-12">
    <Block className="h-5 w-24 rounded-md" />
    <div className="mr-10 hidden items-center gap-8 md:flex">
      <Block className="h-4 w-4 rounded-full" />
      <Block className="h-4 w-14" />
      <Block className="h-4 w-16" />
      <Block className="h-4 w-14" />
      <Block className="h-4 w-16" />
    </div>
    <div className="flex items-center gap-3">
      <Block className="h-9 w-9 rounded-full md:hidden" />
      <Block className="hidden h-8 w-8 rounded-full md:block" />
    </div>
  </div>
);

const BentoCard = ({ className = '', children }: { className?: string; children?: ReactNode }) => (
  <div className={`rounded-2xl border border-border/60 bg-card/45 p-5 ${className}`}>{children}</div>
);

const HomeSkeleton = () => (
  <div className="relative min-h-[100dvh] w-full">
    {/* Fixed nav sits above the hero, so mirror it out of flow. */}
    <div className="absolute inset-x-0 top-0 z-10">
      <TopBar />
    </div>

    {/* Hero: name card on the left, portrait on the right. */}
    <section className="relative flex min-h-[50vh] items-center justify-center pb-[80px] pt-[60px] md:pt-[135px]">
      <div className="mx-auto grid w-full max-w-[63rem] items-center gap-6 px-5 md:grid-cols-[1.15fr_0.85fr]">
        <div>
          <div className="flex items-end gap-3">
            <Block className="h-16 w-[72%] rounded-2xl sm:h-[4.85rem] md:h-24 md:w-[76%]" />
            <Block className="mb-2 h-3.5 w-3.5 rounded-full md:h-4 md:w-4" />
          </div>
          <div className="mt-6 space-y-3">
            <Block className="h-4 w-[76%]" />
            <Block className="h-4 w-[56%]" />
          </div>
          <div className="mt-8 flex items-center gap-5">
            {[0, 1, 2, 3, 4].map(i => (
              <Block key={i} className="h-8 w-8 rounded-full md:h-9 md:w-9" />
            ))}
          </div>
        </div>

        <div className="flex justify-center md:justify-end">
          <Block className="aspect-square w-56 rounded-2xl md:w-72" />
        </div>
      </div>
    </section>

    {/* Bento: tall journey card + about + education + activity. */}
    <section className="relative w-full pb-12">
      <div className="mx-auto max-w-5xl px-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
          <BentoCard className="order-2 flex flex-col md:order-1 md:col-span-2 md:row-span-2">
            <Block className="h-2.5 w-16" />
            <div className="mt-5 flex flex-1 flex-col justify-between gap-4">
              {[0, 1, 2, 3, 4].map(i => (
                <div key={i} className="flex gap-3">
                  <Block className="mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Block className="h-2.5 w-10" />
                    <Block className={`h-2.5 ${i % 2 === 0 ? 'w-[92%]' : 'w-[78%]'}`} />
                    <Block className="h-2.5 w-[62%]" />
                  </div>
                </div>
              ))}
            </div>
          </BentoCard>

          <BentoCard className="order-1 md:order-2 md:col-span-4">
            <Block className="h-7 w-44 rounded-lg" />
            <div className="mt-4 space-y-2.5">
              {[96, 92, 88, 94, 60].map((width, i) => (
                <Block key={i} className="h-3" style={{ width: `${width}%` }} />
              ))}
            </div>
          </BentoCard>

          <BentoCard className="order-3 md:col-span-2">
            <Block className="h-2.5 w-20" />
            <div className="mt-4 space-y-4">
              {[0, 1, 2].map(i => (
                <div key={i} className="space-y-2">
                  <Block className="h-4 w-[74%]" />
                  <div className="flex items-center justify-between gap-3">
                    <Block className="h-2.5 w-[48%]" />
                    <Block className="h-4 w-14 rounded" />
                  </div>
                </div>
              ))}
            </div>
          </BentoCard>

          <BentoCard className="order-4 md:col-span-2">
            <div className="grid grid-cols-10 gap-1.5">
              {Array.from({ length: 60 }).map((_, i) => (
                <Block
                  key={i}
                  className="aspect-square w-full rounded-[3px]"
                  style={{ opacity: 0.35 + ((i * 7) % 5) * 0.13 }}
                />
              ))}
            </div>
          </BentoCard>
        </div>
      </div>
    </section>
  </div>
);

const ProjectsSkeleton = () => (
  <div className="mx-auto flex w-full max-w-7xl flex-col px-6 pb-8 pt-4">
    <TopBar />
    <div className="mt-8 flex flex-col gap-8 md:flex-row md:gap-10">
      <div className="hidden md:block md:w-1/2 md:self-start md:pt-4">
        <div className="mb-6 space-y-3">
          <Block className="h-4 w-28" />
          <Block className="h-10 w-[78%] rounded-lg" />
        </div>
        <Block className="aspect-[16/10] w-full rounded-xl" />
      </div>

      <div className="flex-1 md:-mt-4 md:min-w-0 md:self-start">
        <div className="mb-8 space-y-3 md:hidden">
          <Block className="h-8 w-48 rounded-lg" />
          <Block className="h-4 w-44" />
        </div>

        <div className="border-t border-dashed border-foreground/25 md:pt-8">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="border-b border-dashed border-foreground/25">
              <div className="flex items-center justify-between gap-4 py-5">
                <div className="flex min-w-0 flex-1 items-baseline gap-4">
                  <Block className="h-3 w-5 shrink-0" />
                  <Block
                    className={`h-5 ${
                      i % 3 === 0 ? 'w-[74%]' : i % 3 === 1 ? 'w-[58%]' : 'w-[66%]'
                    }`}
                  />
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <div className="hidden gap-2 sm:flex">
                    <Block className="h-5 w-16 rounded-full" />
                    <Block className="h-5 w-14 rounded-full" />
                  </div>
                  <Block className="h-4 w-4" />
                </div>
              </div>
              <div className="pb-4 md:hidden">
                <Block className="aspect-[16/10] w-full rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

const LOADER_LABEL: Record<Exclude<SkeletonVariant, 'home' | 'projects'>, string> = {
  blogs: 'notes',
  resume: 'the record',
  detail: 'the work',
  gallery: 'the turtle',
  notfound: 'the keep',
};

const PageLoader = ({ variant }: { variant: SkeletonVariant }) => {
  if (variant === 'home') return <HomeSkeleton />;
  if (variant === 'projects') return <ProjectsSkeleton />;

  const label = LOADER_LABEL[variant];

  return (
    <div
      className={`flex min-h-[100dvh] w-full flex-col items-center justify-center gap-6 ${
        variant === 'notfound' ? 'bg-[#030707]' : 'bg-background'
      }`}
    >
      <FishLoader size={176} />
      <span
        className={`font-mono text-[10px] uppercase tracking-[0.38em] ${
          variant === 'notfound' ? 'text-[#e6d3a3]/35' : 'text-foreground/30'
        }`}
      >
        {label}
      </span>
    </div>
  );
};

export const PageSkeleton = ({ variant = 'home' }: { variant?: SkeletonVariant }) => (
  <div
    className={`min-h-[100dvh] w-full ${variant === 'notfound' ? 'bg-[#030707]' : 'bg-background'}`}
    role="status"
    aria-label={`Loading ${variant === 'notfound' ? 'page' : variant}`}
  >
    <span className="sr-only">Loading…</span>
    <PageLoader variant={variant} />
  </div>
);

/**
 * First-paint loader only. Home and projects get a content skeleton; every
 * other page gets the fish. Route changes never re-mount this, so navigation
 * stays instant.
 */
const SkeletonLoader = () => {
  const location = useLocation();
  const [variant] = useState<SkeletonVariant>(() => variantFromPath(location.pathname));
  const [visible, setVisible] = useState(true);
  const started = useRef(0);

  useEffect(() => {
    started.current = performance.now();
    let alive = true;

    const hide = () => {
      const isSkeleton = SKELETON_VARIANTS.includes(variant);
      const minimum = isSkeleton ? 520 : 880;
      const wait = Math.max(0, minimum - (performance.now() - started.current));
      window.setTimeout(() => {
        if (alive) setVisible(false);
      }, wait);
    };

    if (document.readyState === 'complete') {
      hide();
    } else {
      window.addEventListener('load', hide, { once: true });
    }

    // Never let a slow image or font hold the page hostage.
    const cap = window.setTimeout(() => {
      if (alive) setVisible(false);
    }, 1400);

    return () => {
      alive = false;
      window.clearTimeout(cap);
      window.removeEventListener('load', hide);
    };
  }, [variant]);

  /* The 404 room ships its own artwork skeleton, so it never waits behind
     the global fish loader. */
  if (variant === 'notfound') return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="first-paint-loader"
          className={`pointer-events-none fixed inset-0 z-[9998] overflow-hidden ${
            variant === 'notfound' ? 'bg-[#030707]' : 'bg-background'
          }`}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.008, filter: 'blur(6px)' }}
          transition={{ duration: 0.6, ease: [0.32, 0.72, 0, 1] }}
          aria-hidden="true"
        >
          <PageLoader variant={variant} />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SkeletonLoader;

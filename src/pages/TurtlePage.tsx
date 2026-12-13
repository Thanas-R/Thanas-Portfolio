import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ImagePlus } from 'lucide-react';
import { SeaTurtle } from 'trazo-stickers';

const turtleImageModules = import.meta.glob(
  '@/assets/turtle/*.{avif,gif,heic,heif,jpeg,jpg,png,webp,AVIF,GIF,HEIC,HEIF,JPEG,JPG,PNG,WEBP}',
  { eager: true, import: 'default', query: '?url' },
) as Record<string, string>;

const turtlePhotos = Object.entries(turtleImageModules)
  .map(([path, src]) => ({
    src,
    name: path.split('/').pop()?.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ') ?? 'turtle photo',
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

/* Same spring/return as the PESU Minecraft creators wall: the popup opens from
   and returns into the exact card it was clicked from. The cards themselves
   stay flat and keep the original hover lift (a 200ms ease-up) instead of the
   tilted creators pose. */
const CARD_TRANSITION = { type: 'spring' as const, stiffness: 320, damping: 24, mass: 0.7 };
const MODAL_TRANSITION = { type: 'spring' as const, stiffness: 180, damping: 26, mass: 0.9 };
const HOVER_LIFT = -4;
const HOVER_TRANSITION = { duration: 0.2, ease: 'easeOut' as const };

const TurtlePage = () => {
  const [selected, setSelected] = useState<number | null>(null);
  const selectedPhoto = selected === null ? null : turtlePhotos[selected];

  useEffect(() => {
    if (selected === null) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelected(null);
    };

    const previousOverflow = document.body.style.overflow;
    const previousPadding = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPadding;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [selected]);

  return (
    <main className="turtle-page min-h-screen bg-background px-4 pb-20 text-foreground sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-baseline justify-between gap-3 border-b border-border/70 py-6 sm:mb-10">
          <div className="flex flex-wrap items-baseline gap-2 sm:gap-3">
            <h1 className="font-['Instrument_Serif'] text-4xl leading-none text-foreground sm:text-6xl">
              #siripics
            </h1>
            <span className="font-['Caveat'] text-xl text-muted-foreground sm:text-2xl">
              (my pet turtle)
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div aria-hidden="true" className="flex items-center gap-1">
              <SeaTurtle size={44} rotate={7} />
            </div>
          </div>
        </header>

        {turtlePhotos.length > 0 ? (
          <section aria-label="Turtle photos" className="columns-1 gap-5 sm:columns-2 lg:columns-3">
            {turtlePhotos.map((photo, index) => {
              const isActive = selected === index;
              return (
                <div
                  key={photo.src}
                  className="mb-5 break-inside-avoid"
                  style={{ visibility: isActive ? 'hidden' : 'visible' }}
                >
                  <motion.figure
                    layoutId={`turtle-photo-${photo.src}`}
                    role="button"
                    tabIndex={0}
                    aria-label={`Open ${photo.name}`}
                    onClick={() => setSelected(index)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        setSelected(index);
                      }
                    }}
                    initial={false}
                    animate={{ y: 0 }}
                    whileHover={{ y: HOVER_LIFT, transition: HOVER_TRANSITION }}
                    transition={CARD_TRANSITION}
                    className="block cursor-zoom-in border border-border bg-card p-2 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <img
                      src={photo.src}
                      alt={`Turtle photo: ${photo.name}`}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className="block h-auto w-full"
                    />
                    <figcaption className="px-1 pb-1 pt-3 font-['Caveat'] text-xl capitalize text-muted-foreground">
                      {photo.name}
                    </figcaption>
                  </motion.figure>
                </div>
              );
            })}
          </section>
        ) : (
          <section className="mx-auto flex max-w-xl flex-col items-center border border-dashed border-border bg-card/70 px-6 py-12 text-center sm:py-16">
            <div className="mb-5 grid h-14 w-14 place-items-center border border-border bg-background text-primary">
              <ImagePlus aria-hidden="true" className="h-6 w-6" />
            </div>
            <h2 className="font-['Instrument_Serif'] text-3xl">The shell is ready.</h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Add your turtle photos to{' '}
              <code className="rounded-sm bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                src/assets/turtle/
              </code>{' '}
              and they’ll appear here after the next update.
            </p>
            <span className="mt-5 font-['Caveat'] text-xl text-primary">
              jpg · png · webp · heic · heif · avif · gif
            </span>
          </section>
        )}
      </div>

      <AnimatePresence>
        {selectedPhoto && (
          <>
            <motion.div
              key="turtle-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="fixed inset-0 z-[110] bg-black/70 backdrop-blur-md"
              onClick={() => setSelected(null)}
            />
            <div key="turtle-popup" className="pointer-events-none fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-8">
              <motion.figure
                key={`turtle-photo-${selectedPhoto.src}`}
                layoutId={`turtle-photo-${selectedPhoto.src}`}
                onClick={(event) => event.stopPropagation()}
                transition={MODAL_TRANSITION}
                role="dialog"
                aria-modal="true"
                aria-label={`Turtle photo: ${selectedPhoto.name}`}
                className="pointer-events-auto relative max-h-[88vh] max-w-[min(94vw,1100px)] cursor-zoom-out border border-border bg-card p-2 shadow-2xl"
              >
                <img
                  src={selectedPhoto.src}
                  alt={`Turtle photo: ${selectedPhoto.name}`}
                  draggable={false}
                  className="block max-h-[76vh] w-auto max-w-full object-contain"
                />
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { delay: 0.15, duration: 0.2 } }}
                  exit={{ opacity: 0, transition: { duration: 0.1 } }}
                  className="flex items-end justify-between gap-4 px-1 pb-1 pt-3"
                >
                  <figcaption className="font-['Caveat'] text-xl capitalize text-muted-foreground">
                    {selectedPhoto.name}
                  </figcaption>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="shrink-0 rounded-sm border border-border px-2.5 py-0.5 font-['Caveat'] text-xl leading-tight text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Close
                  </button>
                </motion.div>
              </motion.figure>
            </div>
          </>
        )}
      </AnimatePresence>
    </main>
  );
};

export default TurtlePage;

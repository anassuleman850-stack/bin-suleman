import {AnimatePresence, motion} from 'motion/react';
import {ChevronLeft, ChevronRight, Expand, X} from 'lucide-react';
import {useCallback, useEffect, useRef, useState} from 'react';
import {cx} from '../../lib/cx';
import {EASE} from '../../lib/motion';
import {resolveImage} from '../../lib/images';

interface ProductGalleryProps {
  images: string[];
  name: string;
  sku: string;
}

export function ProductGallery({images, name, sku}: ProductGalleryProps) {
  const sources = images.length > 0 ? images.map((image) => resolveImage(image)) : [];
  const [active, setActive] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({x: 50, y: 50});
  const [lightbox, setLightbox] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  const safeActive = Math.min(active, Math.max(0, sources.length - 1));
  const current = sources[safeActive];

  const goTo = useCallback(
    (index: number) => {
      const next = (index + sources.length) % sources.length;
      setActive(next);
      setZoomed(false);
      const track = trackRef.current;
      if (track) {
        track.scrollTo({left: next * track.clientWidth, behavior: 'smooth'});
      }
    },
    [sources.length]
  );

  // Lightbox keyboard + scroll lock
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightbox(false);
      if (event.key === 'ArrowRight') goTo(safeActive + 1);
      if (event.key === 'ArrowLeft') goTo(safeActive - 1);
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [lightbox, goTo, safeActive]);

  if (sources.length === 0) return null;

  return (
    <>
      {/* Mobile — native snap carousel */}
      <div className="lg:hidden">
        <div
          ref={trackRef}
          onScroll={(event) => {
            const el = event.currentTarget;
            const index = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
            if (index !== active) setActive(index);
          }}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto bg-[#efece5]"
          aria-label={`${name} images`}
        >
          {sources.map((source, index) => (
            <button
              key={`${source}-${index}`}
              type="button"
              onClick={() => setLightbox(true)}
              className="relative aspect-[4/5] w-full shrink-0 snap-center"
              aria-label={`Open image ${index + 1} of ${sources.length} full screen`}
            >
              <img
                src={source}
                alt={`${name} — view ${index + 1}`}
                loading={index === 0 ? 'eager' : 'lazy'}
                decoding="async"
                fetchPriority={index === 0 ? 'high' : 'auto'}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-1.5" aria-label="Gallery">
            {sources.map((source, index) => (
              <button
                key={`dot-${source}-${index}`}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`Show image ${index + 1}`}
                aria-current={index === safeActive ? 'true' : undefined}
                className={cx(
                  'h-1 transition-all duration-300',
                  index === safeActive ? 'w-6 bg-charcoal' : 'w-3 bg-charcoal/20'
                )}
              />
            ))}
          </div>
          <p className="font-mono text-[10px] tabular-nums tracking-[0.1em] text-softgrey">
            {String(safeActive + 1).padStart(2, '0')} / {String(sources.length).padStart(2, '0')}
          </p>
        </div>
      </div>

      {/* Desktop — thumb rail + zoom stage */}
      <div className="hidden gap-4 lg:grid lg:grid-cols-[72px_minmax(0,1fr)]">
        <div className="order-1 flex flex-col gap-2">
          {sources.map((source, index) => (
            <button
              key={`thumb-${source}-${index}`}
              type="button"
              onClick={() => {
                setActive(index);
                setZoomed(false);
              }}
              aria-label={`Show image ${index + 1}`}
              aria-current={index === safeActive}
              className={cx(
                'relative aspect-[4/5] w-[72px] overflow-hidden border transition-all duration-300',
                index === safeActive
                  ? 'border-charcoal opacity-100'
                  : 'border-transparent opacity-55 hover:opacity-100'
              )}
            >
              <img loading="lazy" decoding="async" src={source} alt="" aria-hidden="true" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>

        <div className="order-2">
          <div
            onMouseEnter={() => setZoomed(true)}
            onMouseLeave={() => setZoomed(false)}
            onMouseMove={(event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              setOrigin({
                x: ((event.clientX - rect.left) / rect.width) * 100,
                y: ((event.clientY - rect.top) / rect.height) * 100,
              });
            }}
            className="relative aspect-[4/5] w-full overflow-hidden bg-[#efece5]"
          >
            <img loading="lazy" decoding="async"
              src={current}
              alt={`${name} — ${sku}`}
              fetchPriority="high"
              style={
                zoomed
                  ? {transform: 'scale(1.85)', transformOrigin: `${origin.x}% ${origin.y}%`}
                  : undefined
              }
              className="h-full w-full object-cover transition-transform duration-300 ease-out"
            />
            <button
              type="button"
              onClick={() => setLightbox(true)}
              aria-label="View image full screen"
              className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center bg-ivory/92 text-charcoal backdrop-blur-sm transition-colors hover:bg-charcoal hover:text-ivory"
            >
              <Expand className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
          <p className="mt-2.5 flex items-center gap-2 text-[9.5px] tracking-[0.16em] uppercase text-softgrey">
            <span className="h-px w-6 bg-hairline" aria-hidden="true" />
            Hover to magnify · click to expand
          </p>
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.25, ease: EASE}}
            className="fixed inset-0 z-[90] flex flex-col bg-charcoal/97"
            role="dialog"
            aria-modal="true"
            aria-label={`${name} image viewer`}
          >
            <div className="flex items-center justify-between px-5 py-4 sm:px-8">
              <p className="font-mono text-[10px] tabular-nums tracking-[0.16em] text-ivory/60">
                {String(safeActive + 1).padStart(2, '0')} / {String(sources.length).padStart(2, '0')}
              </p>
              <button
                type="button"
                onClick={() => setLightbox(false)}
                aria-label="Close image viewer"
                className="flex h-10 w-10 items-center justify-center border border-ivory/25 text-ivory transition-colors hover:bg-ivory hover:text-charcoal"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="relative flex flex-1 items-center justify-center px-4 pb-4 sm:px-16">
              {sources.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => goTo(safeActive - 1)}
                    aria-label="Previous image"
                    className="absolute left-2 z-10 flex h-11 w-11 items-center justify-center border border-ivory/25 text-ivory transition-colors hover:bg-ivory hover:text-charcoal sm:left-5"
                  >
                    <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    onClick={() => goTo(safeActive + 1)}
                    aria-label="Next image"
                    className="absolute right-2 z-10 flex h-11 w-11 items-center justify-center border border-ivory/25 text-ivory transition-colors hover:bg-ivory hover:text-charcoal sm:right-5"
                  >
                    <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </>
              )}
              <motion.img
                key={current}
                initial={{opacity: 0, scale: 0.99}}
                animate={{opacity: 1, scale: 1}}
                transition={{duration: 0.35, ease: EASE}}
                src={current}
                alt={`${name} — view ${safeActive + 1}`}
                className="max-h-[80vh] max-w-full object-contain"
              />
            </div>

            {sources.length > 1 && (
              <div className="no-scrollbar flex justify-center gap-2 overflow-x-auto px-4 pb-6">
                {sources.map((source, index) => (
                  <button
                    key={`lb-${source}-${index}`}
                    type="button"
                    onClick={() => goTo(index)}
                    aria-label={`Show image ${index + 1}`}
                    className={cx(
                      'h-14 w-11 shrink-0 overflow-hidden border transition-opacity',
                      index === safeActive ? 'border-ivory opacity-100' : 'border-transparent opacity-45 hover:opacity-80'
                    )}
                  >
                    <img loading="lazy" decoding="async" src={source} alt="" aria-hidden="true" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

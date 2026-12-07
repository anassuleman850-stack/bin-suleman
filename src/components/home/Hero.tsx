import {motion, useReducedMotion} from 'motion/react';
import {ArrowDown, ArrowUpRight} from 'lucide-react';
import {useStore} from '../../context/StoreContext';
import {EDITORIAL, resolveImage} from '../../lib/images';
import {EASE} from '../../lib/motion';
import {formatCurrency} from '../../lib/pricing';

interface HeroProps {
  onNavigate: (path: string) => void;
}

export function Hero({onNavigate}: HeroProps) {
  const {settings} = useStore();
  const reduced = useReducedMotion();
  const image = resolveImage(settings.heroImage, EDITORIAL.hero);

  return (
    <section className="relative isolate w-full overflow-hidden bg-[#efece5]" aria-label="Campaign">
      <motion.img
        src={image}
        alt="Ashraf Jewellers 22K gold campaign"
        fetchPriority="high"
        initial={reduced ? false : {scale: 1.07}}
        animate={{scale: 1}}
        transition={{duration: 2.4, ease: EASE}}
        className="absolute inset-0 h-full w-full object-cover object-[60%_28%] sm:object-[62%_center] lg:object-center"
      />

      {/* Directional scrims keep type legible without flattening the photograph */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-charcoal/32"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-charcoal/92 via-charcoal/45 to-charcoal/15"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-charcoal/55 via-charcoal/10 to-transparent"
      />

      <div className="container-editorial relative z-10 flex min-h-[100svh] flex-col justify-end pb-10 pt-[132px] sm:pb-14 lg:min-h-[94svh]">
        <div className="max-w-[780px]">
          <motion.p
            initial={reduced ? false : {opacity: 0, y: 16}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.7, ease: EASE, delay: 0.25}}
            className="eyebrow text-ivory/80"
          >
            {settings.heroTagline} · Lahore
          </motion.p>

          <motion.h1
            initial={reduced ? false : {opacity: 0, y: 26}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.9, ease: EASE, delay: 0.38}}
            className="display-xl mt-4 text-ivory"
          >
            Jewellery that
            <br />
            remembers.
          </motion.h1>

          <motion.p
            initial={reduced ? false : {opacity: 0, y: 18}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.8, ease: EASE, delay: 0.52}}
            className="mt-5 max-w-[46ch] text-[14px] leading-relaxed text-ivory/80 sm:text-[15px]"
          >
            {settings.heroSubtitle}
          </motion.p>

          <motion.div
            initial={reduced ? false : {opacity: 0, y: 18}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.8, ease: EASE, delay: 0.64}}
            className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <button type="button" onClick={() => onNavigate('/collections')} className="btn btn-solid-ivory">
              Explore Collection
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
            <button type="button" onClick={() => onNavigate('/collections/gold')} className="btn btn-onimage">
              Shop Now
            </button>
          </motion.div>
        </div>

        <motion.div
          initial={reduced ? false : {opacity: 0}}
          animate={{opacity: 1}}
          transition={{duration: 1, ease: EASE, delay: 0.9}}
          className="mt-12 flex flex-col gap-5 border-t border-ivory/20 pt-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[9.5px] font-medium tracking-[0.2em] uppercase text-ivory/70">
            <li>22K hallmarked gold</li>
            <li aria-hidden="true" className="hidden h-3 w-px bg-ivory/25 sm:block" />
            <li>Insured nationwide delivery</li>
            <li aria-hidden="true" className="hidden h-3 w-px bg-ivory/25 sm:block" />
            <li>Atelier visits by appointment</li>
          </ul>

          <div className="flex items-center justify-between gap-6">
            <p className="font-mono text-[10.5px] tabular-nums tracking-[0.08em] text-ivory/70">
              22K {formatCurrency(settings.rate22k, settings.currency)}/g
            </p>
            <button
              type="button"
              onClick={() =>
                document.getElementById('brand-intro')?.scrollIntoView({behavior: 'smooth', block: 'start'})
              }
              aria-label="Scroll to content"
              className="flex items-center gap-2 text-[9.5px] tracking-[0.2em] uppercase text-ivory/60 transition-colors hover:text-ivory"
            >
              Scroll
              <ArrowDown className="h-3.5 w-3.5 animate-bounce" strokeWidth={1.4} />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

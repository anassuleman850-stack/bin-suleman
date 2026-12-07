import {motion} from 'motion/react';
import {ArrowUpRight} from 'lucide-react';
import {useState} from 'react';
import {useStore} from '../context/StoreContext';
import type {CollectionSlug} from '../types/jewellery';

interface HeroSectionProps {
  onExploreCollection: (slug?: CollectionSlug) => void;
  onDiscoverMore: () => void;
}

const METAL_SELECTORS: Array<{
  slug: CollectionSlug;
  label: string;
  swatch: string;
  spec: string;
}> = [
  {
    slug: 'gold',
    label: '22K Yellow Gold',
    swatch: '#D4AF37',
    spec: '22K Signature Collection',
  },
  {
    slug: 'bridal',
    label: 'Antique Bridal Gold',
    swatch: '#C6A15B',
    spec: 'Heirloom Bridal Sets',
  },
  {
    slug: 'diamond',
    label: '18K White Gold & Diamond',
    swatch: '#D6D6D2',
    spec: 'Certified VVS Solitaires',
  },
];

export function HeroSection({onExploreCollection, onDiscoverMore}: HeroSectionProps) {
  const {settings} = useStore();
  const [activeMetal, setActiveMetal] = useState<CollectionSlug>('gold');
  const currentMeta = METAL_SELECTORS.find((m) => m.slug === activeMetal) ?? METAL_SELECTORS[0];

  return (
    <section id="home" className="pt-2 pb-10 px-4 sm:px-8">
      <div className="max-w-[1360px] mx-auto relative rounded-[28px] overflow-hidden bg-[#EFECE5] border border-[#E4E0D8] min-h-[84vh] flex flex-col justify-between">
        {/* Full-bleed campaign background photography */}
        <img loading="lazy" decoding="async"
          src={settings.heroImage}
          alt="Ashraf Jewellers 22K Signature Gold Campaign"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-[28%_center] md:object-center"
        />

        {/* Measured subtle stone-tinted gradient overlay to preserve editorial contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#F8F6F1]/25 via-[#F8F6F1]/35 to-[#F8F6F1]/80"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#F8F6F1]/85 via-transparent to-[#F8F6F1]/20"
        />

        {/* Top spacing inside hero canvas */}
        <div className="relative z-10 p-6 sm:p-10 flex items-center justify-between">
          <span className="text-[11px] font-medium tracking-[0.22em] text-[#25231F]/75 uppercase">
            {settings.heroTagline} · LAHORE
          </span>
          <span className="hidden sm:inline-block text-[11px] font-mono tabular-nums tracking-[0.12em] text-[#25231F]/70">
            55 Main Shadman Market · 22K {settings.currency} {settings.rate22k.toLocaleString('en-PK')}/g
          </span>
        </div>

        {/* Center oversized modern thin wordmark */}
        <div className="relative z-10 px-6 sm:px-12 my-auto py-8">
          <motion.h1
            initial={{opacity: 0, y: 18}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.7, ease: [0.16, 1, 0.3, 1]}}
            className="font-sans font-extralight text-[#25231F] tracking-[-0.045em] leading-[0.86] text-[clamp(4.5rem,15vw,13.5rem)] select-none"
          >
            {settings.heroWordmark}
          </motion.h1>
        </div>

        {/* Bottom campaign details & interactive selectors */}
        <div className="relative z-10 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          {/* Left: Subtle gold tone & collection selectors */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div>
              <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#25231F]">
                {settings.heroTagline}
              </p>
              <p className="font-serif text-xl sm:text-2xl text-[#25231F]/85 mt-1">
                {settings.heroSubtitle}
              </p>
            </div>

            <div className="flex items-center gap-3 pt-1">
              {METAL_SELECTORS.map((item) => {
                const selected = item.slug === activeMetal;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => setActiveMetal(item.slug)}
                    aria-label={item.label}
                    title={item.label}
                    className={`flex items-center gap-2 pr-3 pl-1.5 py-1.5 rounded-full border transition-all cursor-pointer ${
                      selected
                        ? 'bg-white border-[#25231F] shadow-sm'
                        : 'bg-white/65 border-[#E4E0D8] hover:bg-white'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0"
                      style={{backgroundColor: item.swatch}}
                    />
                    <span className="text-[11px] font-medium text-[#25231F] whitespace-nowrap">
                      {item.label.split(' ')[0]} {item.label.split(' ')[1]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Signature Collection info + primary CTAs */}
          <div className="lg:col-span-7 flex flex-col sm:flex-row sm:items-end justify-between lg:justify-end gap-6">
            <div className="sm:text-right">
              <p className="text-sm font-medium text-[#25231F]">{currentMeta.spec}</p>
              <p className="text-xs text-[#25231F]/65 mt-0.5">
                22K Premium Gold Jewellery · Hallmarked Craft
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onExploreCollection(activeMetal)}
                className="px-6 py-3 rounded-full bg-[#25231F] text-white text-[11px] font-medium tracking-[0.16em] uppercase hover:bg-[#C6A15B] transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                EXPLORE COLLECTION
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onDiscoverMore}
                className="px-6 py-3 rounded-full bg-white text-[#25231F] border border-[#E4E0D8] text-[11px] font-medium tracking-[0.16em] uppercase hover:border-[#25231F] transition-colors whitespace-nowrap cursor-pointer"
              >
                DISCOVER MORE
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

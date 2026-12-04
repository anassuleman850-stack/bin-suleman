import {motion} from 'motion/react';
import {useStore} from '../context/StoreContext';
import {IMG_GOLD} from '../lib/seedData';

interface FeaturesSectionProps {
  onShopNow: () => void;
  onViewMore: () => void;
}

const SPECS = [
  {label: 'Brand', value: 'Ashraf Jewellers'},
  {label: 'Category', value: 'Fine Jewellery'},
  {label: 'Purity', value: '22K Gold'},
  {label: 'Craftsmanship', value: 'Premium'},
  {label: 'Collection', value: 'Signature'},
  {label: 'Design', value: 'Timeless Luxury'},
];

export function FeaturesSection({onShopNow, onViewMore}: FeaturesSectionProps) {
  const {settings} = useStore();

  return (
    <section id="features" className="py-12 px-4 sm:px-8">
      <div className="max-w-[1360px] mx-auto">
        {/* Thin horizontal divider + small heading */}
        <div className="border-t border-[#E8E8E5] pt-6 pb-10">
          <h2 className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#171717]/70">
            FEATURES
          </h2>
        </div>

        {/* Asymmetric overlapping editorial layout using rounded rectangular containers */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* LEFT SECTION: Large heading "Feel the Elegance." + gold pieces photograph */}
          <motion.div
            initial={{opacity: 0, y: 16}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, margin: '-40px'}}
            transition={{duration: 0.5, ease: [0.16, 1, 0.3, 1]}}
            className="lg:col-span-4 flex flex-col justify-between gap-6"
          >
            <div className="pt-2">
              <h3 className="font-sans font-light text-[#171717] text-4xl sm:text-5xl xl:text-6xl tracking-[-0.03em] leading-[1.02]">
                Feel the
                <br />
                <span className="font-serif italic text-[#C5A15A]">Elegance.</span>
              </h3>
            </div>

            <div className="rounded-[24px] overflow-hidden bg-white border border-[#E8E8E5] aspect-[4/3] lg:aspect-[4/4.3]">
              <img
                src={IMG_GOLD}
                alt="Signature 22K gold rings, chain necklace, and brushed cuff"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
            </div>
          </motion.div>

          {/* MIDDLE SECTION: Clean specification card + CTAs + overlapping craftsmanship close-up */}
          <motion.div
            initial={{opacity: 0, y: 20}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, margin: '-40px'}}
            transition={{duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1]}}
            className="lg:col-span-4 flex flex-col justify-between gap-6"
          >
            <div className="bg-white rounded-[24px] border border-[#E8E8E5] p-7 flex flex-col justify-between">
              <dl className="divide-y divide-[#E8E8E5]">
                {SPECS.map((spec) => (
                  <div
                    key={spec.label}
                    className="py-2.5 flex items-center justify-between text-xs gap-4"
                  >
                    <dt className="text-[#171717]/55 uppercase tracking-[0.12em] text-[10px]">
                      {spec.label}
                    </dt>
                    <dd className="text-[#171717] font-medium text-right">{spec.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="flex flex-wrap items-center gap-3 mt-6 pt-2">
                <button
                  type="button"
                  onClick={onShopNow}
                  className="px-5 py-2.5 rounded-full bg-[#171717] text-white text-[11px] font-medium tracking-[0.16em] uppercase hover:bg-[#C5A15A] transition-colors whitespace-nowrap cursor-pointer"
                >
                  SHOP NOW
                </button>
                <button
                  type="button"
                  onClick={onViewMore}
                  className="px-5 py-2.5 rounded-full bg-white text-[#171717] border border-[#E8E8E5] text-[11px] font-medium tracking-[0.16em] uppercase hover:border-[#171717] transition-colors whitespace-nowrap cursor-pointer"
                >
                  VIEW MORE
                </button>
              </div>
            </div>

            <div className="rounded-[24px] overflow-hidden bg-white border border-[#E8E8E5] aspect-[4/3] lg:-mt-2 lg:ml-4 shadow-[0_10px_30px_rgba(0,0,0,0.04)]">
              <img
                src={settings.featureCraftImage}
                alt="Close-up intricate 22K gold filigree craftsmanship"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
            </div>
          </motion.div>

          {/* RIGHT SECTION: Tall vertical lifestyle photo + editorial quote with soft gold highlights */}
          <motion.div
            initial={{opacity: 0, y: 24}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, margin: '-40px'}}
            transition={{duration: 0.6, delay: 0.14, ease: [0.16, 1, 0.3, 1]}}
            className="lg:col-span-4 flex flex-col justify-between gap-6"
          >
            <div className="rounded-[24px] overflow-hidden bg-white border border-[#E8E8E5] aspect-[3/4] flex-1">
              <img
                src={settings.featureLifestyleImage}
                alt="Editorial portrait featuring layered 22K gold necklaces and bangles"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
            </div>

            <div className="px-2 pb-1">
              <p className="font-sans text-sm sm:text-base font-light tracking-[0.04em] leading-relaxed text-[#171717] uppercase">
                THE ART OF <span className="text-[#C5A15A] font-medium">FINE JEWELLERY</span> THAT
                INSPIRES <span className="text-[#C5A15A] font-medium">CONFIDENCE</span> AND
                CELEBRATES EVERY <span className="text-[#C5A15A] font-medium">PRECIOUS MOMENT.</span>
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

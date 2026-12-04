import {motion} from 'motion/react';
import {ArrowUpRight, Pencil, ShoppingBag} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import type {CollectionSlug} from '../types/jewellery';

interface CollectionsSectionProps {
  onSelectCollection: (slug: CollectionSlug) => void;
  onEditCollection?: (collectionId: string) => void;
}

export function CollectionsSection({
  onSelectCollection,
  onEditCollection,
}: CollectionsSectionProps) {
  const {collections} = useStore();
  const featured = collections.slice(0, 3);

  return (
    <section id="collections" className="py-12 px-4 sm:px-8">
      <div className="max-w-[1360px] mx-auto">
        {/* Thin horizontal divider + small section heading */}
        <div className="border-t border-[#E8E8E5] pt-6 pb-8 flex items-center justify-between">
          <h2 className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#171717]/70">
            OUR COLLECTIONS
          </h2>
          <span className="text-[11px] tracking-[0.12em] text-[#171717]/50 hidden sm:inline">
            22K Gold · Bridal Heritage · Fine Diamonds
          </span>
        </div>

        {/* 3 large rounded cards in one horizontal row (swipeable on mobile) */}
        <div className="flex overflow-x-auto snap-x snap-mandatory gap-6 pb-4 no-scrollbar md:grid md:grid-cols-3 md:overflow-visible md:pb-0">
          {featured.map((item, idx) => {
            const slug = (item.slug as CollectionSlug) || 'gold';
            return (
              <motion.div
                key={item.id}
                initial={{opacity: 0, y: 18}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, margin: '-40px'}}
                transition={{duration: 0.45, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1]}}
                className="min-w-[82vw] sm:min-w-[60vw] md:min-w-0 snap-start flex flex-col"
              >
                <div
                  onClick={() => onSelectCollection(slug)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectCollection(slug);
                    }
                  }}
                  className="group relative bg-white rounded-[24px] border border-[#E8E8E5] overflow-hidden cursor-pointer shadow-[0_4px_20px_rgba(0,0,0,0.02)] hover:shadow-[0_14px_36px_rgba(0,0,0,0.06)] transition-shadow duration-300"
                >
                  {/* Large jewellery photography with hover zoom + center dark circular VIEW button */}
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#EAEAE6]">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-colors duration-300 flex items-center justify-center">
                      <span className="w-16 h-16 rounded-full bg-[#171717] text-white text-[10px] font-medium tracking-[0.2em] uppercase flex items-center justify-center opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300 shadow-lg">
                        VIEW
                      </span>
                    </div>
                    {onEditCollection && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditCollection(item.id);
                        }}
                        aria-label={`Edit ${item.name}`}
                        className="absolute top-3.5 right-3.5 h-8 px-3 rounded-full bg-white/95 text-[#171717] text-[11px] font-medium flex items-center gap-1 shadow-sm hover:bg-[#C5A15A] hover:text-white transition-colors z-10 cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                        Edit
                      </button>
                    )}
                  </div>

                  {/* Card body */}
                  <div className="p-6 flex items-end justify-between gap-4">
                    <div>
                      <h3 className="font-serif text-2xl text-[#171717] leading-tight">
                        {item.name}
                      </h3>
                      <p className="text-xs text-[#171717]/65 mt-1.5 line-clamp-2">
                        {item.description}
                      </p>
                      <p className="text-xs font-mono tabular-nums text-[#C5A15A] mt-3">
                        {item.startingPriceLabel}
                      </p>
                    </div>
                    <span
                      aria-hidden="true"
                      className="w-10 h-10 rounded-full border border-[#E8E8E5] flex items-center justify-center shrink-0 text-[#171717] group-hover:bg-[#171717] group-hover:text-white group-hover:border-[#171717] transition-colors"
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>

                {/* Under each card: display its name and small circular shopping or arrow icon */}
                <div className="mt-3.5 px-2 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => onSelectCollection(slug)}
                    className="text-xs font-medium tracking-[0.1em] uppercase text-[#171717]/80 hover:text-[#171717] transition-colors cursor-pointer"
                  >
                    {item.name}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectCollection(slug)}
                    aria-label={`Browse ${item.name}`}
                    className="w-8 h-8 rounded-full border border-[#E8E8E5] bg-white flex items-center justify-center text-[#171717]/75 hover:bg-[#171717] hover:text-white transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.6} />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

import {ArrowLeft, ArrowRight, ArrowUpRight, Pencil} from 'lucide-react';
import {useMemo, useState} from 'react';
import {CollectionsSection} from '../components/CollectionsSection';
import {FeaturesSection} from '../components/FeaturesSection';
import {GoldPriceTicker} from '../components/GoldPriceTicker';
import {HeroSection} from '../components/HeroSection';
import {useStore} from '../context/StoreContext';
import {BUSINESS_PROFILE} from '../lib/businessProfile';
import {calculateProductPrice, formatCurrency} from '../lib/pricing';
import type {CollectionSlug, Product} from '../types/jewellery';

interface HomePageProps {
  onNavigate: (path: string) => void;
  onEditProduct: (productId: string) => void;
  onEditCollection: (collectionId: string) => void;
  onEditSection: (tab: 'rates' | 'collections' | 'editorial') => void;
}

export function HomePage({
  onNavigate,
  onEditProduct,
  onEditCollection,
  onEditSection,
}: HomePageProps) {
  const {products, settings, isAdmin} = useStore();
  const [showcaseIndex, setShowcaseIndex] = useState(0);

  const showcasePieces = useMemo(() => {
    const featured = products.filter((p) => p.isFeatured);
    return featured.length >= 4 ? featured.slice(0, 4) : products.slice(0, 4);
  }, [products]);

  const currentShowcase: Product | undefined =
    showcasePieces[showcaseIndex % Math.max(1, showcasePieces.length)];
  const currentBreakdown = currentShowcase
    ? calculateProductPrice(currentShowcase, settings)
    : null;

  return (
    <>
      <GoldPriceTicker />

      <div className="relative">
        <HeroSection
          onExploreCollection={(slug?: CollectionSlug) =>
            onNavigate(slug ? `/collections/${slug}` : '/collections')
          }
          onDiscoverMore={() => onNavigate('/services')}
        />
        {isAdmin && (
          <button
            type="button"
            onClick={() => onEditSection('editorial')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/95 border border-[#E8E8E5] shadow-sm text-[11px] font-medium text-[#171717] hover:border-[#C5A15A] hover:text-[#C5A15A] transition-colors absolute top-16 right-10 z-20 cursor-pointer"
          >
            <Pencil className="w-3 h-3" />
            Edit Hero
          </button>
        )}
      </div>

      <CollectionsSection
        onSelectCollection={(slug) => onNavigate(`/collections/${slug}`)}
        onEditCollection={isAdmin ? (id) => onEditCollection(id) : undefined}
      />

      <div className="relative">
        <FeaturesSection
          onShopNow={() => onNavigate('/collections/gold')}
          onViewMore={() => onNavigate('/services')}
        />
        {isAdmin && (
          <div className="max-w-[1360px] mx-auto px-4 sm:px-8 -mt-4 mb-4 flex justify-end">
            <button
              type="button"
              onClick={() => onEditSection('editorial')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#E8E8E5] text-[11px] font-medium text-[#171717] hover:border-[#C5A15A] hover:text-[#C5A15A] transition-colors cursor-pointer"
            >
              <Pencil className="w-3 h-3" />
              Edit Features Section
            </button>
          </div>
        )}
      </div>

      {/* Our Services Editorial Strip */}
      <section className="py-12 px-4 sm:px-8">
        <div className="max-w-[1360px] mx-auto">
          <div className="border-t border-[#E8E8E5] pt-6 pb-8 flex items-center justify-between gap-4">
            <h2 className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#171717]/70">
              OUR SERVICES
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('/services')}
              className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.14em] uppercase text-[#171717]/75 hover:text-[#C5A15A] transition-colors cursor-pointer"
            >
              Explore All Services
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {BUSINESS_PROFILE.services.map((service) => (
              <div
                key={service.id}
                onClick={() => onNavigate('/services')}
                className="bg-white rounded-[24px] border border-[#E8E8E5] overflow-hidden cursor-pointer group hover:shadow-[0_12px_32px_rgba(0,0,0,0.05)] transition-shadow"
              >
                <div className="aspect-[16/10] bg-[#EAEAE6] overflow-hidden">
                  <img
                    src={service.imageUrl}
                    alt={service.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5 space-y-1.5">
                  <h3 className="font-serif text-xl text-[#171717]">{service.title}</h3>
                  <p className="text-xs text-[#171717]/65 leading-relaxed">{service.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Wide Editorial Signature Showcase */}
      <section className="py-12 px-4 sm:px-8">
        <div className="max-w-[1360px] mx-auto">
          <div className="border-t border-[#E8E8E5] pt-6 pb-8 flex items-center justify-between">
            <h2 className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#171717]/70">
              SIGNATURE SHOWCASE
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setShowcaseIndex(
                    (prev) =>
                      (prev - 1 + showcasePieces.length) % Math.max(1, showcasePieces.length)
                  )
                }
                aria-label="Previous signature piece"
                className="w-9 h-9 rounded-full border border-[#E8E8E5] bg-white flex items-center justify-center text-[#171717] hover:bg-[#171717] hover:text-white transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() =>
                  setShowcaseIndex((prev) => (prev + 1) % Math.max(1, showcasePieces.length))
                }
                aria-label="Next signature piece"
                className="w-9 h-9 rounded-full border border-[#E8E8E5] bg-white flex items-center justify-center text-[#171717] hover:bg-[#171717] hover:text-white transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          {currentShowcase && currentBreakdown && (
            <div className="bg-white rounded-[28px] border border-[#E8E8E5] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div
                onClick={() => onNavigate(`/product/${currentShowcase.slug}`)}
                className="lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:min-h-[420px] bg-[#EAEAE6] overflow-hidden cursor-pointer relative group"
              >
                <img
                  src={currentShowcase.images[0]}
                  alt={currentShowcase.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-between gap-6">
                <div>
                  <div className="flex items-center justify-between text-[11px] tracking-[0.16em] uppercase text-[#171717]/55">
                    <span>
                      0{(showcaseIndex % showcasePieces.length) + 1} / 0{showcasePieces.length}
                    </span>
                    <span className="font-mono">{currentShowcase.purity}</span>
                  </div>

                  <h3 className="font-serif text-3xl sm:text-4xl text-[#171717] mt-4 leading-tight">
                    {currentShowcase.name}
                  </h3>
                  <p className="text-sm text-[#171717]/70 mt-3 leading-relaxed">
                    {currentShowcase.description}
                  </p>

                  <div className="mt-6 pt-5 border-t border-[#E8E8E5] grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="text-[#171717]/50 block text-[10px] uppercase tracking-[0.14em]">
                        Weight
                      </span>
                      <span className="font-mono tabular-nums font-medium mt-1 block">
                        {currentShowcase.weightGrams.toFixed(1)} g
                      </span>
                    </div>
                    <div>
                      <span className="text-[#171717]/50 block text-[10px] uppercase tracking-[0.14em]">
                        Valuation
                      </span>
                      <span className="font-mono tabular-nums font-medium text-[#C5A15A] mt-1 block">
                        {formatCurrency(currentBreakdown.finalPrice, settings.currency)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate(`/product/${currentShowcase.slug}`)}
                    className="px-6 py-3 rounded-full bg-[#171717] text-white text-[11px] font-medium tracking-[0.16em] uppercase hover:bg-[#C5A15A] transition-colors cursor-pointer"
                  >
                    VIEW PIECE
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('/collections')}
                    className="px-6 py-3 rounded-full border border-[#E8E8E5] text-[#171717] text-[11px] font-medium tracking-[0.16em] uppercase hover:border-[#171717] transition-colors cursor-pointer"
                  >
                    ALL COLLECTIONS
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => onEditProduct(currentShowcase.id)}
                      className="px-4 py-3 rounded-full border border-[#C5A15A]/50 text-[#C5A15A] text-[11px] font-medium tracking-[0.12em] uppercase hover:bg-[#C5A15A] hover:text-white transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      Edit
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

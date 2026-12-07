import {AnimatePresence} from 'motion/react';
import {ArrowRight, MessageCircle, SearchX} from 'lucide-react';
import {useState} from 'react';
import {ProductCard} from '../product/ProductCard';
import {QuickViewModal} from '../product/QuickViewModal';
import {Reveal} from '../ui/Reveal';
import {BRAND} from '../../lib/brand';
import type {Product} from '../../types/jewellery';

interface ProductGridProps {
  products: Product[];
  isLoading: boolean;
  onNavigate: (path: string) => void;
  onReset?: () => void;
  skeletonCount?: number;
}

export function ProductGrid({
  products,
  isLoading,
  onNavigate,
  onReset,
  skeletonCount = 8,
}: ProductGridProps) {
  const [quickView, setQuickView] = useState<Product | null>(null);

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-5 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({length: skeletonCount}).map((_, index) => (
          <div key={index}>
            <div className="skeleton aspect-[4/5] w-full" />
            <div className="skeleton mt-4 h-3 w-3/4" />
            <div className="skeleton mt-2 h-3 w-1/3" />
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="border border-hairline bg-pure px-6 py-16 text-center">
        <SearchX className="mx-auto h-6 w-6 text-softgrey" strokeWidth={1.2} />
        <p className="mt-4 font-serif text-2xl text-charcoal">No pieces match this selection</p>
        <p className="mx-auto mt-2 max-w-[42ch] text-[12.5px] leading-relaxed text-softgrey">
          Try widening the price band or browsing another chapter — or speak to the atelier and we
          will look through the workshop for you.
        </p>
        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          {onReset && (
            <button type="button" onClick={onReset} className="btn btn-primary btn-sm">
              Reset filters
            </button>
          )}
          <a
            href={BRAND.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline btn-sm"
          >
            <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
            Ask the atelier
          </a>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-5 lg:grid-cols-3 xl:grid-cols-4">
        {products.map((product, index) => (
          <Reveal key={product.id} delay={Math.min(index, 7) * 0.04}>
            <ProductCard
              product={product}
              onNavigate={onNavigate}
              onQuickView={setQuickView}
              priority={index < 4}
            />
          </Reveal>
        ))}
      </div>

      <AnimatePresence>
        {quickView && (
          <QuickViewModal
            product={quickView}
            onClose={() => setQuickView(null)}
            onNavigate={onNavigate}
          />
        )}
      </AnimatePresence>
    </>
  );
}

export function ListingFooterLink({onNavigate}: {onNavigate: (path: string) => void}) {
  return (
    <button type="button" onClick={() => onNavigate('/contact')} className="link-line text-charcoal">
      Book a private viewing
      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
    </button>
  );
}

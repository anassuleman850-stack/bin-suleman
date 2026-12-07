import {AnimatePresence} from 'motion/react';
import {ArrowRight} from 'lucide-react';
import {useMemo, useState} from 'react';
import {useStore} from '../../context/StoreContext';
import {ProductCard} from '../product/ProductCard';
import {QuickViewModal} from '../product/QuickViewModal';
import {Reveal} from '../ui/Reveal';
import type {Product} from '../../types/jewellery';

interface FeaturedProductsProps {
  onNavigate: (path: string) => void;
}

export function FeaturedProducts({onNavigate}: FeaturedProductsProps) {
  const {products} = useStore();
  const [quickView, setQuickView] = useState<Product | null>(null);

  const featured = useMemo(() => {
    const highlighted = products.filter((product) => product.isFeatured);
    return (highlighted.length >= 4 ? highlighted : products).slice(0, 4);
  }, [products]);

  return (
    <section className="bg-pure py-20 sm:py-24" aria-labelledby="featured-pieces">
      <div className="container-editorial">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-antique">Featured pieces</p>
            <h2 id="featured-pieces" className="display-md mt-2">
              The signature edit
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/collections')}
            className="link-line self-start text-charcoal sm:self-auto"
          >
            View all pieces
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>

        {featured.length === 0 ? (
          <div className="mt-10 grid grid-cols-2 gap-5 lg:grid-cols-4">
            {[0, 1, 2, 3].map((key) => (
              <div key={key} className="animate-pulse">
                <div className="skeleton aspect-[4/5] w-full" />
                <div className="skeleton mt-4 h-3 w-3/4" />
                <div className="skeleton mt-2 h-3 w-1/3" />
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-5 lg:grid-cols-4">
            {featured.map((product, index) => (
              <Reveal key={product.id} delay={index * 0.07}>
                <ProductCard
                  product={product}
                  onNavigate={onNavigate}
                  onQuickView={setQuickView}
                  priority={index < 2}
                />
              </Reveal>
            ))}
          </div>
        )}

        <div className="mt-12 flex flex-col items-center gap-3 border-t border-hairline pt-6 text-center">
          <p className="text-[12px] leading-relaxed text-softgrey">
            Every price is calculated from today&apos;s gold rate, weight and making charges — nothing hidden.
          </p>
          <button type="button" onClick={() => onNavigate('/services')} className="link-line text-charcoal">
            See how we price
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>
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
    </section>
  );
}

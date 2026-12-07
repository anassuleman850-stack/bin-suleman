import {ArrowUpRight} from 'lucide-react';
import {formatCurrency, calculateProductPrice} from '../../lib/pricing';
import {resolveImage} from '../../lib/images';
import {useStore} from '../../context/StoreContext';
import type {Product} from '../../types/jewellery';

interface RecentlyViewedProps {
  products: Product[];
  onNavigate: (path: string) => void;
}

export function RecentlyViewed({products, onNavigate}: RecentlyViewedProps) {
  const {settings} = useStore();
  if (products.length === 0) return null;

  return (
    <section className="container-editorial pt-14 sm:pt-16">
      <div className="flex items-end justify-between gap-4 border-t border-hairline pt-6">
        <p className="eyebrow text-charcoal">Recently viewed</p>
        <button
          type="button"
          onClick={() => onNavigate('/jewellery')}
          className="link-line text-charcoal"
        >
          Browse all
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        </button>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {products.map((product) => (
          <button
            key={product.id}
            type="button"
            onClick={() => onNavigate(`/product/${product.slug}`)}
            className="group flex items-center gap-3 border border-hairline p-2.5 text-left transition-colors hover:border-charcoal/40"
          >
            <span className="h-16 w-14 shrink-0 overflow-hidden bg-[#efece5]">
              <img
                src={resolveImage(product.images[0])}
                alt={product.name}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-[1.05]"
              />
            </span>
            <span className="min-w-0">
              <span className="block truncate font-serif text-[14px] leading-snug text-charcoal">
                {product.name}
              </span>
              <span className="mt-0.5 block font-mono text-[10.5px] tabular-nums text-softgrey">
                {formatCurrency(
                  calculateProductPrice(product, settings).finalPrice,
                  settings.currency
                )}
              </span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

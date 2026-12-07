import {Heart, Plus} from 'lucide-react';
import {useState} from 'react';
import {useStore} from '../../context/StoreContext';
import {cx} from '../../lib/cx';
import {resolveImage} from '../../lib/images';
import {calculateProductPrice, formatCurrency} from '../../lib/pricing';
import type {Product} from '../../types/jewellery';

interface ProductCardProps {
  product: Product;
  onNavigate: (path: string) => void;
  onQuickView?: (product: Product) => void;
  priority?: boolean;
}

export function ProductCard({product, onNavigate, onQuickView, priority = false}: ProductCardProps) {
  const {settings, addToCart, wishlistIds, toggleWishlist} = useStore();
  const [added, setAdded] = useState(false);

  const price = calculateProductPrice(product, settings);
  const saved = wishlistIds.includes(product.id);
  const primary = resolveImage(product.images[0]);
  const secondary = product.images[1] ? resolveImage(product.images[1]) : null;
  const soldOut = product.availability === 'out_of_stock' || product.priceOnRequest;

  const handleAdd = (event: React.MouseEvent) => {
    event.stopPropagation();
    if (soldOut) {
      onNavigate(`/product/${product.slug}`);
      return;
    }
    addToCart(product, 1);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[4/5] overflow-hidden bg-[#efece5]">
        <button
          type="button"
          onClick={() => onNavigate(`/product/${product.slug}`)}
          aria-label={`View ${product.name}`}
          className="absolute inset-0 z-10"
        >
          <span className="sr-only">{product.name}</span>
        </button>

        <img
          src={primary}
          alt={product.name}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          className={cx(
            'h-full w-full object-cover transition-[transform,opacity] duration-[1100ms] ease-editorial',
            secondary ? 'group-hover:opacity-0' : 'group-hover:scale-[1.04]'
          )}
        />
        {secondary && (
          <img
            src={secondary}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full scale-[1.02] object-cover opacity-0 transition-opacity duration-700 ease-editorial group-hover:opacity-100"
          />
        )}

        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between p-3">
          <span className="pointer-events-auto">
            <span className="inline-flex h-8 items-center bg-ivory/90 px-2.5 text-[9px] font-medium tracking-[0.16em] uppercase text-charcoal/75 backdrop-blur-sm">
              {product.purity}
            </span>
          </span>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              void toggleWishlist(product.id);
            }}
            aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            aria-pressed={saved}
            className={cx(
              'pointer-events-auto flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-300',
              saved ? 'bg-charcoal text-champagne' : 'bg-ivory/90 text-charcoal/70 hover:bg-charcoal hover:text-ivory'
            )}
          >
            <Heart className={cx('h-3.5 w-3.5')} strokeWidth={1.5} fill={saved ? 'currentColor' : 'none'} />
          </button>
        </div>

        <div className="absolute inset-x-0 bottom-0 z-20 flex translate-y-0 items-stretch lg:translate-y-full lg:opacity-0 lg:transition-all lg:duration-500 lg:ease-editorial lg:group-hover:translate-y-0 lg:group-hover:opacity-100">
          {onQuickView && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onQuickView(product);
              }}
              className="h-11 flex-1 bg-ivory/95 text-[10px] font-medium tracking-[0.18em] uppercase text-charcoal backdrop-blur-sm transition-colors hover:bg-pure"
            >
              Quick view
            </button>
          )}
          <button
            type="button"
            onClick={handleAdd}
            className={cx(
              'flex h-11 items-center justify-center gap-1.5 bg-charcoal text-[10px] font-medium tracking-[0.18em] uppercase text-ivory transition-colors hover:bg-antique',
              onQuickView ? 'flex-1' : 'w-full'
            )}
          >
            {added ? 'Added' : soldOut ? 'Enquire' : 'Add to bag'}
            {!added && !soldOut && <Plus className="h-3 w-3" strokeWidth={2} />}
          </button>
        </div>
      </div>

      <div className="flex flex-1 items-start justify-between gap-3 pt-4">
        <div className="min-w-0">
          <button
            type="button"
            onClick={() => onNavigate(`/product/${product.slug}`)}
            className="block text-left font-serif text-[17px] leading-snug text-charcoal transition-colors hover:text-antique sm:text-lg"
          >
            {product.name}
          </button>
          <p className="mt-1 text-[10.5px] tracking-[0.14em] uppercase text-softgrey">
            {product.weightGrams.toFixed(1)}g · {product.finish}
          </p>
        </div>
        <p className="shrink-0 pt-1 font-mono text-[11.5px] tabular-nums text-charcoal">
          {formatCurrency(price.finalPrice, settings.currency)}
        </p>
      </div>
    </article>
  );
}

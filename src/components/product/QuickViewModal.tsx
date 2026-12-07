import {motion} from 'motion/react';
import {ArrowRight, Heart, X} from 'lucide-react';
import {useEffect} from 'react';
import {useStore} from '../../context/StoreContext';
import {cx} from '../../lib/cx';
import {resolveImage} from '../../lib/images';
import {EASE} from '../../lib/motion';
import {calculateProductPrice, formatCurrency} from '../../lib/pricing';
import type {Product} from '../../types/jewellery';

interface QuickViewModalProps {
  product: Product;
  onClose: () => void;
  onNavigate: (path: string) => void;
}

export function QuickViewModal({product, onClose, onNavigate}: QuickViewModalProps) {
  const {settings, addToCart, wishlistIds, toggleWishlist} = useStore();
  const price = calculateProductPrice(product, settings);
  const saved = wishlistIds.includes(product.id);
  const soldOut = product.availability === 'out_of_stock';

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  return (
    <motion.div
      initial={{opacity: 0}}
      animate={{opacity: 1}}
      exit={{opacity: 0}}
      transition={{duration: 0.3, ease: EASE}}
      className="fixed inset-0 z-[80] flex items-end justify-center bg-charcoal/55 backdrop-blur-[2px] sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view — ${product.name}`}
      onClick={onClose}
    >
      <motion.div
        initial={{opacity: 0, y: 28, scale: 0.99}}
        animate={{opacity: 1, y: 0, scale: 1}}
        exit={{opacity: 0, y: 20}}
        transition={{duration: 0.42, ease: EASE}}
        onClick={(event) => event.stopPropagation()}
        className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-y-auto bg-ivory sm:max-h-[86vh] sm:flex-row"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-ivory/90 text-charcoal transition-colors hover:bg-charcoal hover:text-ivory"
        >
          <X className="h-4 w-4" strokeWidth={1.5} />
        </button>

        <div className="relative bg-[#efece5] sm:w-1/2">
          <img loading="lazy" decoding="async"
            src={resolveImage(product.images[0])}
            alt={product.name}
            className="h-64 w-full object-cover sm:h-full sm:min-h-[480px]"
          />
        </div>

        <div className="flex flex-col justify-between gap-6 p-6 sm:w-1/2 sm:p-9">
          <div>
            <p className="eyebrow text-antique">{product.collectionSlug} collection</p>
            <h2 className="display-md mt-2">{product.name}</h2>
            <p className="mt-2 font-mono text-[10.5px] tracking-[0.1em] uppercase text-softgrey">
              {product.sku}
            </p>
            <p className="mt-4 font-mono text-[15px] tabular-nums text-charcoal">
              {formatCurrency(price.finalPrice, settings.currency)}
            </p>

            <p className="lede mt-4 line-clamp-3 text-[13px]">{product.description}</p>

            <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-hairline pt-4 text-[11px]">
              {[
                {label: 'Gold purity', value: product.purity},
                {label: 'Gold weight', value: `${product.weightGrams.toFixed(2)} g`},
                {label: 'Finish', value: product.finish},
                {label: 'Hallmark', value: product.hallmark},
              ].map((row) => (
                <div key={row.label}>
                  <dt className="text-[9px] tracking-[0.18em] uppercase text-softgrey">{row.label}</dt>
                  <dd className="mt-0.5 text-charcoal">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={soldOut}
              onClick={() => {
                addToCart(product, 1);
                onClose();
              }}
              className="btn btn-primary btn-block"
            >
              {soldOut ? 'Sold out' : 'Add to bag'}
            </button>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate(`/product/${product.slug}`);
                }}
                className="btn btn-outline btn-block btn-sm"
              >
                Full details
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => void toggleWishlist(product.id)}
                aria-pressed={saved}
                aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
                className={cx(
                  'flex h-[42px] w-[42px] shrink-0 items-center justify-center border transition-colors',
                  saved
                    ? 'border-charcoal bg-charcoal text-champagne'
                    : 'border-hairline text-charcoal/70 hover:border-charcoal'
                )}
              >
                <Heart className="h-4 w-4" strokeWidth={1.5} fill={saved ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

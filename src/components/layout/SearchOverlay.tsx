import {motion} from 'motion/react';
import {ArrowUpRight, Search, X} from 'lucide-react';
import {useEffect, useMemo, useRef, useState} from 'react';
import {useStore} from '../../context/StoreContext';
import {cx} from '../../lib/cx';
import {resolveImage} from '../../lib/images';
import {EASE} from '../../lib/motion';
import {calculateProductPrice, formatCurrency} from '../../lib/pricing';

interface SearchOverlayProps {
  onClose: () => void;
  onNavigate: (path: string) => void;
}

const RECENT_KEY = 'ashraf:recentSearches';
const SUGGESTIONS = ['Gold rings', 'Bangles', 'Bridal sets', 'Diamond', '22K'];

export function SearchOverlay({onClose, onNavigate}: SearchOverlayProps) {
  const {products, settings} = useStore();
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    try {
      const stored = window.localStorage.getItem(RECENT_KEY);
      if (stored) setRecent((JSON.parse(stored) as string[]).slice(0, 5));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((product) => {
        return (
          product.name.toLowerCase().includes(q) ||
          product.sku.toLowerCase().includes(q) ||
          product.category.replace(/-/g, ' ').includes(q) ||
          product.purity.toLowerCase().includes(q) ||
          product.collectionSlug.includes(q) ||
          product.description.toLowerCase().includes(q)
        );
      })
      .slice(0, 6);
  }, [products, query]);

  const commit = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    const next = [trimmed, ...recent.filter((item) => item.toLowerCase() !== trimmed.toLowerCase())].slice(0, 5);
    setRecent(next);
    try {
      window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const openProduct = (slug: string, name: string) => {
    commit(name);
    onClose();
    onNavigate(`/product/${slug}`);
  };

  const submitAll = () => {
    const trimmed = query.trim();
    if (!trimmed) return;
    commit(trimmed);
    onClose();
    onNavigate(`/collections?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <motion.div
      initial={{opacity: 0}}
      animate={{opacity: 1}}
      exit={{opacity: 0}}
      transition={{duration: 0.3, ease: EASE}}
      className="fixed inset-0 z-[70] bg-ivory/98 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Search the maison"
    >
      <div className="container-editorial pt-6">
        <div className="flex items-center justify-between">
          <p className="eyebrow text-softgrey">Search the maison</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="icon-btn text-charcoal"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <motion.div
          initial={{opacity: 0, y: 16}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.5, ease: EASE, delay: 0.05}}
          className="mt-8 flex items-center gap-4 border-b border-charcoal/25 pb-4"
        >
          <Search className="h-5 w-5 shrink-0 text-softgrey" strokeWidth={1.4} />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') submitAll();
            }}
            placeholder="Search pieces, SKUs, categories…"
            aria-label="Search pieces"
            className="w-full bg-transparent font-serif text-2xl text-charcoal placeholder:text-charcoal/30 focus:outline-none sm:text-3xl"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="eyebrow shrink-0 text-softgrey hover:text-charcoal"
            >
              Clear
            </button>
          )}
        </motion.div>

        <div className="mt-8 max-h-[calc(100vh-260px)] overflow-y-auto pb-16">
          {query.trim() === '' ? (
            <div className="grid gap-10 sm:grid-cols-2">
              <div>
                <p className="eyebrow text-softgrey">Suggested</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => setQuery(suggestion)}
                      className="chip"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>

              {recent.length > 0 && (
                <div>
                  <p className="eyebrow text-softgrey">Recent</p>
                  <ul className="mt-4 space-y-2">
                    {recent.map((item) => (
                      <li key={item}>
                        <button
                          type="button"
                          onClick={() => setQuery(item)}
                          className="flex items-center gap-2 text-[13px] text-charcoal/75 hover:text-antique"
                        >
                          <Search className="h-3 w-3" strokeWidth={1.5} />
                          {item}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : results.length === 0 ? (
            <div className="py-10 text-center">
              <p className="font-serif text-2xl text-charcoal">Nothing matched “{query}”</p>
              <p className="mt-2 text-[13px] text-softgrey">
                Try a category such as rings, bangles or bridal sets — or speak to the atelier.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('/collections');
                }}
                className="btn btn-outline btn-sm mt-6"
              >
                Browse all collections
              </button>
            </div>
          ) : (
            <>
              <p className="meta">
                {results.length} {results.length === 1 ? 'piece' : 'pieces'}
              </p>
              <ul className="mt-4 divide-y divide-hairline">
                {results.map((product) => {
                  const price = calculateProductPrice(product, settings);
                  return (
                    <li key={product.id}>
                      <button
                        type="button"
                        onClick={() => openProduct(product.slug, product.name)}
                        className="group flex w-full items-center gap-5 py-4 text-left"
                      >
                        <img
                          src={resolveImage(product.images[0])}
                          alt={product.name}
                          loading="lazy"
                          className="h-20 w-16 shrink-0 bg-pure object-cover"
                        />
                        <span className="flex-1">
                          <span className="block font-serif text-lg text-charcoal group-hover:text-antique">
                            {product.name}
                          </span>
                          <span className={cx('mt-1 block text-[11px] tracking-[0.12em] uppercase text-softgrey')}>
                            {product.sku} · {product.purity} · {product.weightGrams.toFixed(1)}g
                          </span>
                        </span>
                        <span className="flex items-center gap-3">
                          <span className="font-mono text-[12px] tabular-nums text-charcoal">
                            {formatCurrency(price.finalPrice, settings.currency)}
                          </span>
                          <ArrowUpRight className="h-4 w-4 text-softgrey transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.5} />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              <button type="button" onClick={submitAll} className="link-line mt-8 text-charcoal">
                View all results for “{query}”
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}

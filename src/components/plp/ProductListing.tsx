import {AnimatePresence, motion} from 'motion/react';
import {ChevronDown, Search, SlidersHorizontal, X} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {useStore} from '../../context/StoreContext';
import {cx} from '../../lib/cx';
import {
  EMPTY_FILTERS,
  PRICE_BANDS,
  SORT_OPTIONS,
  countActiveFilters,
  filterCatalog,
  parseFiltersFromParams,
  type CatalogFilters,
  type SortKey,
} from '../../lib/catalog';
import {CATEGORY_META, type CollectionRule} from '../../lib/collections';
import {EASE} from '../../lib/motion';
import type {Product, ProductCategory} from '../../types/jewellery';
import {FilterPanel} from './FilterPanel';
import {ProductGrid} from './ProductGrid';

const PAGE_SIZE = 12;

interface ProductListingProps {
  products: Product[];
  isLoading?: boolean;
  rule?: CollectionRule;
  category?: ProductCategory | 'all';
  searchParams?: string;
  onNavigate: (path: string) => void;
  collectionLinks?: Array<{slug: string; label: string; active: boolean; href: string}>;
  showCategory?: boolean;
}

export function ProductListing({
  products,
  isLoading = false,
  rule,
  category = 'all',
  searchParams = '',
  onNavigate,
  collectionLinks,
  showCategory = true,
}: ProductListingProps) {
  const {settings} = useStore();
  const [filters, setFilters] = useState<CatalogFilters>(() =>
    parseFiltersFromParams(new URLSearchParams(searchParams))
  );
  const [sort, setSort] = useState<SortKey>('curated');
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [sheetOpen, setSheetOpen] = useState(false);

  // Deep links (?category=rings&purity=22K&q=collar) from navigation and search.
  useEffect(() => {
    setFilters(parseFiltersFromParams(new URLSearchParams(searchParams)));
    setVisible(PAGE_SIZE);
  }, [searchParams]);

  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [filters, sort, rule, category]);

  const results = useMemo(
    () => filterCatalog(products, {rule, category, filters, sort, settings}),
    [products, rule, category, filters, sort, settings]
  );

  const activeCount = countActiveFilters(filters);
  const shown = results.slice(0, visible);
  const remaining = Math.max(0, results.length - shown.length);

  const categoryLabel =
    filters.category === 'all'
      ? null
      : CATEGORY_META.find((item) => item.slug === filters.category)?.label ?? null;
  const priceLabel = PRICE_BANDS.find((band) => band.id === filters.priceBand)?.label ?? null;

  const chips: Array<{key: string; label: string; clear: () => void}> = [];
  if (categoryLabel) {
    chips.push({key: 'category', label: categoryLabel, clear: () => setFilters({...filters, category: 'all'})});
  }
  if (filters.purity !== 'all') {
    chips.push({key: 'purity', label: filters.purity, clear: () => setFilters({...filters, purity: 'all'})});
  }
  if (filters.priceBand !== 'any' && priceLabel) {
    chips.push({key: 'price', label: priceLabel, clear: () => setFilters({...filters, priceBand: 'any'})});
  }
  if (filters.availability !== 'all') {
    chips.push({
      key: 'availability',
      label: filters.availability === 'in_stock' ? 'In stock' : filters.availability === 'made_to_order' ? 'Made to order' : 'Sold out',
      clear: () => setFilters({...filters, availability: 'all'}),
    });
  }
  if (filters.query.trim()) {
    chips.push({key: 'query', label: `“${filters.query.trim()}”`, clear: () => setFilters({...filters, query: ''})});
  }

  return (
    <div>
      <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[232px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-[150px] max-h-[calc(100vh-190px)] overflow-y-auto pr-2 no-scrollbar">
            <FilterPanel
              filters={filters}
              onChange={setFilters}
              onClear={() => {
                setFilters(EMPTY_FILTERS);
                setSort('curated');
              }}
              showCategory={showCategory}
              collectionLinks={collectionLinks}
              onNavigate={onNavigate}
            />
          </div>
        </aside>

        <div className="min-w-0">
          <div className="flex flex-col gap-3 border-b border-hairline pb-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSheetOpen(true)}
                  className="chip lg:hidden"
                  aria-expanded={sheetOpen}
                >
                  <SlidersHorizontal className="h-3 w-3" strokeWidth={1.6} />
                  Filters{activeCount > 0 ? ` (${activeCount})` : ''}
                </button>
                <p className="text-[10.5px] tracking-[0.16em] uppercase text-softgrey">
                  {isLoading ? 'Loading pieces' : `${results.length} ${results.length === 1 ? 'piece' : 'pieces'}`}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative hidden sm:block">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-softgrey" strokeWidth={1.5} />
                  <input
                    type="search"
                    value={filters.query}
                    onChange={(event) => setFilters({...filters, query: event.target.value})}
                    placeholder="Search this edit"
                    aria-label="Search this edit"
                    className="h-9 w-44 border border-hairline bg-pure pl-9 pr-3 text-[12px] text-charcoal placeholder:text-charcoal/35 focus:border-antique focus:outline-none xl:w-56"
                  />
                </div>

                <div className="relative">
                  <select
                    value={sort}
                    onChange={(event) => setSort(event.target.value as SortKey)}
                    aria-label="Sort pieces"
                    className="h-9 appearance-none border border-hairline bg-pure pl-3.5 pr-9 text-[11px] tracking-[0.08em] text-charcoal focus:border-antique focus:outline-none"
                  >
                    {SORT_OPTIONS.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-softgrey" strokeWidth={1.5} />
                </div>
              </div>
            </div>

            {chips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {chips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.clear}
                    className="inline-flex h-7 items-center gap-1.5 border border-hairline bg-ivory px-2.5 text-[10px] tracking-[0.1em] uppercase text-charcoal/75 transition-colors hover:border-charcoal hover:text-charcoal"
                  >
                    {chip.label}
                    <X className="h-2.5 w-2.5" strokeWidth={2} />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setFilters(EMPTY_FILTERS)}
                  className="text-[10px] tracking-[0.12em] uppercase text-antique hover:text-charcoal"
                >
                  Clear all
                </button>
              </div>
            )}
          </div>

          <div className="mt-7">
            <ProductGrid
              products={shown}
              isLoading={isLoading}
              onNavigate={onNavigate}
              onReset={() => {
                setFilters(EMPTY_FILTERS);
                setSort('curated');
              }}
            />
          </div>

          {remaining > 0 && !isLoading && (
            <div className="mt-10 flex flex-col items-center gap-3">
              <p className="font-mono text-[10px] tabular-nums tracking-[0.12em] text-softgrey">
                {shown.length} / {results.length}
              </p>
              <button
                type="button"
                onClick={() => setVisible((prev) => prev + PAGE_SIZE)}
                className="btn btn-outline btn-sm"
              >
                Load more pieces
              </button>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {sheetOpen && (
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.25, ease: EASE}}
            className="fixed inset-0 z-[75] flex items-end bg-charcoal/50 backdrop-blur-[2px] lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Filters"
            onClick={() => setSheetOpen(false)}
          >
            <motion.div
              initial={{y: '100%'}}
              animate={{y: 0}}
              exit={{y: '100%'}}
              transition={{duration: 0.38, ease: EASE}}
              onClick={(event) => event.stopPropagation()}
              className="flex max-h-[86vh] w-full flex-col bg-ivory"
            >
              <div className="flex items-center justify-between border-b border-hairline px-5 py-4">
                <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-charcoal">
                  Filter · {results.length} pieces
                </p>
                <button
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  aria-label="Close filters"
                  className="icon-btn"
                >
                  <X className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-5">
                <FilterPanel
                  filters={filters}
                  onChange={setFilters}
                  onClear={() => setFilters(EMPTY_FILTERS)}
                  showCategory={showCategory}
                  collectionLinks={collectionLinks}
                  onNavigate={(path) => {
                    setSheetOpen(false);
                    onNavigate(path);
                  }}
                />
              </div>

              <div className="flex gap-2 border-t border-hairline px-5 py-4">
                <button
                  type="button"
                  onClick={() => {
                    setFilters(EMPTY_FILTERS);
                  }}
                  className="btn btn-outline btn-sm flex-1"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  className={cx('btn btn-primary btn-sm flex-1')}
                >
                  View {results.length} pieces
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

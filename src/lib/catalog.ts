import type {
  AvailabilityStatus,
  GoldPurity,
  Product,
  ProductCategory,
  StoreSettings,
} from '../types/jewellery';
import {productInCollection, type CollectionRule} from './collections';
import {calculateProductPrice} from './pricing';

export const PURITY_OPTIONS: GoldPurity[] = ['24K', '22K', '21K', '18K', 'Diamond-18K'];

export type PriceBandId = 'any' | 'under-150' | '150-350' | '350-750' | 'above-750';

export interface PriceBand {
  id: PriceBandId;
  label: string;
  min: number;
  max: number;
}

export const PRICE_BANDS: PriceBand[] = [
  {id: 'any', label: 'Any price', min: 0, max: Number.POSITIVE_INFINITY},
  {id: 'under-150', label: 'Under PKR 150,000', min: 0, max: 150_000},
  {id: '150-350', label: 'PKR 150,000 – 350,000', min: 150_000, max: 350_000},
  {id: '350-750', label: 'PKR 350,000 – 750,000', min: 350_000, max: 750_000},
  {id: 'above-750', label: 'Above PKR 750,000', min: 750_000, max: Number.POSITIVE_INFINITY},
];

export type SortKey = 'curated' | 'price-asc' | 'price-desc' | 'weight';

export const SORT_OPTIONS: Array<{id: SortKey; label: string}> = [
  {id: 'curated', label: 'Curated order'},
  {id: 'price-asc', label: 'Price · low to high'},
  {id: 'price-desc', label: 'Price · high to low'},
  {id: 'weight', label: 'Gold weight' },
];

export interface CatalogFilters {
  category: ProductCategory | 'all';
  purity: GoldPurity | 'all';
  priceBand: PriceBandId;
  availability: AvailabilityStatus | 'all';
  query: string;
}

export const EMPTY_FILTERS: CatalogFilters = {
  category: 'all',
  purity: 'all',
  priceBand: 'any',
  availability: 'all',
  query: '',
};

export function priceOf(product: Product, settings: StoreSettings): number | null {
  return calculateProductPrice(product, settings).finalPrice;
}

export function countActiveFilters(filters: CatalogFilters): number {
  let count = 0;
  if (filters.category !== 'all') count += 1;
  if (filters.purity !== 'all') count += 1;
  if (filters.priceBand !== 'any') count += 1;
  if (filters.availability !== 'all') count += 1;
  if (filters.query.trim()) count += 1;
  return count;
}

export function matchesQuery(product: Product, rawQuery: string): boolean {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return true;
  return (
    product.name.toLowerCase().includes(query) ||
    product.sku.toLowerCase().includes(query) ||
    product.description.toLowerCase().includes(query) ||
    product.finish.toLowerCase().includes(query) ||
    product.craftsmanship.toLowerCase().includes(query) ||
    product.purity.toLowerCase().includes(query) ||
    product.category.replace(/-/g, ' ').includes(query) ||
    product.collectionSlug.includes(query)
  );
}

export function filterCatalog(
  products: Product[],
  options: {
    rule?: CollectionRule;
    category?: ProductCategory | 'all';
    filters: CatalogFilters;
    sort: SortKey;
    settings: StoreSettings;
  }
): Product[] {
  const {rule, filters, sort, settings} = options;
  const band = PRICE_BANDS.find((item) => item.id === filters.priceBand) ?? PRICE_BANDS[0];
  const category = options.category && options.category !== 'all' ? options.category : filters.category;

  const list = products.filter((product) => {
    if (rule && !productInCollection(product, rule)) return false;
    if (category !== 'all' && product.category !== category) return false;
    if (filters.purity !== 'all' && product.purity !== filters.purity) return false;
    if (filters.availability !== 'all' && product.availability !== filters.availability) return false;
    if (!matchesQuery(product, filters.query)) return false;

    if (band.id !== 'any') {
      const price = priceOf(product, settings);
      // Price-on-request pieces are quoted individually; they stay visible in
      // every band rather than disappearing from filtered browsing.
      if (price !== null && (price < band.min || price > band.max)) return false;
    }
    return true;
  });

  if (sort === 'curated') return list;

  const sorted = [...list];
  sorted.sort((a, b) => {
    if (sort === 'weight') return b.weightGrams - a.weightGrams;
    const priceA = priceOf(a, settings) ?? Number.MAX_SAFE_INTEGER;
    const priceB = priceOf(b, settings) ?? Number.MAX_SAFE_INTEGER;
    return sort === 'price-asc' ? priceA - priceB : priceB - priceA;
  });
  return sorted;
}

export function parseFiltersFromParams(
  params: URLSearchParams,
  base: CatalogFilters = EMPTY_FILTERS
): CatalogFilters {
  const next: CatalogFilters = {...base};
  const category = params.get('category');
  if (
    category &&
    ['rings', 'necklaces', 'bracelets', 'bangles', 'earrings', 'bridal-sets'].includes(category)
  ) {
    next.category = category as ProductCategory;
  }
  const purity = params.get('purity');
  if (purity && PURITY_OPTIONS.includes(purity as GoldPurity)) {
    next.purity = purity as GoldPurity;
  }
  const band = params.get('price');
  if (band && PRICE_BANDS.some((item) => item.id === band)) {
    next.priceBand = band as PriceBandId;
  }
  const availability = params.get('availability');
  if (availability === 'in_stock' || availability === 'made_to_order' || availability === 'out_of_stock') {
    next.availability = availability;
  }
  const query = params.get('q');
  if (query) next.query = query;
  return next;
}

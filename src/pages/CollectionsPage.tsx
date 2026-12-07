import {Heart, Pencil, Search, ShoppingBag, SlidersHorizontal, Star} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {useStore} from '../context/StoreContext';
import {calculateProductPrice, formatCurrency} from '../lib/pricing';
import type {AvailabilityStatus, CollectionSlug, ProductCategory} from '../types/jewellery';

interface CollectionsPageProps {
  collectionSlug?: string;
  searchParams?: string;
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  onNavigate: (path: string) => void;
  onEditProduct: (productId: string) => void;
  onEditCollection: (collectionId: string) => void;
}

const CATEGORIES: Array<{value: ProductCategory | 'all'; label: string}> = [
  {value: 'all', label: 'All Pieces'},
  {value: 'necklaces', label: 'Necklaces'},
  {value: 'bridal-sets', label: 'Bridal Sets'},
  {value: 'rings', label: 'Rings'},
  {value: 'bangles', label: 'Bangles'},
  {value: 'bracelets', label: 'Bracelets'},
  {value: 'earrings', label: 'Earrings'},
];

export function CollectionsPage({
  collectionSlug,
  searchParams = '',
  searchQuery,
  onSearchQueryChange,
  onNavigate,
  onEditProduct,
  onEditCollection,
}: CollectionsPageProps) {
  const {products, collections, settings, isAdmin, addToCart, wishlistIds, toggleWishlist} =
    useStore();

  const activeCollection: CollectionSlug | 'all' =
    collectionSlug === 'gold' || collectionSlug === 'bridal' || collectionSlug === 'diamond'
      ? collectionSlug
      : 'all';

  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'all'>('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<AvailabilityStatus | 'all'>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc'>('featured');

  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    const query = params.get('q');
    if (query !== null && query !== searchQuery) {
      onSearchQueryChange(query);
    }
    const cat = params.get('category') as ProductCategory | null;
    if (
      cat &&
      ['rings', 'necklaces', 'bracelets', 'bangles', 'earrings', 'bridal-sets'].includes(cat)
    ) {
      setSelectedCategory(cat);
    } else if (!cat) {
      setSelectedCategory('all');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, collectionSlug]);

  const collectionMeta = collections.find((c) => c.slug === activeCollection);

  const filteredProducts = useMemo(() => {
    const list = products.filter((p) => {
      if (activeCollection !== 'all' && p.collectionSlug !== activeCollection) return false;
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (availabilityFilter !== 'all' && p.availability !== availabilityFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hit =
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.purity.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });

    if (sortBy === 'featured') return list;
    return [...list].sort((a, b) => {
      const pa = calculateProductPrice(a, settings).finalPrice ?? Number.MAX_SAFE_INTEGER;
      const pb = calculateProductPrice(b, settings).finalPrice ?? Number.MAX_SAFE_INTEGER;
      return sortBy === 'price_asc' ? pa - pb : pb - pa;
    });
  }, [
    activeCollection,
    availabilityFilter,
    products,
    searchQuery,
    selectedCategory,
    settings,
    sortBy,
  ]);

  return (
    <div className="pt-24 pb-16 px-4 sm:px-8">
      <div className="max-w-[1360px] mx-auto space-y-8">
        {/* Editorial Collection Header */}
        <div className="bg-white rounded-[28px] border border-[#E4E0D8] p-8 sm:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#C6A15B]">
              ASHRAF JEWELLERS · CATALOGUE
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl text-[#25231F] mt-2">
              {collectionMeta ? collectionMeta.name : 'All Fine Collections'}
            </h1>
            <p className="text-sm text-[#25231F]/70 mt-3 leading-relaxed">
              {collectionMeta
                ? collectionMeta.description
                : 'Explore architectural 22K gold jewellery, bespoke bridal heritage sets, and certified 18K natural diamond pieces.'}
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-3">
            <div className="text-xs font-mono tabular-nums text-[#25231F]/65">
              24K: {formatCurrency(settings.rate24k, settings.currency)}/g · 22K:{' '}
              {formatCurrency(settings.rate22k, settings.currency)}/g · 18K:{' '}
              {formatCurrency(settings.rate18k, settings.currency)}/g
            </div>
            {isAdmin && collectionMeta && (
              <button
                type="button"
                onClick={() => onEditCollection(collectionMeta.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#C6A15B]/50 text-[#C6A15B] text-[11px] font-medium tracking-[0.12em] uppercase hover:bg-[#C6A15B] hover:text-white transition-colors cursor-pointer"
              >
                <Pencil className="w-3 h-3" />
                Edit Collection
              </button>
            )}
          </div>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E4E0D8] pb-6">
          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'gold', 'bridal', 'diamond'] as const).map((col) => (
              <button
                key={col}
                type="button"
                onClick={() => onNavigate(col === 'all' ? '/collections' : `/collections/${col}`)}
                className={`px-4 py-2 rounded-full text-[11px] font-medium tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                  activeCollection === col
                    ? 'bg-[#25231F] text-white'
                    : 'bg-white border border-[#E4E0D8] text-[#25231F]/75 hover:border-[#25231F]'
                }`}
              >
                {col === 'all' ? 'All Collections' : col}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#25231F]/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                placeholder="Search piece, SKU, purity..."
                className="h-10 pl-9 pr-4 rounded-full bg-white border border-[#E4E0D8] text-xs text-[#25231F] placeholder:text-[#25231F]/40 focus:outline-none focus:border-[#25231F] w-56"
              />
            </div>

            <div className="flex items-center gap-2 bg-white border border-[#E4E0D8] rounded-full px-3 h-10">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#25231F]/50" />
              <select
                value={availabilityFilter}
                onChange={(e) => setAvailabilityFilter(e.target.value as AvailabilityStatus | 'all')}
                aria-label="Availability filter"
                className="text-xs bg-transparent text-[#25231F] focus:outline-none cursor-pointer"
              >
                <option value="all">All Availability</option>
                <option value="in_stock">In Stock</option>
                <option value="made_to_order">Made to Order</option>
              </select>
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'featured' | 'price_asc' | 'price_desc')}
              aria-label="Sort products"
              className="h-10 px-4 rounded-full bg-white border border-[#E4E0D8] text-xs text-[#25231F] focus:outline-none cursor-pointer"
            >
              <option value="featured">Curated Order</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Strip */}
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => setSelectedCategory(cat.value)}
              className={`px-3.5 py-1.5 rounded-full text-xs transition-colors cursor-pointer ${
                selectedCategory === cat.value
                  ? 'bg-[#C6A15B] text-white'
                  : 'bg-white/70 border border-[#E4E0D8] text-[#25231F]/70 hover:text-[#25231F]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-[24px] border border-[#E4E0D8] p-12 text-center">
            <p className="font-serif text-2xl text-[#25231F]">No pieces match your selection</p>
            <p className="text-xs text-[#25231F]/60 mt-2">
              Reset filters or browse all collections.
            </p>
            <button
              type="button"
              onClick={() => {
                onNavigate('/collections');
                setSelectedCategory('all');
                setAvailabilityFilter('all');
                onSearchQueryChange('');
              }}
              className="mt-5 px-5 py-2.5 rounded-full bg-[#25231F] text-white text-xs uppercase tracking-wider cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => {
              const breakdown = calculateProductPrice(product, settings);
              const saved = wishlistIds.includes(product.id);
              return (
                <div
                  key={product.id}
                  className="group bg-white rounded-[24px] border border-[#E4E0D8] overflow-hidden flex flex-col hover:shadow-[0_12px_32px_rgba(0,0,0,0.05)] transition-shadow"
                >
                  <div
                    onClick={() => onNavigate(`/product/${product.slug}`)}
                    className="relative aspect-[4/3] bg-[#EFECE5] overflow-hidden cursor-pointer"
                  >
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-4 right-4 flex items-center gap-2">
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditProduct(product.id);
                          }}
                          aria-label={`Edit ${product.name}`}
                          className="h-9 px-3 rounded-full bg-white/95 text-[#25231F] text-[11px] font-medium flex items-center gap-1 shadow-sm hover:bg-[#C6A15B] hover:text-white transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          Edit
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void toggleWishlist(product.id);
                        }}
                        aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
                        className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                          saved
                            ? 'bg-[#25231F] text-[#C6A15B]'
                            : 'bg-white/90 text-[#25231F]/75 hover:bg-[#25231F] hover:text-white'
                        }`}
                      >
                        <Heart className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-[11px] text-[#25231F]/55 uppercase tracking-[0.12em]">
                        <span>{product.purity}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {product.weightGrams.toFixed(1)}g
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {product.availability === 'in_stock'
                            ? 'In Stock'
                            : product.availability === 'made_to_order'
                              ? 'Made to Order'
                              : 'Sold Out'}
                        </span>
                      </div>

                      <h2
                        onClick={() => onNavigate(`/product/${product.slug}`)}
                        className="font-serif text-xl text-[#25231F] mt-2 cursor-pointer hover:text-[#C6A15B] transition-colors"
                      >
                        {product.name}
                      </h2>
                      {(product.ratingCount ?? product.reviews?.length ?? 0) > 0 && (
                        <div className="flex items-center gap-1.5 text-[11px] text-[#25231F]/65 mt-1.5">
                          <Star className="w-3 h-3 text-[#C6A15B]" fill="currentColor" />
                          <span className="font-mono tabular-nums font-medium">
                            {(product.ratingAverage ?? 5).toFixed(1)}
                          </span>
                          <span>
                            ({product.ratingCount ?? product.reviews?.length})
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#E4E0D8]">
                      <span className="font-mono tabular-nums text-sm font-medium text-[#25231F]">
                        {formatCurrency(breakdown.finalPrice, settings.currency)}
                      </span>

                      {product.priceOnRequest || product.availability === 'out_of_stock' ? (
                        <button
                          type="button"
                          onClick={() => onNavigate(`/product/${product.slug}`)}
                          className="px-4 py-2 rounded-full border border-[#E4E0D8] text-[10px] font-medium tracking-[0.14em] uppercase hover:border-[#25231F] transition-colors cursor-pointer"
                        >
                          Inquire
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => addToCart(product, 1)}
                          aria-label={`Add ${product.name} to bag`}
                          className="w-9 h-9 rounded-full bg-[#25231F] text-white flex items-center justify-center hover:bg-[#C6A15B] transition-colors cursor-pointer"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

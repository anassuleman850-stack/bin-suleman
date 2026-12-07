import {ArrowUpRight} from 'lucide-react';
import {ProductListing} from '../components/plp/ProductListing';
import {Reveal} from '../components/ui/Reveal';
import {useStore} from '../context/StoreContext';
import {CATEGORY_META, getCategoryMeta} from '../lib/collections';
import {EDITORIAL} from '../lib/images';
import type {ProductCategory} from '../types/jewellery';

interface JewelleryPageProps {
  category?: string;
  searchParams?: string;
  onNavigate: (path: string) => void;
}

const CATEGORY_IMAGES: Record<ProductCategory, string> = {
  rings: EDITORIAL.rings,
  bangles: EDITORIAL.bangles,
  necklaces: EDITORIAL.necklaceBust,
  earrings: EDITORIAL.jhumkas,
  bracelets: EDITORIAL.craft,
  'bridal-sets': EDITORIAL.bridalFlatlay,
};

const PURITY_SHORTCUTS = [
  {label: '22K gold', href: '/jewellery?purity=22K'},
  {label: '21K gold', href: '/jewellery?purity=21K'},
  {label: '18K gold', href: '/jewellery?purity=18K'},
  {label: 'Diamond · 18K', href: '/jewellery?purity=Diamond-18K'},
];

export function JewelleryPage({category, searchParams = '', onNavigate}: JewelleryPageProps) {
  const {products, isLoadingCatalog} = useStore();
  const activeCategory = getCategoryMeta(category);

  if (activeCategory) {
    const count = products.filter((product) => product.category === activeCategory.slug).length;

    return (
      <div className="pb-14">
        <section className="container-editorial pt-28 sm:pt-32">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[9.5px] tracking-[0.18em] uppercase text-softgrey"
          >
            <button type="button" onClick={() => onNavigate('/')} className="hover:text-charcoal">
              Home
            </button>
            <span aria-hidden="true">/</span>
            <button type="button" onClick={() => onNavigate('/jewellery')} className="hover:text-charcoal">
              Jewellery
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-charcoal">{activeCategory.label}</span>
          </nav>

          <div className="mt-6 flex flex-col gap-5 border-b border-hairline pb-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow text-antique">Shop by form</p>
              <h1 className="display-lg mt-2">{activeCategory.label}</h1>
              <p className="mt-3 max-w-[52ch] text-[13.5px] leading-relaxed text-softgrey">
                {activeCategory.blurb}. Each piece is hallmarked, weighed in front of you and priced
                from the day&rsquo;s gold rate.
              </p>
            </div>
            <p className="font-mono text-[10.5px] tabular-nums tracking-[0.12em] uppercase text-softgrey">
              {isLoadingCatalog ? 'Loading' : `${count} ${count === 1 ? 'piece' : 'pieces'}`}
            </p>
          </div>

          <div className="mt-5 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => onNavigate('/jewellery')}
              className="chip shrink-0"
            >
              All forms
            </button>
            {CATEGORY_META.map((item) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => onNavigate(`/jewellery/${item.slug}`)}
                className="chip shrink-0"
                aria-pressed={item.slug === activeCategory.slug}
              >
                {item.label}
              </button>
            ))}
          </div>
        </section>

        <section className="container-editorial mt-8">
          <ProductListing
            products={products}
            isLoading={isLoadingCatalog}
            category={activeCategory.slug}
            searchParams={searchParams}
            onNavigate={onNavigate}
            showCategory={false}
            collectionLinks={[
              {slug: 'signature', label: 'Signature', active: false, href: '/collections/signature'},
              {slug: 'bridal', label: 'Bridal', active: false, href: '/collections/bridal'},
              {slug: 'diamond', label: 'Diamond', active: false, href: '/collections/diamond'},
              {slug: 'gold', label: 'Gold', active: false, href: '/collections/gold'},
            ]}
          />
        </section>
      </div>
    );
  }

  return (
    <div className="pb-14">
      <section className="container-editorial pt-28 sm:pt-32">
        <Reveal>
          <p className="eyebrow text-antique">Jewellery</p>
          <h1 className="display-lg mt-3 max-w-[22ch]">Shop by form, not by season.</h1>
          <p className="lede mt-5 max-w-[60ch]">
            Rings, bangles, necklaces, earrings, bracelets and bridal sets — every piece 916
            hallmarked, weighed in front of you and priced from the day&rsquo;s rate.
          </p>
        </Reveal>

        <div className="mt-8 flex flex-wrap items-center gap-2">
          {PURITY_SHORTCUTS.map((shortcut) => (
            <button
              key={shortcut.href}
              type="button"
              onClick={() => onNavigate(shortcut.href)}
              className="chip"
            >
              {shortcut.label}
              <ArrowUpRight className="h-3 w-3" strokeWidth={1.6} />
            </button>
          ))}
        </div>
      </section>

      <section className="container-editorial mt-10">
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {CATEGORY_META.map((item, index) => {
            const count = products.filter((product) => product.category === item.slug).length;
            return (
              <Reveal key={item.slug} delay={Math.min(index, 4) * 0.05}>
                <button
                  type="button"
                  onClick={() => onNavigate(`/jewellery/${item.slug}`)}
                  className="group relative block w-full overflow-hidden text-left"
                >
                  <span className="zoom-mask relative block aspect-[4/5] w-full overflow-hidden bg-[#efece5]">
                    <img
                      src={CATEGORY_IMAGES[item.slug]}
                      alt={item.label}
                      loading={index < 2 ? 'eager' : 'lazy'}
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-charcoal/5 to-transparent" />
                  </span>
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
                    <span>
                      <span className="block text-[9px] tracking-[0.2em] uppercase text-ivory/65">
                        {count > 0 ? `${count} pieces` : 'By commission'}
                      </span>
                      <span className="mt-1 block font-serif text-xl text-ivory sm:text-2xl">
                        {item.label}
                      </span>
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full border border-ivory/50 text-ivory transition-colors group-hover:border-ivory group-hover:bg-ivory group-hover:text-charcoal">
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </span>
                  </span>
                </button>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="container-editorial mt-14">
        <div className="flex flex-col gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-antique">The full catalogue</p>
            <h2 className="display-md mt-2">Every piece in the atelier</h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/collections')}
            className="link-line self-start text-charcoal sm:self-auto"
          >
            Browse by chapter
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>

        <div className="mt-8">
          <ProductListing
            products={products}
            isLoading={isLoadingCatalog}
            searchParams={searchParams}
            onNavigate={onNavigate}
            collectionLinks={[
              {slug: 'signature', label: 'Signature', active: false, href: '/collections/signature'},
              {slug: 'bridal', label: 'Bridal', active: false, href: '/collections/bridal'},
              {slug: 'diamond', label: 'Diamond', active: false, href: '/collections/diamond'},
              {slug: 'gold', label: 'Gold', active: false, href: '/collections/gold'},
            ]}
          />
        </div>
      </section>
    </div>
  );
}

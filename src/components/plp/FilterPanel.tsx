import {cx} from '../../lib/cx';
import {CATEGORY_META} from '../../lib/collections';
import {PURITY_OPTIONS, PRICE_BANDS, countActiveFilters, type CatalogFilters} from '../../lib/catalog';
import type {AvailabilityStatus, ProductCategory} from '../../types/jewellery';

interface FilterPanelProps {
  filters: CatalogFilters;
  onChange: (next: CatalogFilters) => void;
  onClear: () => void;
  showCategory?: boolean;
  collectionLinks?: Array<{slug: string; label: string; active: boolean; href: string}>;
  onNavigate?: (path: string) => void;
}

const AVAILABILITY: Array<{value: AvailabilityStatus | 'all'; label: string}> = [
  {value: 'all', label: 'All pieces'},
  {value: 'in_stock', label: 'In stock'},
  {value: 'made_to_order', label: 'Made to order'},
  {value: 'out_of_stock', label: 'Sold out'},
];

function Group({title, children}: {title: string; children: React.ReactNode}) {
  return (
    <div className="border-t border-hairline py-5 first:border-t-0 first:pt-0">
      <p className="eyebrow text-softgrey">{title}</p>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function Option({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cx(
        'flex w-full items-baseline justify-between py-1.5 text-left text-[12.5px] transition-colors',
        active ? 'text-antique' : 'text-charcoal/75 hover:text-charcoal'
      )}
    >
      <span className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className={cx(
            'h-2.5 w-2.5 shrink-0 rounded-full border transition-colors',
            active ? 'border-antique bg-antique' : 'border-charcoal/25'
          )}
        />
        {children}
      </span>
    </button>
  );
}

export function FilterPanel({
  filters,
  onChange,
  onClear,
  showCategory = true,
  collectionLinks,
  onNavigate,
}: FilterPanelProps) {
  const activeCount = countActiveFilters(filters);
  const set = (patch: Partial<CatalogFilters>) => onChange({...filters, ...patch});

  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-medium tracking-[0.22em] uppercase text-charcoal">Filter</p>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="text-[10px] tracking-[0.14em] uppercase text-antique hover:text-charcoal"
          >
            Clear ({activeCount})
          </button>
        )}
      </div>

      <div className="mt-5">
        {collectionLinks && collectionLinks.length > 0 && (
          <Group title="Chapter">
            <div className="space-y-0.5">
              {collectionLinks.map((link) => (
                <button
                  key={link.slug}
                  type="button"
                  onClick={() => onNavigate?.(link.href)}
                  aria-current={link.active ? 'page' : undefined}
                  className={cx(
                    'flex w-full items-baseline justify-between py-1.5 text-left text-[12.5px] transition-colors',
                    link.active ? 'text-antique' : 'text-charcoal/75 hover:text-charcoal'
                  )}
                >
                  {link.label}
                  {link.active && (
                    <span className="text-[9px] tracking-[0.16em] uppercase text-softgrey">Viewing</span>
                  )}
                </button>
              ))}
            </div>
          </Group>
        )}

        {showCategory && (
          <Group title="Category">
            <Option active={filters.category === 'all'} onClick={() => set({category: 'all'})}>
              All categories
            </Option>
            {CATEGORY_META.map((category) => (
              <Option
                key={category.slug}
                active={filters.category === category.slug}
                onClick={() =>
                  set({category: filters.category === category.slug ? 'all' : (category.slug as ProductCategory)})
                }
              >
                {category.label}
              </Option>
            ))}
          </Group>
        )}

        <Group title="Gold purity">
          <Option active={filters.purity === 'all'} onClick={() => set({purity: 'all'})}>
            Any purity
          </Option>
          {PURITY_OPTIONS.map((purity) => (
            <Option
              key={purity}
              active={filters.purity === purity}
              onClick={() => set({purity: filters.purity === purity ? 'all' : purity})}
            >
              {purity === 'Diamond-18K' ? '18K · diamond' : purity}
            </Option>
          ))}
        </Group>

        <Group title="Price">
          {PRICE_BANDS.map((band) => (
            <Option
              key={band.id}
              active={filters.priceBand === band.id}
              onClick={() => set({priceBand: band.id})}
            >
              {band.label}
            </Option>
          ))}
        </Group>

        <Group title="Availability">
          {AVAILABILITY.map((option) => (
            <Option
              key={option.value}
              active={filters.availability === option.value}
              onClick={() =>
                set({
                  availability:
                    filters.availability === option.value ? 'all' : option.value,
                })
              }
            >
              {option.label}
            </Option>
          ))}
        </Group>
      </div>
    </div>
  );
}

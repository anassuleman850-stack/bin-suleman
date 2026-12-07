import {formatCurrency, type PriceBreakdown as Breakdown} from '../../lib/pricing';
import type {Product, StoreSettings} from '../../types/jewellery';

interface PriceBreakdownProps {
  product: Product;
  breakdown: Breakdown;
  settings: StoreSettings;
}

/**
 * The maison publishes rate, weight and making charges on every piece, so the
 * breakdown is shown as a ledger rather than hidden inside a tooltip.
 */
export function PriceBreakdown({product, breakdown, settings}: PriceBreakdownProps) {
  const currency = settings.currency;
  const isFixed = product.fixedPriceOverride > 0;

  return (
    <div>
      <dl className="divide-y divide-hairline/70">
        <Row label="Net weight" value={`${product.weightGrams.toFixed(2)} g`} />
        <Row
          label={`Atelier rate · ${product.purity}`}
          value={`${formatCurrency(breakdown.ratePerGram, currency)}/g`}
          mono
        />
        {!breakdown.isPriceOnRequest && !isFixed && (
          <>
            <Row label="Gold value" value={formatCurrency(breakdown.goldValue, currency)} />
            <Row
              label={
                product.makingChargeType === 'per_gram'
                  ? 'Making charges'
                  : 'Making charges · fixed'
              }
              value={formatCurrency(breakdown.makingCharges, currency)}
            />
            {breakdown.stoneCharges > 0 && (
              <Row
                label="Diamond & stone setting"
                value={formatCurrency(breakdown.stoneCharges, currency)}
              />
            )}
          </>
        )}
        {!breakdown.isPriceOnRequest && isFixed && (
          <Row label="Atelier price" value={formatCurrency(product.fixedPriceOverride, currency)} />
        )}
        <div className="flex items-baseline justify-between gap-4 pt-3">
          <dt className="text-[10.5px] font-medium tracking-[0.16em] uppercase text-charcoal">
            {breakdown.isPriceOnRequest ? 'Quotation' : 'Total'}
          </dt>
          <dd className="font-mono text-[13px] tabular-nums text-charcoal">
            {breakdown.isPriceOnRequest
              ? 'On request'
              : formatCurrency(breakdown.finalPrice, currency)}
          </dd>
        </div>
      </dl>
      <p className="mt-3 border-t border-hairline pt-3 text-[10px] leading-relaxed text-softgrey">
        {settings.rateSourceNote}. Gold prices move daily — the price is confirmed on the invoice at
        the rate of the day.
      </p>
    </div>
  );
}

function Row({label, value, mono = true}: {label: string; value: string; mono?: boolean}) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2">
      <dt className="text-[11.5px] text-softgrey">{label}</dt>
      <dd
        className={
          mono
            ? 'font-mono text-[11.5px] tabular-nums text-charcoal'
            : 'text-[11.5px] text-charcoal'
        }
      >
        {value}
      </dd>
    </div>
  );
}

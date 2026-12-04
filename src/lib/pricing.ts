import type {GoldPurity, Product, StoreSettings} from '../types/jewellery';

export interface PriceBreakdown {
  ratePerGram: number;
  goldValue: number;
  makingCharges: number;
  stoneCharges: number;
  finalPrice: number | null;
  isPriceOnRequest: boolean;
}

export function getRateForPurity(purity: GoldPurity, settings: StoreSettings): number {
  switch (purity) {
    case '24K':
      return settings.rate24k;
    case '22K':
      return settings.rate22k;
    case '21K':
      return settings.rate21k;
    case '18K':
    case 'Diamond-18K':
    default:
      return settings.rate18k;
  }
}

export function calculateProductPrice(product: Product, settings: StoreSettings): PriceBreakdown {
  const ratePerGram = getRateForPurity(product.purity, settings);
  const goldValue = Math.round(ratePerGram * product.weightGrams);
  const makingCharges =
    product.makingChargeType === 'per_gram'
      ? Math.round(product.makingChargeValue * product.weightGrams)
      : Math.round(product.makingChargeValue);
  const stoneCharges = Math.round(product.stoneCharge);

  if (product.priceOnRequest) {
    return {
      ratePerGram,
      goldValue,
      makingCharges,
      stoneCharges,
      finalPrice: null,
      isPriceOnRequest: true,
    };
  }

  const finalPrice =
    product.fixedPriceOverride > 0
      ? Math.round(product.fixedPriceOverride)
      : goldValue + makingCharges + stoneCharges;

  return {
    ratePerGram,
    goldValue,
    makingCharges,
    stoneCharges,
    finalPrice,
    isPriceOnRequest: false,
  };
}

export function formatCurrency(amount: number | null, currency = 'PKR'): string {
  if (amount === null) return 'Price on Request';
  return `${currency} ${Math.round(amount).toLocaleString('en-PK')}`;
}

import {RefreshCw} from 'lucide-react';
import {useCallback, useEffect, useState} from 'react';
import {useStore} from '../context/StoreContext';
import {cx} from '../lib/cx';
import {formatCurrency} from '../lib/pricing';

interface MarketGoldResponse {
  available: boolean;
  fetchedAt: string;
  spotUsdPerOz?: number;
  usdToPkr?: number;
  rates?: {
    rate24k: number;
    rate22k: number;
    rate21k: number;
    rate18k: number;
  };
  source?: string;
}

const GRAMS_PER_TOLA = 11.664;

export function GoldPriceTicker() {
  const {settings} = useStore();
  const [unit, setUnit] = useState<'gram' | 'tola'>('gram');
  const [rateFeed, setRateFeed] = useState<'atelier' | 'spot'>('atelier');
  const [marketData, setMarketData] = useState<MarketGoldResponse | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchMarketRates = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch('/api/gold-rates', {cache: 'no-store'});
      if (!res.ok) return;
      const data = (await res.json()) as MarketGoldResponse;
      setMarketData(data);
    } catch {
      // Network unreachable — the atelier's published Firestore rates remain displayed.
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchMarketRates();
    const timer = window.setInterval(() => {
      void fetchMarketRates();
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [fetchMarketRates]);

  const spotAvailable = Boolean(marketData?.available && marketData.rates);
  const usingSpot = rateFeed === 'spot' && spotAvailable && marketData?.rates;

  const baseRates = usingSpot
    ? marketData!.rates!
    : {
        rate24k: settings.rate24k,
        rate22k: settings.rate22k,
        rate21k: settings.rate21k,
        rate18k: settings.rate18k,
      };

  const multiplier = unit === 'tola' ? GRAMS_PER_TOLA : 1;
  const currency = usingSpot ? 'PKR' : settings.currency;
  const unitSuffix = unit === 'tola' ? '/tola' : '/g';

  const karats = [
    {label: '24K', value: Math.round(baseRates.rate24k * multiplier)},
    {label: '22K', value: Math.round(baseRates.rate22k * multiplier)},
    {label: '21K', value: Math.round(baseRates.rate21k * multiplier)},
    {label: '18K', value: Math.round(baseRates.rate18k * multiplier)},
  ];

  const updatedLabel = marketData?.fetchedAt
    ? new Date(marketData.fetchedAt).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})
    : null;

  return (
    <section aria-label="Live gold rates" className="border-b border-hairline bg-ivory">
      <div className="container-editorial flex flex-col gap-3 py-3.5 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-champagne opacity-70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-champagne" />
          </span>
          <span className="text-[9.5px] font-medium tracking-[0.22em] uppercase text-charcoal">
            Live gold rate
          </span>
          <span className="hidden text-[10px] text-softgrey sm:inline">
            {usingSpot && marketData?.spotUsdPerOz
              ? `Spot $${marketData.spotUsdPerOz.toLocaleString('en-US')}/oz`
              : settings.rateSourceNote}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-y-1 sm:flex sm:items-center sm:divide-x sm:divide-hairline">
          {karats.map((item) => (
            <div key={item.label} className="flex items-baseline gap-2 px-0 sm:px-4">
              <span className="text-[9.5px] font-medium tracking-[0.16em] uppercase text-antique">
                {item.label}
              </span>
              <span className="font-mono text-[11.5px] tabular-nums text-charcoal">
                {formatCurrency(item.value, currency)}
                <span className="ml-0.5 text-[9px] text-softgrey">{unitSuffix}</span>
              </span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between gap-3 lg:justify-end">
          {spotAvailable && (
            <div className="flex items-center border border-hairline">
              {(['atelier', 'spot'] as const).map((feed) => (
                <button
                  key={feed}
                  type="button"
                  onClick={() => setRateFeed(feed)}
                  aria-pressed={rateFeed === feed}
                  className={cx(
                    'px-2.5 py-1 text-[9px] font-medium tracking-[0.14em] uppercase transition-colors',
                    rateFeed === feed ? 'bg-charcoal text-ivory' : 'text-softgrey hover:text-charcoal'
                  )}
                >
                  {feed}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center border border-hairline">
            {(['tola', 'gram'] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setUnit(option)}
                aria-pressed={unit === option}
                className={cx(
                  'px-2.5 py-1 text-[9px] font-medium tracking-[0.14em] uppercase transition-colors',
                  unit === option ? 'bg-charcoal text-ivory' : 'text-softgrey hover:text-charcoal'
                )}
              >
                {option}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {updatedLabel && (
              <span className="hidden font-mono text-[9.5px] tabular-nums text-softgrey xl:inline">
                {updatedLabel}
              </span>
            )}
            <button
              type="button"
              onClick={() => void fetchMarketRates()}
              disabled={isRefreshing}
              aria-label="Refresh live gold rates"
              className="flex h-6 w-6 items-center justify-center text-softgrey transition-colors hover:text-charcoal disabled:opacity-50"
            >
              <RefreshCw className={cx('h-3 w-3', isRefreshing && 'animate-spin')} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

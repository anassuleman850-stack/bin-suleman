import {RefreshCw} from 'lucide-react';
import {useCallback, useEffect, useState} from 'react';
import {useStore} from '../context/StoreContext';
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
  const [unit, setUnit] = useState<'gram' | 'tola'>('tola');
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
      // Network unreachable; Atelier Firestore live rates remain displayed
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
    ? marketData.rates!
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
    ? new Date(marketData.fetchedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  return (
    <section aria-label="Real-time gold rates" className="pt-20 pb-3 px-4 sm:px-8">
      <div className="max-w-[1360px] mx-auto bg-white rounded-[24px] lg:rounded-full border border-[#E8E8E5] shadow-[0_6px_24px_rgba(0,0,0,0.03)] px-4 sm:px-6 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        {/* Left: Live indicator + feed label */}
        <div className="flex flex-wrap items-center justify-between lg:justify-start gap-2.5">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C5A15A] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#C5A15A]" />
            </span>
            <span className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#171717]">
              LIVE GOLD RATES
            </span>
          </div>

          <span className="text-[10px] text-[#171717]/55 font-mono">
            {usingSpot && marketData?.spotUsdPerOz
              ? `Spot $${marketData.spotUsdPerOz.toLocaleString('en-US')}/oz`
              : settings.rateSourceNote}
          </span>
        </div>

        {/* Center: 24K / 22K / 21K / 18K rate grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-0 sm:flex sm:items-center sm:divide-x sm:divide-[#E8E8E5]">
          {karats.map((item) => (
            <div
              key={item.label}
              className="flex items-baseline justify-between sm:justify-start gap-2 px-3 py-1.5 sm:py-0 rounded-xl sm:rounded-none bg-[#F5F5F3]/70 sm:bg-transparent"
            >
              <span className="text-[10px] font-medium tracking-[0.14em] uppercase text-[#C5A15A]">
                {item.label}
              </span>
              <span className="font-mono tabular-nums text-xs font-medium text-[#171717]">
                {formatCurrency(item.value, currency)}
                <span className="text-[10px] font-normal text-[#171717]/50 ml-0.5">
                  {unitSuffix}
                </span>
              </span>
            </div>
          ))}
        </div>

        {/* Right: Unit toggle, Feed toggle (when live market available), Refresh */}
        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2">
          {spotAvailable && (
            <div className="inline-flex items-center rounded-full bg-[#F5F5F3] p-0.5 border border-[#E8E8E5]">
              <button
                type="button"
                onClick={() => setRateFeed('atelier')}
                className={`px-2.5 py-1 rounded-full text-[10px] font-medium tracking-[0.1em] uppercase transition-colors cursor-pointer ${
                  !usingSpot ? 'bg-[#171717] text-white' : 'text-[#171717]/65 hover:text-[#171717]'
                }`}
              >
                Atelier
              </button>
              <button
                type="button"
                onClick={() => setRateFeed('spot')}
                className={`px-2.5 py-1 rounded-full text-[10px] font-medium tracking-[0.1em] uppercase transition-colors cursor-pointer ${
                  usingSpot ? 'bg-[#171717] text-white' : 'text-[#171717]/65 hover:text-[#171717]'
                }`}
              >
                Spot
              </button>
            </div>
          )}

          <div className="inline-flex items-center rounded-full bg-[#F5F5F3] p-0.5 border border-[#E8E8E5]">
            <button
              type="button"
              onClick={() => setUnit('tola')}
              className={`px-2.5 py-1 rounded-full text-[10px] font-medium tracking-[0.1em] uppercase transition-colors cursor-pointer ${
                unit === 'tola'
                  ? 'bg-[#171717] text-white'
                  : 'text-[#171717]/65 hover:text-[#171717]'
              }`}
            >
              Tola
            </button>
            <button
              type="button"
              onClick={() => setUnit('gram')}
              className={`px-2.5 py-1 rounded-full text-[10px] font-medium tracking-[0.1em] uppercase transition-colors cursor-pointer ${
                unit === 'gram'
                  ? 'bg-[#171717] text-white'
                  : 'text-[#171717]/65 hover:text-[#171717]'
              }`}
            >
              Gram
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {updatedLabel && (
              <span className="text-[10px] font-mono tabular-nums text-[#171717]/45 hidden xl:inline">
                {updatedLabel}
              </span>
            )}
            <button
              type="button"
              onClick={() => void fetchMarketRates()}
              disabled={isRefreshing}
              aria-label="Refresh live gold rates"
              title="Refresh live gold rates"
              className="w-7 h-7 rounded-full border border-[#E8E8E5] bg-white flex items-center justify-center text-[#171717]/70 hover:border-[#171717] hover:text-[#171717] transition-colors disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

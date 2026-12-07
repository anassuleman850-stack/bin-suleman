import {MessageCircle, Pencil} from 'lucide-react';
import {useState} from 'react';
import {FeaturesSection} from '../components/FeaturesSection';
import {useStore} from '../context/StoreContext';
import {BUSINESS_PROFILE} from '../lib/businessProfile';
import {formatCurrency, getRateForPurity} from '../lib/pricing';
import type {GoldPurity} from '../types/jewellery';

interface FeaturesPageProps {
  onNavigate: (path: string) => void;
  onEditSection: (tab: 'rates' | 'editorial') => void;
}

export function FeaturesPage({onNavigate, onEditSection}: FeaturesPageProps) {
  const {settings, isAdmin} = useStore();
  const [calcPurity, setCalcPurity] = useState<GoldPurity>('22K');
  const [calcGrams, setCalcGrams] = useState(15);

  const rate = getRateForPurity(calcPurity, settings);
  const goldVal = Math.round(rate * calcGrams);
  const estMaking = Math.round(settings.defaultMakingPerGram * calcGrams);

  return (
    <div className="pt-24 pb-16">
      {/* Official Services Section */}
      <section className="py-8 px-4 sm:px-8">
        <div className="max-w-[1360px] mx-auto space-y-8">
          <div className="bg-white rounded-[28px] border border-[#E4E0D8] p-8 sm:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#C6A15B]">
                ASHRAF JEWELLERS · SERVICES
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl text-[#25231F] mt-2">
                Our Services
              </h1>
              <p className="text-sm text-[#25231F]/70 mt-3 leading-relaxed">
                Beyond fine gold, bridal, and diamond jewellery, Ashraf Jewellers provides a
                complete jewellery experience at 55 Main Shadman Market, Lahore.
              </p>
            </div>

            <a
              href={BUSINESS_PROFILE.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-full bg-[#25231F] text-white text-[11px] font-medium tracking-[0.16em] uppercase hover:bg-[#C6A15B] transition-colors inline-flex items-center gap-2 shrink-0"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#C6A15B]" />
              Consult on WhatsApp · {BUSINESS_PROFILE.phoneDisplay}
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {BUSINESS_PROFILE.services.map((service) => (
              <div
                key={service.id}
                className="bg-white rounded-[24px] border border-[#E4E0D8] overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch"
              >
                <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto bg-[#EFECE5] overflow-hidden">
                  <img
                    src={service.imageUrl}
                    alt={service.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="sm:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-4">
                  <div>
                    <h2 className="font-serif text-2xl text-[#25231F]">{service.title}</h2>
                    <p className="text-xs text-[#25231F]/70 mt-2 leading-relaxed">
                      {service.description}
                    </p>
                  </div>
                  <div className="pt-2">
                    <a
                      href={`${BUSINESS_PROFILE.whatsappUrl}?text=${encodeURIComponent(
                        `Assalam-o-Alaikum Ashraf Jewellers, I would like to inquire about ${service.title}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#25231F] underline underline-offset-4 hover:text-[#C6A15B]"
                    >
                      Inquire About This Service
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FeaturesSection
        onShopNow={() => onNavigate('/collections/gold')}
        onViewMore={() => onNavigate('/collections')}
      />

      {/* Interactive Atelier Gold Rate & Bespoke Valuation Breakdown */}
      <section className="py-10 px-4 sm:px-8">
        <div className="max-w-[1360px] mx-auto bg-white rounded-[28px] border border-[#E4E0D8] p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#C6A15B]">
                TRANSPARENT VALUATION
              </p>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => onEditSection('rates')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#C6A15B]/50 text-[#C6A15B] text-[11px] font-medium uppercase tracking-wider hover:bg-[#C6A15B] hover:text-white transition-colors cursor-pointer"
                >
                  <Pencil className="w-3 h-3" />
                  Edit Gold Rates
                </button>
              )}
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#25231F]">
              Atelier Gold Rate &amp; Custom Weight Estimator
            </h2>
            <p className="text-sm text-[#25231F]/70 leading-relaxed">
              Every Ashraf Jewellers piece is priced transparently from our atelier purity rate, net
              gold weight, and artisanal making charge. {settings.rateSourceNote}.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {(
                [
                  {label: '24K Rate', val: settings.rate24k},
                  {label: '22K Rate', val: settings.rate22k},
                  {label: '21K Rate', val: settings.rate21k},
                  {label: '18K Rate', val: settings.rate18k},
                ] as const
              ).map((r) => (
                <div key={r.label} className="bg-[#F8F6F1] rounded-2xl p-3.5">
                  <span className="text-[10px] uppercase tracking-[0.14em] text-[#25231F]/55 block">
                    {r.label}
                  </span>
                  <span className="font-mono tabular-nums text-xs font-medium mt-1 block">
                    {formatCurrency(r.val, settings.currency)}/g
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 bg-[#F8F6F1] rounded-[24px] p-6 sm:p-8 space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[#25231F]/60 block mb-1.5">
                  Select Purity
                </label>
                <select
                  value={calcPurity}
                  onChange={(e) => setCalcPurity(e.target.value as GoldPurity)}
                  className="w-full h-10 px-3 rounded-xl bg-white border border-[#E4E0D8] text-xs"
                >
                  <option value="24K">24K Pure Gold</option>
                  <option value="22K">22K Signature Gold</option>
                  <option value="21K">21K Heritage Gold</option>
                  <option value="18K">18K Fine Gold</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[#25231F]/60 block mb-1.5">
                  Weight (grams)
                </label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  step={0.5}
                  value={calcGrams}
                  onChange={(e) => setCalcGrams(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full h-10 px-3 rounded-xl bg-white border border-[#E4E0D8] font-mono text-xs"
                />
              </div>
            </div>

            <dl className="space-y-2 text-xs pt-2 border-t border-[#E4E0D8]">
              <div className="flex justify-between">
                <dt className="text-[#25231F]/60">Gold Value ({calcGrams}g)</dt>
                <dd className="font-mono tabular-nums">{formatCurrency(goldVal, settings.currency)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#25231F]/60">Standard Making Charges</dt>
                <dd className="font-mono tabular-nums">{formatCurrency(estMaking, settings.currency)}</dd>
              </div>
              <div className="flex justify-between text-sm font-medium pt-2 border-t border-[#E4E0D8]">
                <dt>Estimated Piece Value</dt>
                <dd className="font-mono tabular-nums text-[#C6A15B]">
                  {formatCurrency(goldVal + estMaking, settings.currency)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </div>
  );
}

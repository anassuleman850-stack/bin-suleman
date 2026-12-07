import {ArrowUpRight, MessageCircle, Pencil} from 'lucide-react';
import {useState} from 'react';
import {Reveal} from '../components/ui/Reveal';
import {useStore} from '../context/StoreContext';
import {BRAND} from '../lib/brand';
import {BUSINESS_PROFILE} from '../lib/businessProfile';
import {EDITORIAL, resolveImage} from '../lib/images';
import {formatCurrency, getRateForPurity} from '../lib/pricing';
import type {GoldPurity} from '../types/jewellery';

interface FeaturesPageProps {
  onNavigate: (path: string) => void;
  onEditSection: (tab: 'rates' | 'editorial') => void;
}

const PURITIES: GoldPurity[] = ['24K', '22K', '21K', '18K'];

export function FeaturesPage({onNavigate, onEditSection}: FeaturesPageProps) {
  const {settings, isAdmin} = useStore();
  const [calcPurity, setCalcPurity] = useState<GoldPurity>('22K');
  const [calcGrams, setCalcGrams] = useState(15);

  const rate = getRateForPurity(calcPurity, settings);
  const goldVal = Math.round(rate * calcGrams);
  const estMaking = Math.round(settings.defaultMakingPerGram * calcGrams);
  const estimate = goldVal + estMaking;

  const estimateWhatsApp = `https://wa.me/${BUSINESS_PROFILE.whatsappDigits}?text=${encodeURIComponent(
    `Assalam-o-Alaikum Ashraf Jewellers, I used your valuation tool: ${calcGrams}g of ${calcPurity} gold, estimated at ${formatCurrency(
      estimate,
      settings.currency
    )}. Could you advise on a commission?`
  )}`;

  return (
    <div className="pb-16">
      {/* Intro ---------------------------------------------------------- */}
      <section className="container-editorial pt-28 sm:pt-32">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <p className="eyebrow text-antique">Our services</p>
            <h1 className="display-lg mt-3 max-w-[18ch]">Four generations of craft, kept in-house.</h1>
            <p className="lede mt-5 max-w-[56ch]">
              We sell, commission, buy and repair gold from the same bench at 55 Main Shadman
              Market. Nothing is outsourced, and every piece leaves with its weight and rate on the
              invoice.
            </p>

            <div className="mt-7 flex flex-wrap gap-2.5">
              <a
                href={BUSINESS_PROFILE.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-sm"
              >
                <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
                Talk to the atelier
              </a>
              <a href="#valuation" className="btn btn-outline btn-sm">
                Estimate a piece
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </a>
            </div>

            <dl className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-hairline pt-5">
              {[
                {label: 'Atelier', value: 'Since 1962'},
                {label: 'Bench', value: 'In-house'},
                {label: 'Repairs', value: 'Lifetime care'},
              ].map((item) => (
                <div key={item.label}>
                  <dt className="text-[9px] tracking-[0.2em] uppercase text-softgrey">{item.label}</dt>
                  <dd className="mt-1 font-serif text-lg text-charcoal">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="zoom-mask aspect-[3/4] overflow-hidden bg-[#efece5]">
                <img
                  src={EDITORIAL.craft}
                  alt="Hand-piercing gold filigree at the bench"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="zoom-mask mt-6 aspect-[3/4] overflow-hidden bg-[#efece5]">
                <img
                  src={EDITORIAL.storeInterior}
                  alt="The Shadman atelier, lit in daylight"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services ------------------------------------------------------- */}
      <section className="container-editorial mt-16">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-5">
          <div>
            <p className="eyebrow text-antique">What we do</p>
            <h2 className="display-md mt-2">Sales, commissions, gold and repair.</h2>
          </div>
          <p className="font-mono text-[10px] tabular-nums tracking-[0.12em] uppercase text-softgrey">
            {BUSINESS_PROFILE.services.length} services
          </p>
        </div>

        <ul className="divide-y divide-hairline">
          {BUSINESS_PROFILE.services.map((service, index) => (
            <li key={service.id}>
              <Reveal>
                <div className="grid gap-6 py-8 sm:grid-cols-12 sm:gap-8">
                  <div className="sm:col-span-4">
                    <div className="zoom-mask aspect-[4/3] overflow-hidden bg-[#efece5]">
                      <img
                        src={resolveImage(service.imageUrl, EDITORIAL.craft)}
                        alt={service.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col justify-between sm:col-span-8">
                    <div>
                      <p className="font-mono text-[10px] tabular-nums text-antique">
                        {String(index + 1).padStart(2, '0')}
                      </p>
                      <h3 className="mt-1.5 font-serif text-2xl leading-snug text-charcoal">
                        {service.title}
                      </h3>
                      <p className="mt-2.5 max-w-[62ch] text-[12.5px] leading-[1.85] text-charcoal/75">
                        {service.description}
                      </p>
                    </div>

                    <a
                      href={`${BUSINESS_PROFILE.whatsappUrl}?text=${encodeURIComponent(
                        `Assalam-o-Alaikum Ashraf Jewellers, I would like to inquire about ${service.title}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-line mt-5 self-start text-charcoal"
                    >
                      Enquire about this service
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </a>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      {/* Valuation ------------------------------------------------------ */}
      <section id="valuation" className="container-editorial mt-16 scroll-mt-[130px]">
        <div className="grid gap-10 border-y border-hairline py-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <p className="eyebrow text-antique">Transparent valuation</p>
            <h2 className="display-md mt-2 max-w-[20ch]">Estimate the gold value of a commission.</h2>
            <p className="mt-4 max-w-[50ch] text-[12.5px] leading-[1.85] text-softgrey">
              Every piece is priced from three numbers: the day&rsquo;s rate for its purity, its net
              weight and the making charge agreed in writing. Use this to sanity-check a budget — the
              atelier confirms the final figure before any gold is cut.
            </p>

            <dl className="mt-6 grid grid-cols-2 gap-px border border-hairline bg-hairline sm:grid-cols-4">
              {(
                [
                  {label: '24K', value: settings.rate24k},
                  {label: '22K', value: settings.rate22k},
                  {label: '21K', value: settings.rate21k},
                  {label: '18K', value: settings.rate18k},
                ] as const
              ).map((item) => (
                <div key={item.label} className="bg-pure px-3 py-3">
                  <dt className="text-[8.5px] tracking-[0.16em] uppercase text-softgrey">
                    {item.label} rate
                  </dt>
                  <dd className="mt-1 font-mono text-[11px] tabular-nums text-charcoal">
                    {formatCurrency(item.value, settings.currency)}
                    <span className="text-softgrey">/g</span>
                  </dd>
                </div>
              ))}
            </dl>

            {isAdmin && (
              <button
                type="button"
                onClick={() => onEditSection('rates')}
                className="link-line mt-5 text-antique"
              >
                <Pencil className="h-3 w-3" strokeWidth={1.6} />
                Edit today&rsquo;s rates
              </button>
            )}
          </div>

          <div className="lg:col-span-7">
            <div className="border border-hairline bg-pure p-6 sm:p-8">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-[9px] tracking-[0.18em] uppercase text-softgrey">Purity</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {PURITIES.map((purity) => (
                      <button
                        key={purity}
                        type="button"
                        onClick={() => setCalcPurity(purity)}
                        aria-pressed={calcPurity === purity}
                        className="chip"
                      >
                        {purity}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="block">
                  <span className="text-[9px] tracking-[0.18em] uppercase text-softgrey">
                    Weight in grams
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    step={0.5}
                    value={calcGrams}
                    onChange={(e) => setCalcGrams(Math.max(1, Number(e.target.value) || 1))}
                    className="field mt-2 font-mono"
                  />
                </label>
              </div>

              <dl className="mt-6 divide-y divide-hairline border-y border-hairline">
                <div className="flex items-baseline justify-between py-2.5">
                  <dt className="text-[11.5px] text-softgrey">
                    Gold value · {calcGrams}g at {formatCurrency(rate, settings.currency)}/g
                  </dt>
                  <dd className="font-mono text-[11.5px] tabular-nums text-charcoal">
                    {formatCurrency(goldVal, settings.currency)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between py-2.5">
                  <dt className="text-[11.5px] text-softgrey">Making charges</dt>
                  <dd className="font-mono text-[11.5px] tabular-nums text-charcoal">
                    {formatCurrency(estMaking, settings.currency)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between py-3">
                  <dt className="text-[10.5px] font-medium tracking-[0.16em] uppercase text-charcoal">
                    Estimated piece value
                  </dt>
                  <dd className="font-mono text-[15px] tabular-nums text-charcoal">
                    {formatCurrency(estimate, settings.currency)}
                  </dd>
                </div>
              </dl>

              <p className="mt-3 text-[10px] leading-relaxed text-softgrey">
                {settings.rateSourceNote}. Stones, engraving and bespoke settings are quoted
                separately.
              </p>

              <div className="mt-5 flex flex-wrap gap-2.5">
                <a
                  href={estimateWhatsApp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary btn-sm"
                >
                  <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Send this estimate
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('/jewellery')}
                  className="btn btn-outline btn-sm"
                >
                  See priced pieces
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visit ---------------------------------------------------------- */}
      <section className="container-editorial mt-14">
        <div className="flex flex-col items-start justify-between gap-5 border border-hairline bg-pure p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="eyebrow text-antique">Visit the atelier</p>
            <p className="mt-2 max-w-[46ch] font-serif text-2xl leading-snug text-charcoal">
              {BUSINESS_PROFILE.address}
            </p>
            <p className="mt-2 text-[11px] leading-relaxed text-softgrey">{BRAND.hours}</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a
              href={BUSINESS_PROFILE.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-sm"
            >
              Get directions
            </a>
            <a href={`tel:${BUSINESS_PROFILE.phoneTel}`} className="btn btn-outline btn-sm">
              {BUSINESS_PROFILE.phoneDisplay}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

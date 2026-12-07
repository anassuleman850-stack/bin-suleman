import {ArrowUpRight, MessageCircle} from 'lucide-react';
import {useStore} from '../../context/StoreContext';
import {BRAND} from '../../lib/brand';
import {EDITORIAL, resolveImage} from '../../lib/images';
import {Reveal} from '../ui/Reveal';

interface BespokeSectionProps {
  onNavigate: (path: string) => void;
}

const STEPS = [
  {title: 'Conversation', copy: 'A private sitting at the atelier — or a call — to understand the occasion, budget and the family pieces you already own.'},
  {title: 'Drawing', copy: 'Hand sketches and a weight estimate. You approve the design and the price before anything is made.'},
  {title: 'Making', copy: 'Wax model, casting, setting and hand-finishing by our own goldsmiths. Progress photographs at every stage.'},
  {title: 'Delivery', copy: 'Hallmarked, weighed in front of you, and delivered insured anywhere in Pakistan.'},
];

export function BespokeSection({onNavigate}: BespokeSectionProps) {
  const {settings} = useStore();
  const image = resolveImage(settings.featureLifestyleImage, EDITORIAL.bespoke);

  const enquiryHref = `${BRAND.whatsappUrl}?text=${encodeURIComponent(
    'Assalam-o-Alaikum Ashraf Jewellers, I would like to enquire about a bespoke commission.'
  )}`;

  return (
    <section id="bespoke" className="bg-ivory py-20 sm:py-24" aria-labelledby="bespoke-heading">
      <div className="container-editorial grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
        <Reveal className="lg:col-span-6">
          <div className="relative">
            <div className="zoom-mask relative aspect-[4/5] w-full overflow-hidden bg-[#efece5]">
              <img
                src={image}
                alt="Goldsmith shaping a bespoke commission in the Ashraf Jewellers atelier"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-5 -right-3 hidden max-w-[220px] bg-pure p-5 shadow-[0_24px_50px_-30px_rgba(37,35,31,0.45)] sm:block">
              <p className="eyebrow text-antique">Bespoke</p>
              <p className="mt-2 font-serif text-lg leading-snug text-charcoal">
                “Designed with you, worn for generations.”
              </p>
            </div>
          </div>
        </Reveal>

        <div className="lg:col-span-6">
          <Reveal>
            <p className="eyebrow text-antique">Bespoke collection</p>
            <h2 id="bespoke-heading" className="display-lg mt-3 max-w-[18ch]">
              Made for one person only.
            </h2>
            <p className="lede mt-5 max-w-[52ch]">
              Bring a photograph, an heirloom to be reset, or simply an idea. Our goldsmiths will draw
              it, weigh it and price it before the first cut is made.
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <ol className="mt-8 divide-y divide-hairline border-y border-hairline">
              {STEPS.map((step, index) => (
                <li key={step.title} className="grid grid-cols-[auto_1fr] gap-5 py-4">
                  <span className="font-mono text-[10px] tabular-nums text-antique">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <p className="font-serif text-lg leading-none text-charcoal">{step.title}</p>
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-softgrey">{step.copy}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>

          <Reveal delay={0.16}>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a href={enquiryHref} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                Start a design enquiry
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </a>
              <button type="button" onClick={() => onNavigate('/services')} className="btn btn-outline">
                <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
                How bespoke works
              </button>
            </div>
            <p className="mt-3 text-[11px] text-softgrey">
              Design consultations are complimentary · No obligation to commission
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

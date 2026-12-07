import {ArrowRight} from 'lucide-react';
import {useStore} from '../../context/StoreContext';
import {EDITORIAL, resolveImage} from '../../lib/images';
import {Reveal} from '../ui/Reveal';

interface CraftsmanshipProps {
  onNavigate: (path: string) => void;
}

const PILLARS = [
  {
    title: '916 hallmark',
    copy: 'Every piece is stamped and certified. The karat is never a claim on a card — it is a stamp in the metal.',
  },
  {
    title: 'Hand-finishing',
    copy: 'Filigree, jadau setting and hand-polishing. The details that survive fifty years are the ones done by hand.',
  },
  {
    title: 'Lifetime care',
    copy: 'Cleaning, re-polishing and resizing at the atelier for as long as the piece is yours.',
  },
];

export function Craftsmanship({onNavigate}: CraftsmanshipProps) {
  const {settings} = useStore();
  const image = resolveImage(settings.featureCraftImage, EDITORIAL.craft);

  return (
    <section className="bg-pure py-20 sm:py-24" aria-labelledby="craftsmanship-heading">
      <div className="container-editorial grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="order-2 lg:order-1 lg:col-span-6">
          <Reveal>
            <p className="eyebrow text-antique">Craftsmanship</p>
            <h2 id="craftsmanship-heading" className="display-lg mt-3 max-w-[16ch]">
              Weighed in front of you.
            </h2>
            <p className="lede mt-5 max-w-[50ch]">
              Gold is bought by weight and sold by weight. We show you the scale, the hallmark and the
              day&apos;s rate before anything is wrapped — the same way we have for three generations.
            </p>
          </Reveal>

          <dl className="mt-9 divide-y divide-hairline border-t border-hairline">
            {PILLARS.map((pillar, index) => (
              <Reveal key={pillar.title} delay={0.06 * index}>
                <div className="grid grid-cols-[auto_1fr] gap-5 py-5">
                  <span className="font-mono text-[10px] tabular-nums text-antique">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <dt className="font-serif text-xl text-charcoal">{pillar.title}</dt>
                    <dd className="mt-1.5 max-w-[46ch] text-[12.5px] leading-relaxed text-softgrey">
                      {pillar.copy}
                    </dd>
                  </div>
                </div>
              </Reveal>
            ))}
          </dl>

          <Reveal delay={0.2}>
            <button type="button" onClick={() => onNavigate('/services')} className="link-line mt-8 text-charcoal">
              Inside the workshop
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="order-1 lg:order-2 lg:col-span-6">
          <div className="zoom-mask relative aspect-square w-full overflow-hidden bg-[#efece5]">
            <img
              src={image}
              alt="Macro detail of hand-pierced 22K gold filigree"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

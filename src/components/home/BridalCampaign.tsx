import {motion, useReducedMotion} from 'motion/react';
import {ArrowUpRight, MessageCircle} from 'lucide-react';
import {useStore} from '../../context/StoreContext';
import {BRAND} from '../../lib/brand';
import {EDITORIAL, resolveImage} from '../../lib/images';
import {EASE} from '../../lib/motion';

interface BridalCampaignProps {
  onNavigate: (path: string) => void;
}

export function BridalCampaign({onNavigate}: BridalCampaignProps) {
  const {collections} = useStore();
  const reduced = useReducedMotion();
  const bridal = collections.find((collection) => collection.slug === 'bridal');
  const image = resolveImage(bridal?.imageUrl, EDITORIAL.bridal);

  const whatsappHref = `${BRAND.whatsappUrl}?text=${encodeURIComponent(
    'Assalam-o-Alaikum Ashraf Jewellers, I would like to book a bridal consultation at your Shadman atelier.'
  )}`;

  return (
    <section className="relative isolate overflow-hidden bg-charcoal" aria-labelledby="bridal-campaign">
      <motion.img
        src={image}
        alt="Ashraf Jewellers bridal campaign"
        loading="lazy"
        decoding="async"
        initial={reduced ? false : {scale: 1.06}}
        whileInView={{scale: 1}}
        viewport={{once: true, margin: '-100px'}}
        transition={{duration: 1.6, ease: EASE}}
        className="absolute inset-0 h-full w-full object-cover object-[58%_center]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-charcoal/85 via-charcoal/45 to-charcoal/10"
      />

      <div className="container-editorial relative z-10 flex min-h-[540px] flex-col justify-center py-20 sm:min-h-[620px] lg:min-h-[660px]">
        <div className="max-w-[520px]">
          <p className="eyebrow text-champagne">The bridal atelier</p>
          <h2 id="bridal-campaign" className="display-lg mt-4 text-ivory">
            Made for the day
            <br />
            everything changes.
          </h2>
          <p className="mt-5 max-w-[44ch] text-[13.5px] leading-relaxed text-ivory/75">
            Bridal sets composed around the bride — not the season. Weight, stones and finish agreed
            with your family before a single gram is cut, then finished in our own workshop.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => onNavigate('/collections/bridal')}
              className="btn btn-solid-ivory"
            >
              Discover Bridal
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-onimage">
              <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
              Book a fitting
            </a>
          </div>

          <dl className="mt-10 grid max-w-[420px] grid-cols-3 gap-4 border-t border-ivory/20 pt-5">
            {[
              {label: 'Sets made', value: 'By commission'},
              {label: 'Fittings', value: 'Private'},
              {label: 'Delivery', value: '14–21 days'},
            ].map((item) => (
              <div key={item.label}>
                <dt className="text-[9px] tracking-[0.2em] uppercase text-ivory/45">{item.label}</dt>
                <dd className="mt-1 text-[12px] text-ivory/85">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

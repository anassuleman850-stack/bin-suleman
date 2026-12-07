import {ArrowUpRight, Clock, MapPin, Phone} from 'lucide-react';
import {BRAND} from '../../lib/brand';
import {EDITORIAL} from '../../lib/images';
import {Reveal} from '../ui/Reveal';

const MAP_SRC = `https://www.google.com/maps?q=${encodeURIComponent(
  '55 Main Shadman Market, Lahore, Pakistan'
)}&output=embed`;

export function StoreExperience() {
  return (
    <section className="bg-pure py-20 sm:py-24" aria-labelledby="store-heading">
      <div className="container-editorial">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-7">
            <div className="relative">
              <div className="zoom-mask relative aspect-[4/3] w-full overflow-hidden bg-[#efece5]">
                <img
                  src={EDITORIAL.storeInterior}
                  alt="The Ashraf Jewellers showroom in Shadman Market, Lahore"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="relative -mt-14 ml-auto mr-4 w-[46%] overflow-hidden border-[6px] border-pure bg-[#efece5] shadow-[0_24px_50px_-30px_rgba(37,35,31,0.5)] sm:mr-8">
                <img
                  src={EDITORIAL.storeDetail}
                  alt="Gold bangles arranged on cream velvet trays"
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>
          </Reveal>

          <div className="lg:col-span-5">
            <Reveal delay={0.08}>
              <p className="eyebrow text-antique">Store experience</p>
              <h2 id="store-heading" className="display-lg mt-3 max-w-[16ch]">
                Come and try it in the light.
              </h2>
              <p className="lede mt-5 max-w-[46ch]">
                Photographs flatter. Daylight does not. Sit with the piece, see it against your own
                skin and let our team weigh it in front of you.
              </p>
            </Reveal>

            <Reveal delay={0.14}>
              <ul className="mt-7 space-y-3.5 border-t border-hairline pt-6 text-[12.5px] text-charcoal/80">
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-antique" strokeWidth={1.5} />
                  <span className="leading-relaxed">{BRAND.address}</span>
                </li>
                <li className="flex gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-antique" strokeWidth={1.5} />
                  <span className="leading-relaxed">
                    {BRAND.hours}
                    <span className="mt-0.5 block text-[11px] text-softgrey">{BRAND.hoursNote}</span>
                  </span>
                </li>
                <li className="flex gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-antique" strokeWidth={1.5} />
                  <a href={`tel:${BRAND.phoneTel}`} className="leading-relaxed hover:text-antique">
                    {BRAND.phoneDisplay}
                  </a>
                </li>
              </ul>
            </Reveal>

            <Reveal delay={0.2}>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <a
                  href={BRAND.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  Visit us
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </a>
                <a
                  href={BRAND.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline"
                >
                  Book an appointment
                </a>
              </div>
            </Reveal>
          </div>
        </div>

        <Reveal delay={0.1} className="mt-12">
          <div className="relative aspect-[4/3] w-full overflow-hidden border border-hairline bg-ivory sm:aspect-[16/7]">
            <iframe
              title="Ashraf Jewellers on Google Maps"
              src={MAP_SRC}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
              className="absolute inset-0 h-full w-full grayscale-[35%] transition-[filter] duration-700 hover:grayscale-0"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

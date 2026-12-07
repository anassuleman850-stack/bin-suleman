import {ArrowUpRight, MapPin, MessageCircle, Phone} from 'lucide-react';
import {BrandMark} from './brand/BrandMark';
import {BUSINESS_PROFILE} from '../lib/businessProfile';
import {BRAND} from '../lib/brand';
import {FOOTER_COLUMNS, PAYMENT_MARKS} from '../lib/navigation';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export function Footer({onNavigate}: FooterProps) {
  return (
    <footer className="relative mt-auto overflow-hidden bg-charcoal text-ivory">
      <div className="container-editorial relative z-10 pt-16 pb-8">
        <div className="grid gap-10 border-b border-ivory/12 pb-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              aria-label="Ashraf Jewellers — home"
              className="block text-ivory"
            >
              <BrandMark variant="lockup" tone="light" className="h-[64px] sm:h-[84px]" />
            </button>

            <p className="eyebrow mt-6 text-champagne">{BRAND.tagline}</p>
            <p className="mt-3 max-w-[38ch] text-[12.5px] leading-relaxed text-ivory/60">
              {BUSINESS_PROFILE.aboutLead} {BUSINESS_PROFILE.storyLine}
            </p>

            <div className="mt-6 space-y-2.5 text-[12px] text-ivory/70">
              <p className="flex gap-2.5">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-champagne" strokeWidth={1.5} />
                <span className="leading-relaxed">{BRAND.address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-3.5 w-3.5 text-champagne" strokeWidth={1.5} />
                <a href={`tel:${BRAND.phoneTel}`} className="hover:text-ivory">
                  {BRAND.phoneDisplay}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <MessageCircle className="h-3.5 w-3.5 text-champagne" strokeWidth={1.5} />
                <a
                  href={BRAND.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-ivory"
                >
                  WhatsApp concierge
                </a>
              </p>
            </div>

            <p className="mt-4 text-[10px] leading-relaxed tracking-[0.12em] uppercase text-ivory/55">
              {BRAND.hours}
            </p>
          </div>

          {FOOTER_COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title} className="lg:col-span-2">
              <p className="text-[9.5px] font-medium tracking-[0.24em] uppercase text-ivory/55">
                {column.title}
              </p>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={`${column.title}-${link.label}`}>
                    <button
                      type="button"
                      onClick={() => onNavigate(link.path)}
                      className="text-left text-[12px] text-ivory/70 transition-colors hover:text-champagne"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="lg:col-span-2">
            <p className="text-[9.5px] font-medium tracking-[0.24em] uppercase text-ivory/55">
              Follow
            </p>
            <ul className="mt-4 space-y-2.5">
              <li>
                <a
                  href={BRAND.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[12px] text-ivory/70 transition-colors hover:text-champagne"
                >
                  Facebook
                  <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
                </a>
              </li>
              <li>
                <a
                  href={BRAND.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[12px] text-ivory/70 transition-colors hover:text-champagne"
                >
                  Google Maps
                  <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/admin')}
                  className="text-[12px] text-ivory/70 transition-colors hover:text-champagne"
                >
                  Admin dashboard
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-5 pt-7 lg:flex-row lg:items-center lg:justify-between">
          <p className="text-[10.5px] tracking-[0.06em] text-ivory/60">
            © {new Date().getFullYear()} {BUSINESS_PROFILE.brandName} · {BUSINESS_PROFILE.cityLabel}
          </p>
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {PAYMENT_MARKS.map((mark) => (
              <li
                key={mark}
                className="border border-ivory/15 px-2.5 py-1 text-[9px] tracking-[0.12em] uppercase text-ivory/60"
              >
                {mark}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p
        aria-hidden="true"
        className="pointer-events-none select-none whitespace-nowrap text-center font-serif text-[19vw] leading-[0.72] tracking-[0.02em] text-ivory/[0.035]"
      >
        ASHRAF
      </p>
    </footer>
  );
}

import {MapPin, MessageCircle, Phone} from 'lucide-react';
import {BUSINESS_PROFILE} from '../lib/businessProfile';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export function Footer({onNavigate}: FooterProps) {
  return (
    <footer className="mt-16 border-t border-[#E8E8E5] bg-white px-4 sm:px-8 py-14">
      <div className="max-w-[1360px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#E8E8E5]">
          {/* Brand & Heritage */}
          <div className="md:col-span-4 space-y-4">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="text-2xl font-light tracking-[-0.03em] text-[#171717] block cursor-pointer"
            >
              ashraf<span className="text-[#C5A15A]">.</span>
            </button>
            <p className="text-xs font-medium tracking-[0.12em] uppercase text-[#C5A15A]">
              {BUSINESS_PROFILE.tagline}
            </p>
            <p className="text-xs text-[#171717]/65 leading-relaxed max-w-sm">
              {BUSINESS_PROFILE.aboutLead} {BUSINESS_PROFILE.storyLine}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
              <a
                href={BUSINESS_PROFILE.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#171717]/75 hover:text-[#C5A15A] transition-colors"
              >
                Official Facebook Page
              </a>
              <a
                href={BUSINESS_PROFILE.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#171717] hover:text-[#C5A15A] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#C5A15A]" />
                WhatsApp Concierge
              </a>
            </div>
          </div>

          {/* Collections */}
          <div className="md:col-span-2 space-y-3 text-xs">
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#171717]/50">
              Collections
            </p>
            <ul className="space-y-2 text-[#171717]/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/collections/gold')}
                  className="hover:text-[#C5A15A] cursor-pointer"
                >
                  Gold Jewellery
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/collections/bridal')}
                  className="hover:text-[#C5A15A] cursor-pointer"
                >
                  Bridal Jewellery
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/collections/diamond')}
                  className="hover:text-[#C5A15A] cursor-pointer"
                >
                  Diamond Jewellery
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/collections/gold?category=rings')}
                  className="hover:text-[#C5A15A] cursor-pointer"
                >
                  Gold Rings &amp; Bangles
                </button>
              </li>
            </ul>
          </div>

          {/* Client Care & Pages */}
          <div className="md:col-span-3 space-y-3 text-xs">
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#171717]/50">
              Services &amp; Maison
            </p>
            <ul className="space-y-2 text-[#171717]/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/services')}
                  className="hover:text-[#C5A15A] cursor-pointer"
                >
                  Our Services &amp; Gold Rates
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/about')}
                  className="hover:text-[#C5A15A] cursor-pointer"
                >
                  About Ashraf Jewellers
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="hover:text-[#C5A15A] cursor-pointer"
                >
                  Contact &amp; Showroom Location
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/account')}
                  className="hover:text-[#C5A15A] cursor-pointer"
                >
                  Order Tracking &amp; Wishlist
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/admin')}
                  className="hover:text-[#C5A15A] cursor-pointer"
                >
                  Admin Login
                </button>
              </li>
            </ul>
          </div>

          {/* Official Contact & Google Maps */}
          <div className="md:col-span-3 space-y-3 text-xs">
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#171717]/50">
              Official Contact
            </p>
            <p className="text-[#171717]/80 leading-relaxed">
              <strong className="font-medium text-[#171717]">{BUSINESS_PROFILE.brandName}</strong>
              <br />
              {BUSINESS_PROFILE.address}
            </p>
            <a
              href={`tel:${BUSINESS_PROFILE.phoneTel}`}
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[#171717] hover:text-[#C5A15A] transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#C5A15A]" />
              {BUSINESS_PROFILE.phoneDisplay}
            </a>
            <br />
            <a
              href={BUSINESS_PROFILE.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#171717] hover:text-[#C5A15A] transition-colors pt-1"
            >
              <MapPin className="w-3.5 h-3.5 text-[#C5A15A]" />
              Google Maps Location
            </a>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[11px] text-[#171717]/55">
          <p>
            © {new Date().getFullYear()} {BUSINESS_PROFILE.brandName} ·{' '}
            {BUSINESS_PROFILE.cityLabel}.
          </p>
          <p className="tracking-[0.06em]">
            Accepted Payments: Cash on Delivery · Bank Transfer · JazzCash · Easypaisa · Visa /
            Mastercard
          </p>
        </div>
      </div>
    </footer>
  );
}

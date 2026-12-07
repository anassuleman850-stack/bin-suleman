import {ArrowUpRight, Check, ExternalLink, MapPin, MessageCircle, Phone, ShieldCheck} from 'lucide-react';
import {BUSINESS_PROFILE} from '../lib/businessProfile';
import {IMG_CRAFT, IMG_LIFESTYLE} from '../lib/seedData';

interface AboutPageProps {
  focusContact?: boolean;
  onNavigate: (path: string) => void;
}

export function AboutPage({focusContact = false, onNavigate}: AboutPageProps) {
  const contactBlock = (
    <div
      id="contact"
      className="bg-white rounded-[28px] border border-[#E4E0D8] p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
    >
      <div className="lg:col-span-7 space-y-4">
        <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#C6A15B]">
          OFFICIAL CONTACT INFORMATION
        </p>
        <h2 className="font-serif text-3xl sm:text-4xl text-[#25231F]">
          Visit {BUSINESS_PROFILE.brandName}
        </h2>
        <p className="text-sm text-[#25231F]/75 leading-relaxed">
          {BUSINESS_PROFILE.tagline} Visit our Lahore showroom for custom jewellery consultations,
          gold buying &amp; selling, bridal fittings, and jewellery repair.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs">
          <div className="rounded-2xl bg-[#F8F6F1] p-4 space-y-1">
            <span className="text-[10px] uppercase tracking-[0.14em] text-[#25231F]/50 block">
              Showroom Address
            </span>
            <p className="font-medium text-[#25231F]">{BUSINESS_PROFILE.address}</p>
          </div>
          <div className="rounded-2xl bg-[#F8F6F1] p-4 space-y-1">
            <span className="text-[10px] uppercase tracking-[0.14em] text-[#25231F]/50 block">
              Phone &amp; WhatsApp
            </span>
            <a
              href={`tel:${BUSINESS_PROFILE.phoneTel}`}
              className="font-mono font-medium text-[#25231F] hover:text-[#C6A15B] inline-flex items-center gap-1.5"
            >
              <Phone className="w-3.5 h-3.5 text-[#C6A15B]" />
              {BUSINESS_PROFILE.phoneDisplay}
            </a>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a
            href={BUSINESS_PROFILE.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 rounded-full bg-[#25231F] text-white text-[11px] font-medium tracking-[0.16em] uppercase hover:bg-[#C6A15B] transition-colors inline-flex items-center gap-2"
          >
            <MapPin className="w-3.5 h-3.5" />
            Google Maps Location
          </a>
          <a
            href={BUSINESS_PROFILE.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 rounded-full border border-[#E4E0D8] text-[#25231F] text-[11px] font-medium tracking-[0.16em] uppercase hover:border-[#25231F] transition-colors inline-flex items-center gap-2"
          >
            Official Facebook Page
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a
            href={BUSINESS_PROFILE.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 rounded-full border border-[#E4E0D8] text-[#25231F] text-[11px] font-medium tracking-[0.16em] uppercase hover:border-[#25231F] transition-colors inline-flex items-center gap-2"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#C6A15B]" />
            WhatsApp {BUSINESS_PROFILE.phoneDisplay}
          </a>
        </div>
      </div>

      <div className="lg:col-span-5 bg-[#F8F6F1] rounded-[24px] p-7 space-y-4">
        <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#C6A15B]">
          BRAND IDENTITY
        </p>
        <div>
          <p className="font-sans font-light text-3xl tracking-[0.06em] text-[#25231F]">ASHRAF</p>
          <p className="text-xs tracking-[0.26em] text-[#25231F]/65 mt-0.5">JEWELLERS</p>
        </div>
        <p className="font-serif italic text-xl text-[#25231F]">
          A Legacy of Elegance.
        </p>
        <p className="text-xs text-[#25231F]/70">A Symbol of Excellence.</p>
        <p className="text-[11px] font-mono tracking-[0.18em] text-[#C6A15B] pt-2 border-t border-[#E4E0D8]">
          {BUSINESS_PROFILE.cityLabel}
        </p>
      </div>
    </div>
  );

  return (
    <div className="pt-24 pb-16 px-4 sm:px-8">
      <div className="max-w-[1360px] mx-auto space-y-10">
        {focusContact && contactBlock}

        {/* About Ashraf Jewellers Editorial Hero */}
        <div className="bg-white rounded-[28px] border border-[#E4E0D8] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-between gap-6">
            <div>
              <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#C6A15B]">
                ABOUT US · {BUSINESS_PROFILE.cityLabel}
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl text-[#25231F] mt-3 leading-tight">
                About Ashraf Jewellers
              </h1>
              <p className="text-sm font-medium text-[#25231F] mt-4 leading-relaxed">
                {BUSINESS_PROFILE.aboutLead}
              </p>
              <div className="space-y-3 mt-4 text-sm text-[#25231F]/75 leading-relaxed">
                {BUSINESS_PROFILE.aboutParagraphs.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
              <p className="font-serif italic text-lg text-[#C6A15B] mt-5">
                {BUSINESS_PROFILE.storyLine}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/collections')}
                className="px-6 py-3 rounded-full bg-[#25231F] text-white text-[11px] font-medium tracking-[0.16em] uppercase hover:bg-[#C6A15B] transition-colors cursor-pointer"
              >
                Explore Collections
              </button>
              <a
                href={BUSINESS_PROFILE.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 rounded-full border border-[#E4E0D8] text-[#25231F] text-[11px] font-medium tracking-[0.16em] uppercase hover:border-[#25231F] transition-colors inline-flex items-center gap-2"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#C6A15B]" />
                WhatsApp Consultation
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4 p-4 bg-[#EFECE5]">
            <img
              src={IMG_CRAFT}
              alt="Ashraf Jewellers hand-engraved gold bangles"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover rounded-[20px] min-h-[260px]"
            />
            <img
              src={IMG_LIFESTYLE}
              alt="Ashraf Jewellers editorial portrait"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover rounded-[20px] min-h-[260px]"
            />
          </div>
        </div>

        {/* Mission, Vision & Why Choose Ashraf Jewellers */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-[24px] border border-[#E4E0D8] p-7 space-y-3">
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#C6A15B]">
              OUR MISSION
            </p>
            <h2 className="font-serif text-2xl text-[#25231F]">Mission</h2>
            <p className="text-xs text-[#25231F]/75 leading-relaxed">{BUSINESS_PROFILE.mission}</p>
          </div>

          <div className="bg-white rounded-[24px] border border-[#E4E0D8] p-7 space-y-3">
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#C6A15B]">
              OUR VISION
            </p>
            <h2 className="font-serif text-2xl text-[#25231F]">Vision</h2>
            <p className="text-xs text-[#25231F]/75 leading-relaxed">{BUSINESS_PROFILE.vision}</p>
          </div>

          <div className="bg-white rounded-[24px] border border-[#E4E0D8] p-7 space-y-3">
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#C6A15B]">
              THE ASHRAF PROMISE
            </p>
            <h2 className="font-serif text-2xl text-[#25231F]">Why Choose Ashraf Jewellers?</h2>
            <ul className="space-y-2 text-xs text-[#25231F]/75">
              {BUSINESS_PROFILE.whyChooseUs.map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-[#C6A15B] shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Our Jewellery Collections Overview */}
        <div className="bg-white rounded-[28px] border border-[#E4E0D8] p-8 sm:p-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#C6A15B]">
                CURATED CATEGORIES
              </p>
              <h2 className="font-serif text-3xl text-[#25231F] mt-1">
                Our Jewellery Collections
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/collections')}
              className="px-5 py-2.5 rounded-full border border-[#E4E0D8] text-[11px] font-medium tracking-[0.14em] uppercase hover:border-[#25231F] transition-colors cursor-pointer"
            >
              View Full Catalogue
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {BUSINESS_PROFILE.collectionHighlights.map((col) => (
              <button
                key={col.id}
                type="button"
                onClick={() => onNavigate(col.path)}
                className="text-left rounded-[20px] bg-[#F8F6F1]/80 border border-[#E4E0D8] p-5 hover:border-[#25231F] transition-colors flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div>
                  <h3 className="font-serif text-xl text-[#25231F]">{col.title}</h3>
                  <p className="text-xs text-[#25231F]/65 mt-1">{col.description}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.16em] text-[#C6A15B]">
                  Browse
                  <ArrowUpRight className="w-3 h-3" />
                </span>
              </button>
            ))}
          </div>
        </div>

        {!focusContact && contactBlock}

        {/* Return & Security Commitments */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-[24px] border border-[#E4E0D8] p-7 space-y-3">
            <ShieldCheck className="w-5 h-5 text-[#C6A15B]" />
            <h2 className="font-serif text-2xl text-[#25231F]">Return &amp; Lifetime Buyback</h2>
            <p className="text-xs text-[#25231F]/70 leading-relaxed">
              Unused hallmarked pieces may be exchanged within 7 days of insured delivery with
              original invoice and certificate. Gold buying and selling services operate with
              pricing confirmed transparently at the time of transaction.
            </p>
          </div>

          <div className="bg-white rounded-[24px] border border-[#E4E0D8] p-7 space-y-3">
            <ShieldCheck className="w-5 h-5 text-[#C6A15B]" />
            <h2 className="font-serif text-2xl text-[#25231F]">Client Privacy &amp; Security</h2>
            <p className="text-xs text-[#25231F]/70 leading-relaxed">
              All client contact details, delivery addresses, and order records are isolated under
              authenticated access controls and server-verified payment signatures.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

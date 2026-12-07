import {ArrowUpRight, Check, MapPin, MessageCircle, Phone} from 'lucide-react';
import {Disclosure} from '../components/pdp/Disclosure';
import {Reveal} from '../components/ui/Reveal';
import {BRAND} from '../lib/brand';
import {BUSINESS_PROFILE} from '../lib/businessProfile';
import {EDITORIAL} from '../lib/images';

interface AboutPageProps {
  focusContact?: boolean;
  onNavigate: (path: string) => void;
}

const NUMBERS = [
  {label: 'Established', value: '1962'},
  {label: 'Atelier', value: 'Shadman'},
  {label: 'Hallmark', value: '916'},
  {label: 'Commissions', value: 'In-house'},
];

export function AboutPage({focusContact = false, onNavigate}: AboutPageProps) {
  return (
    <div className="pb-16">
      {focusContact ? (
        <ContactHero onNavigate={onNavigate} />
      ) : (
        <StoryHero onNavigate={onNavigate} />
      )}

      {!focusContact && (
        <>
          <Story />
          <Principles />
          <Collections onNavigate={onNavigate} />
        </>
      )}

      {focusContact && <VisitSteps />}

      <ContactBand onNavigate={onNavigate} />

      {!focusContact && <Commitments />}
    </div>
  );
}

/* ------------------------------- Our story ------------------------------ */

function StoryHero({onNavigate}: {onNavigate: (path: string) => void}) {
  return (
    <section className="container-editorial pt-28 sm:pt-32">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-6">
          <p className="eyebrow text-antique">{BUSINESS_PROFILE.cityLabel}</p>
          <h1 className="display-lg mt-3 max-w-[16ch]">About Ashraf Jewellers</h1>
          <p className="mt-5 max-w-[52ch] font-serif text-xl leading-relaxed text-charcoal/85">
            {BUSINESS_PROFILE.aboutLead}
          </p>

          <div className="mt-7 flex flex-wrap gap-2.5">
            <button type="button" onClick={() => onNavigate('/collections')} className="btn btn-primary btn-sm">
              Explore collections
            </button>
            <a
              href={BUSINESS_PROFILE.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline btn-sm"
            >
              <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
              WhatsApp the atelier
            </a>
          </div>

          <dl className="mt-10 grid max-w-lg grid-cols-2 gap-x-8 gap-y-5 border-t border-hairline pt-6 sm:grid-cols-4">
            {NUMBERS.map((item) => (
              <div key={item.label}>
                <dt className="text-[9px] tracking-[0.2em] uppercase text-softgrey">{item.label}</dt>
                <dd className="mt-1 font-serif text-lg leading-tight text-charcoal">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-6">
          <div className="grid grid-cols-2 gap-3">
            <div className="zoom-mask aspect-[3/4] overflow-hidden bg-[#efece5]">
              <img
                src={EDITORIAL.craft}
                alt="Hand-piercing gold filigree at the Ashraf Jewellers bench"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="zoom-mask mt-8 aspect-[3/4] overflow-hidden bg-[#efece5]">
              <img
                src={EDITORIAL.storeInterior}
                alt="The Shadman atelier in daylight"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Story() {
  return (
    <section className="container-editorial pt-16 sm:pt-20">
      <div className="grid gap-10 border-t border-hairline pt-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-4">
          <p className="eyebrow text-antique">The maison</p>
          <h2 className="display-md mt-2 max-w-[14ch]">Where every creation tells a story.</h2>
          <div className="mt-6 hidden items-center gap-3 lg:flex" aria-hidden="true">
            <span className="h-px w-10 bg-champagne/60" />
            <span className="h-1 w-1 rotate-45 bg-champagne" />
          </div>
        </div>

        <div className="lg:col-span-8">
          <div className="max-w-[64ch] space-y-4">
            {BUSINESS_PROFILE.aboutParagraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 24)} className="text-[13.5px] leading-[1.9] text-charcoal/80">
                {paragraph}
              </p>
            ))}
          </div>

          <blockquote className="mt-9 border-l border-champagne pl-5">
            <p className="max-w-[46ch] font-serif text-xl leading-snug text-charcoal">
              “{BUSINESS_PROFILE.storyLine}”
            </p>
            <footer className="mt-2 text-[9.5px] tracking-[0.18em] uppercase text-softgrey">
              Ashraf Jewellers · Lahore
            </footer>
          </blockquote>
        </div>
      </div>
    </section>
  );
}

function Principles() {
  const columns = [
    {label: 'Our mission', title: 'Mission', copy: BUSINESS_PROFILE.mission},
    {label: 'Our vision', title: 'Vision', copy: BUSINESS_PROFILE.vision},
  ];

  return (
    <section className="container-editorial pt-16 sm:pt-20">
      <div className="grid gap-8 border-t border-hairline pt-10 lg:grid-cols-12 lg:gap-14">
        {columns.map((column) => (
          <div key={column.title} className="lg:col-span-4">
            <p className="text-[9px] tracking-[0.2em] uppercase text-antique">{column.label}</p>
            <h2 className="mt-2 font-serif text-2xl text-charcoal">{column.title}</h2>
            <p className="mt-2.5 max-w-[42ch] text-[12.5px] leading-[1.85] text-charcoal/75">
              {column.copy}
            </p>
          </div>
        ))}

        <div className="lg:col-span-4">
          <p className="text-[9px] tracking-[0.2em] uppercase text-antique">The Ashraf promise</p>
          <h2 className="mt-2 font-serif text-2xl text-charcoal">Why clients return</h2>
          <ul className="mt-3 space-y-1.5">
            {BUSINESS_PROFILE.whyChooseUs.map((point) => (
              <li key={point} className="flex items-start gap-2 text-[12px] leading-relaxed text-charcoal/75">
                <Check className="mt-0.5 h-3 w-3 shrink-0 text-antique" strokeWidth={1.8} />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Collections({onNavigate}: {onNavigate: (path: string) => void}) {
  return (
    <section className="container-editorial pt-16 sm:pt-20">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <p className="eyebrow text-antique">Curated categories</p>
          <h2 className="display-md mt-2">Our jewellery collections</h2>
        </div>
        <button type="button" onClick={() => onNavigate('/collections')} className="link-line text-charcoal">
          View the catalogue
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {BUSINESS_PROFILE.collectionHighlights.map((collection, index) => (
          <Reveal key={collection.id} delay={index * 0.05}>
            <button
              type="button"
              onClick={() => onNavigate(collection.path)}
              className="group block w-full border border-hairline bg-pure text-left transition-colors hover:border-charcoal/40"
            >
              <div className="zoom-mask aspect-[4/3] overflow-hidden bg-[#efece5]">
                <img
                  src={collection.imageUrl}
                  alt={collection.title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-4">
                <h3 className="font-serif text-lg text-charcoal">{collection.title}</h3>
                <p className="mt-1 text-[11.5px] leading-relaxed text-softgrey">
                  {collection.description}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-[9px] tracking-[0.16em] uppercase text-antique">
                  Browse
                  <ArrowUpRight className="h-3 w-3" strokeWidth={1.6} />
                </span>
              </div>
            </button>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------- Contact ------------------------------- */

function ContactHero({onNavigate}: {onNavigate: (path: string) => void}) {
  return (
    <section className="container-editorial pt-28 sm:pt-32">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-6">
          <p className="eyebrow text-antique">Visit · Contact</p>
          <h1 className="display-lg mt-3 max-w-[17ch]">55 Main Shadman Market, Lahore.</h1>
          <p className="lede mt-5 max-w-[46ch]">
            Private appointments, bridal fittings, gold buying and repairs — six days a week, in the
            same workshop the pieces are made in.
          </p>

          <div className="mt-7 flex flex-wrap gap-2.5">
            <a
              href={BUSINESS_PROFILE.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-sm"
            >
              <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} />
              Open in maps
            </a>
            <a href={`tel:${BUSINESS_PROFILE.phoneTel}`} className="btn btn-outline btn-sm">
              <Phone className="h-3.5 w-3.5" strokeWidth={1.5} />
              {BUSINESS_PROFILE.phoneDisplay}
            </a>
            <a
              href={BUSINESS_PROFILE.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline btn-sm"
            >
              <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
              WhatsApp
            </a>
          </div>
        </div>

        <div className="lg:col-span-6">
          <dl className="divide-y divide-hairline border-y border-hairline">
            {[
              {label: 'Address', value: BUSINESS_PROFILE.address},
              {label: 'Phone', value: BUSINESS_PROFILE.phoneDisplay},
              {label: 'Hours', value: BRAND.hours},
              {label: 'Appointments', value: 'Private sittings, by arrangement'},
            ].map((row) => (
              <div key={row.label} className="grid grid-cols-[110px_1fr] gap-4 py-3.5">
                <dt className="text-[9px] tracking-[0.18em] uppercase text-softgrey">{row.label}</dt>
                <dd className="text-[12px] leading-relaxed text-charcoal">{row.value}</dd>
              </div>
            ))}
          </dl>

          <div className="zoom-mask mt-6 aspect-[16/10] overflow-hidden bg-[#efece5]">
            <img
              src={EDITORIAL.storeInterior}
              alt="Interior of the Ashraf Jewellers atelier"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap gap-2">
        {[
          {label: 'Bespoke commissions', path: '/bespoke'},
          {label: 'Gold buying & selling', path: '/services'},
          {label: 'Jewellery repair', path: '/services'},
          {label: 'Bridal appointments', path: '/collections/bridal'},
        ].map((link) => (
          <button
            key={link.label}
            type="button"
            onClick={() => onNavigate(link.path)}
            className="chip"
          >
            {link.label}
            <ArrowUpRight className="h-3 w-3" strokeWidth={1.6} />
          </button>
        ))}
      </div>
    </section>
  );
}

function VisitSteps() {
  return (
    <section className="container-editorial pt-16 sm:pt-20">
      <div className="border-t border-hairline pt-10">
        <p className="eyebrow text-antique">How a visit works</p>
        <div className="mt-6 grid gap-8 sm:grid-cols-3 sm:gap-10">
          {[
            {
              title: 'Tell us what you need',
              copy: 'A call or WhatsApp note is enough — the occasion, a budget range and any pieces you already own.',
            },
            {
              title: 'Sit with the gold',
              copy: 'We lay out the options, weigh them in front of you and quote making charges before you decide.',
            },
            {
              title: 'Agree the finish',
              copy: 'Sizing, engraving and stone setting are confirmed in writing, then made on our own bench.',
            },
          ].map((step, index) => (
            <div key={step.title}>
              <p className="font-mono text-[10px] tabular-nums text-antique">
                {String(index + 1).padStart(2, '0')}
              </p>
              <h2 className="mt-1.5 font-serif text-xl text-charcoal">{step.title}</h2>
              <p className="mt-1.5 text-[12px] leading-relaxed text-softgrey">{step.copy}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ContactBand({onNavigate}: {onNavigate: (path: string) => void}) {
  return (
    <section className="container-editorial pt-16 sm:pt-20">
      <div className="flex flex-col items-start justify-between gap-5 border-y border-hairline py-8 sm:flex-row sm:items-center">
        <div>
          <p className="eyebrow text-antique">The atelier</p>
          <p className="mt-2 max-w-[40ch] font-serif text-2xl leading-snug text-charcoal">
            {BUSINESS_PROFILE.address}
          </p>
          <p className="mt-1.5 text-[11px] leading-relaxed text-softgrey">{BRAND.hours}</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <a
            href={BUSINESS_PROFILE.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-sm"
          >
            <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
            WhatsApp the atelier
          </a>
          <a
            href={BUSINESS_PROFILE.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline btn-sm"
          >
            Get directions
          </a>
          <button
            type="button"
            onClick={() => onNavigate('/contact')}
            className="btn btn-outline btn-sm"
          >
            Contact page
          </button>
        </div>
      </div>
    </section>
  );
}

function Commitments() {
  return (
    <section className="container-editorial pt-12">
      <Disclosure title="Returns & lifetime buyback">
        <p>
          Unused hallmarked pieces may be exchanged within seven days of insured delivery with the
          original invoice and certificate. Gold buying and selling is priced at the rate confirmed
          in front of you at the counter, with the weight shown on a calibrated scale.
        </p>
      </Disclosure>
      <Disclosure title="Client privacy & security">
        <p>
          Contact details, delivery addresses and order records are held under authenticated access
          only — each client sees their own orders, admins see the store. Payments are verified
          server-side with a signed record before any order is written.
        </p>
      </Disclosure>
    </section>
  );
}

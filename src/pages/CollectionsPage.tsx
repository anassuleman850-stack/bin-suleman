import {motion, useReducedMotion} from 'motion/react';
import {ArrowLeft, ArrowRight, ArrowUpRight, MessageCircle, Pencil} from 'lucide-react';
import {ProductListing} from '../components/plp/ProductListing';
import {Reveal} from '../components/ui/Reveal';
import {useStore} from '../context/StoreContext';
import {BRAND} from '../lib/brand';
import {
  CAMPAIGNS,
  getCampaign,
  productInCollection,
  type CampaignMeta,
} from '../lib/collections';
import {resolveImage} from '../lib/images';
import {EASE} from '../lib/motion';

interface CollectionsPageProps {
  collectionSlug?: string;
  searchParams?: string;
  onNavigate: (path: string) => void;
  onEditCollection?: (collectionId: string) => void;
}

export function CollectionsPage({
  collectionSlug,
  searchParams = '',
  onNavigate,
  onEditCollection,
}: CollectionsPageProps) {
  const {collections, products, isLoadingCatalog} = useStore();
  const campaign = getCampaign(collectionSlug);

  /** Firestore documents override the editorial defaults where they exist. */
  const chapters = CAMPAIGNS.map((chapter: CampaignMeta) => {
    const doc = collections.find((item) => item.slug === chapter.slug);
    return {
      ...chapter,
      name: doc?.name || chapter.name,
      description: doc?.description || chapter.intro,
      startingPriceLabel: doc?.startingPriceLabel || chapter.startingPriceLabel,
      image: resolveImage(doc?.imageUrl, chapter.image),
      docId: doc?.id,
      count: products.filter((product) => productInCollection(product, chapter.rule)).length,
    };
  });

  if (!campaign) {
    return (
      <CollectionsIndex
        chapters={chapters}
        onNavigate={onNavigate}
        onEditCollection={onEditCollection}
      />
    );
  }

  const current = chapters.find((chapter) => chapter.slug === campaign.slug) ?? chapters[0];
  const count = products.filter((product) => productInCollection(product, campaign.rule)).length;

  return (
    <div className="pb-4">
      <CampaignHero
        campaign={campaign}
        image={current.image}
        count={count}
        startingPriceLabel={current.startingPriceLabel}
        onNavigate={onNavigate}
        onEditCollection={onEditCollection}
        docId={current.docId}
      />

      {/* Story ---------------------------------------------------------- */}
      <section className="container-editorial py-14 sm:py-20">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-4">
            <Reveal>
              <p className="eyebrow text-antique">The story</p>
              <h2 className="display-md mt-3 max-w-[16ch]">{campaign.headline}</h2>
              <div className="mt-6 hidden items-center gap-3 lg:flex" aria-hidden="true">
                <span className="h-px w-10 bg-champagne/60" />
                <span className="h-1 w-1 rotate-45 bg-champagne" />
              </div>
            </Reveal>
          </div>
          <div className="lg:col-span-8">
            <Reveal delay={0.08}>
              <div className="max-w-[62ch] space-y-4">
                {campaign.story.map((paragraph) => (
                  <p key={paragraph.slice(0, 24)} className="text-[14px] leading-[1.85] text-charcoal/80">
                    {paragraph}
                  </p>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.16}>
              <dl className="mt-9 grid grid-cols-2 gap-6 border-t border-hairline pt-6 sm:grid-cols-4">
                {[
                  {label: 'Pieces', value: count > 0 ? String(count) : 'By commission'},
                  {label: 'From', value: current.startingPriceLabel.replace('From ', '')},
                  {label: 'Metal', value: campaign.slug === 'diamond' ? '18K & diamond' : '22K gold'},
                  {label: 'Making', value: 'In our atelier'},
                ].map((item) => (
                  <div key={item.label}>
                    <dt className="text-[9px] tracking-[0.2em] uppercase text-softgrey">{item.label}</dt>
                    <dd className="mt-1.5 text-[12.5px] text-charcoal">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Lookbook ------------------------------------------------------- */}
      <section className="bg-pure py-14 sm:py-16">
        <div className="container-editorial">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-antique">Lookbook</p>
              <h2 className="display-md mt-2">Seen in the atelier</h2>
            </div>
            <p className="hidden text-[11px] tracking-[0.14em] uppercase text-softgrey sm:block">
              {campaign.eyebrow}
            </p>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-3 sm:gap-4">
            {campaign.lookbook.map((frame, index) => (
              <Reveal key={frame.src} delay={index * 0.06}>
                <figure className="group">
                  <div className="zoom-mask aspect-[4/5] w-full overflow-hidden bg-[#efece5]">
                    <img
                      src={frame.src}
                      alt={frame.caption}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <figcaption className="mt-3 flex items-center gap-2 text-[10px] tracking-[0.16em] uppercase text-softgrey">
                    <span className="font-mono tabular-nums text-champagne">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {frame.caption}
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Catalogue ------------------------------------------------------ */}
      <section id="pieces" className="container-editorial scroll-mt-[140px] py-14 sm:py-20">
        <div className="flex flex-col gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-antique">{campaign.appointmentOnly ? 'The commission' : 'The pieces'}</p>
            <h2 className="display-md mt-2">
              {campaign.appointmentOnly ? 'Begin with a conversation' : current.name}
            </h2>
          </div>
          {campaign.appointmentOnly && (
            <p className="max-w-[40ch] text-[12.5px] leading-relaxed text-softgrey">
              Bespoke work is quoted individually. Share an idea, an heirloom or a budget and we will
              draw the first sketch.
            </p>
          )}
        </div>

        {campaign.appointmentOnly ? (
          <BespokePanel />
        ) : (
          <div className="mt-8">
            <ProductListing
              products={products}
              isLoading={isLoadingCatalog}
              rule={campaign.rule}
              searchParams={searchParams}
              onNavigate={onNavigate}
              collectionLinks={chapters.map((chapter) => ({
                slug: chapter.slug,
                label: chapter.shortName,
                active: chapter.slug === campaign.slug,
                href: `/collections/${chapter.slug}`,
              }))}
            />
          </div>
        )}
      </section>

      <AppointmentBand />

      <ChapterStrip
        chapters={chapters.filter((chapter) => chapter.slug !== campaign.slug).slice(0, 3)}
        onNavigate={onNavigate}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */

interface ChapterView extends CampaignMeta {
  name: string;
  description: string;
  startingPriceLabel: string;
  image: string;
  docId?: string;
  count: number;
}

function CampaignHero({
  campaign,
  image,
  count,
  startingPriceLabel,
  onNavigate,
  onEditCollection,
  docId,
}: {
  campaign: CampaignMeta;
  image: string;
  count: number;
  startingPriceLabel: string;
  onNavigate: (path: string) => void;
  onEditCollection?: (collectionId: string) => void;
  docId?: string;
}) {
  const reduced = useReducedMotion();

  return (
    <section className="relative isolate overflow-hidden bg-charcoal">
      <motion.img
        src={image}
        alt={campaign.imageAlt}
        fetchPriority="high"
        initial={reduced ? false : {scale: 1.05}}
        animate={{scale: 1}}
        transition={{duration: 1.8, ease: EASE}}
        className={`absolute inset-0 h-full w-full object-cover ${campaign.imagePosition}`}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-charcoal/88 via-charcoal/38 to-charcoal/20"
      />

      <div className="container-editorial relative z-10 flex min-h-[520px] flex-col justify-end pb-10 pt-[132px] sm:min-h-[600px] sm:pb-14">
        <nav aria-label="Breadcrumb" className="mb-auto flex items-center gap-2 text-[9.5px] tracking-[0.18em] uppercase text-ivory/55">
          <button type="button" onClick={() => onNavigate('/')} className="hover:text-ivory">
            Home
          </button>
          <span aria-hidden="true">/</span>
          <button type="button" onClick={() => onNavigate('/collections')} className="hover:text-ivory">
            Collections
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-ivory/85">{campaign.shortName}</span>
        </nav>

        <div className="max-w-[640px]">
          <p className="eyebrow text-champagne">{campaign.eyebrow}</p>
          <h1 className="display-lg mt-3 text-ivory">{campaign.headline}</h1>
          <p className="mt-4 max-w-[52ch] text-[13.5px] leading-relaxed text-ivory/75">{campaign.intro}</p>

          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            {!campaign.appointmentOnly && (
              <a href="#pieces" className="btn btn-solid-ivory btn-sm">
                Shop the chapter
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </a>
            )}
            <a
              href={BRAND.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-onimage btn-sm"
            >
              <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
              Book an appointment
            </a>
            <p className="font-mono text-[10px] tabular-nums tracking-[0.1em] text-ivory/55">
              {count > 0 ? `${count} pieces` : 'Quoted individually'} · {startingPriceLabel}
            </p>
          </div>
        </div>

        {onEditCollection && docId && (
          <button
            type="button"
            onClick={() => onEditCollection(docId)}
            className="absolute right-6 top-[140px] inline-flex h-8 items-center gap-1.5 bg-ivory/90 px-3 text-[10px] font-medium uppercase tracking-[0.12em] text-charcoal backdrop-blur-sm hover:bg-charcoal hover:text-ivory"
          >
            <Pencil className="h-3 w-3" strokeWidth={1.6} />
            Edit chapter
          </button>
        )}
      </div>
    </section>
  );
}

function BespokePanel() {
  const enquiry = `${BRAND.whatsappUrl}?text=${encodeURIComponent(
    'Assalam-o-Alaikum Ashraf Jewellers, I would like to enquire about a bespoke commission.'
  )}`;

  return (
    <div className="mt-8 grid gap-8 border border-hairline bg-pure p-6 sm:p-10 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-7">
        <ol className="divide-y divide-hairline border-y border-hairline">
          {[
            {title: 'Conversation', copy: 'Occasion, budget, and the pieces you already own — in person or over a call.'},
            {title: 'Drawing & quote', copy: 'Hand sketches, a weight estimate and a written price. Approve both before we begin.'},
            {title: 'Making', copy: 'Wax, casting, setting and finishing in our own workshop over three to five weeks.'},
            {title: 'Delivery', copy: 'Hallmarked, weighed in front of you, and delivered insured anywhere in Pakistan.'},
          ].map((step, index) => (
            <li key={step.title} className="grid grid-cols-[auto_1fr] gap-5 py-5">
              <span className="font-mono text-[10px] tabular-nums text-antique">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div>
                <p className="font-serif text-xl text-charcoal">{step.title}</p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-softgrey">{step.copy}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="lg:col-span-5">
        <p className="eyebrow text-antique">Start here</p>
        <h3 className="display-md mt-2">Tell us what you have in mind.</h3>
        <p className="mt-3 text-[12.5px] leading-relaxed text-softgrey">
          Send a photograph or a reference on WhatsApp, or book a sitting at the Shadman atelier.
          Consultations are complimentary and there is no obligation to commission.
        </p>
        <div className="mt-6 space-y-2.5">
          <a href={enquiry} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-block">
            Start a design enquiry
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </a>
          <a href={`tel:${BRAND.phoneTel}`} className="btn btn-outline btn-block">
            Call {BRAND.phoneDisplay}
          </a>
        </div>
        <p className="mt-4 text-[11px] leading-relaxed text-softgrey">
          {BRAND.hours}
          <br />
          {BRAND.address}
        </p>
      </div>
    </div>
  );
}

function AppointmentBand() {
  return (
    <section className="container-editorial pb-4 pt-6">
      <div className="flex flex-col items-start justify-between gap-5 border-y border-hairline py-8 sm:flex-row sm:items-center">
        <div>
          <p className="eyebrow text-antique">Private appointments</p>
          <p className="mt-2 max-w-[46ch] font-serif text-2xl leading-snug text-charcoal">
            See the pieces in daylight, at the Shadman atelier.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <a href={BRAND.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
            <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
            WhatsApp the atelier
          </a>
          <a href={BRAND.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
            Get directions
          </a>
        </div>
      </div>
    </section>
  );
}

function ChapterStrip({
  chapters,
  onNavigate,
}: {
  chapters: ChapterView[];
  onNavigate: (path: string) => void;
}) {
  if (chapters.length === 0) return null;
  return (
    <section className="container-editorial pb-12 pt-6">
      <div className="flex items-end justify-between gap-4 border-t border-hairline pt-6">
        <p className="eyebrow text-charcoal">Continue exploring</p>
        <button type="button" onClick={() => onNavigate('/collections')} className="link-line text-charcoal">
          All collections
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        </button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {chapters.map((chapter) => (
          <button
            key={chapter.slug}
            type="button"
            onClick={() => onNavigate(`/collections/${chapter.slug}`)}
            className="group text-left"
          >
            <div className="zoom-mask aspect-[4/5] w-full overflow-hidden bg-[#efece5]">
              <img
                src={chapter.image}
                alt={chapter.name}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="mt-3 flex items-center justify-between">
              <div>
                <p className="text-[9px] tracking-[0.2em] uppercase text-softgrey">{chapter.eyebrow}</p>
                <p className="mt-1 font-serif text-lg text-charcoal">{chapter.name}</p>
              </div>
              <ArrowUpRight className="h-4 w-4 text-softgrey transition-colors group-hover:text-antique" strokeWidth={1.5} />
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

function CollectionsIndex({
  chapters,
  onNavigate,
  onEditCollection,
}: {
  chapters: ChapterView[];
  onNavigate: (path: string) => void;
  onEditCollection?: (collectionId: string) => void;
}) {
  return (
    <div className="pb-10">
      <section className="container-editorial pt-28 sm:pt-32">
        <Reveal>
          <p className="eyebrow text-antique">The maison</p>
          <h1 className="display-lg mt-3 max-w-[20ch]">Seven chapters, one workshop.</h1>
          <p className="lede mt-5 max-w-[62ch]">
            Our catalogue is organised the way we actually work: by the kind of piece, the weight of
            the gold and the occasion it is made for. Every chapter is weighed, priced and finished in
            Lahore.
          </p>
        </Reveal>
      </section>

      <section className="container-editorial mt-12">
        <div className="grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {chapters.map((chapter, index) => (
            <Reveal key={chapter.slug} delay={Math.min(index, 4) * 0.06}>
              <div className="group">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => onNavigate(`/collections/${chapter.slug}`)}
                    aria-label={`Explore ${chapter.name}`}
                    className="zoom-mask relative block aspect-[3/4] w-full overflow-hidden bg-[#efece5]"
                  >
                    <img
                      src={chapter.image}
                      alt={chapter.name}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-charcoal/60 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    />
                    <span className="absolute inset-x-0 bottom-0 flex translate-y-3 items-center justify-between p-4 opacity-0 transition-all duration-500 ease-editorial group-hover:translate-y-0 group-hover:opacity-100">
                      <span className="text-[9.5px] font-medium tracking-[0.2em] uppercase text-ivory">
                        Explore chapter
                      </span>
                      <span className="flex h-8 w-8 items-center justify-center rounded-full border border-ivory/50 text-ivory">
                        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </span>
                    </span>
                  </button>

                  {onEditCollection && chapter.docId && (
                    <button
                      type="button"
                      onClick={() => onEditCollection(chapter.docId as string)}
                      aria-label={`Edit ${chapter.name}`}
                      className="absolute right-3 top-3 z-10 inline-flex h-8 items-center gap-1 bg-ivory/92 px-2.5 text-[10px] font-medium uppercase tracking-[0.12em] text-charcoal backdrop-blur-sm hover:bg-charcoal hover:text-ivory"
                    >
                      <Pencil className="h-3 w-3" strokeWidth={1.6} />
                      Edit
                    </button>
                  )}
                </div>

                <div className="mt-4">
                  <p className="text-[9px] tracking-[0.22em] uppercase text-softgrey">
                    {chapter.eyebrow} · {chapter.count > 0 ? `${chapter.count} pieces` : 'By commission'}
                  </p>
                  <h2 className="mt-1.5 font-serif text-2xl text-charcoal">{chapter.name}</h2>
                  <p className="mt-1.5 line-clamp-2 max-w-[40ch] text-[12px] leading-relaxed text-softgrey">
                    {chapter.description}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate(`/collections/${chapter.slug}`)}
                    className="link-line mt-4 text-charcoal"
                  >
                    View chapter
                    <ArrowLeft className="h-3 w-3 rotate-180" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <div className="mt-16">
        <AppointmentBand />
      </div>
    </div>
  );
}

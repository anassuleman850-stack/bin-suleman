import {EDITORIAL} from './images';
import type {Product, ProductCategory} from '../types/jewellery';

export type CollectionRule =
  | 'gold'
  | 'bridal'
  | 'diamond'
  | 'signature'
  | 'heritage'
  | 'everyday'
  | 'bespoke';

export interface LookbookFrame {
  src: string;
  caption: string;
}

export interface CampaignMeta {
  slug: string;
  name: string;
  shortName: string;
  eyebrow: string;
  headline: string;
  intro: string;
  story: string[];
  image: string;
  imageAlt: string;
  imagePosition: string;
  startingPriceLabel: string;
  displayOrder: number;
  rule: CollectionRule;
  /** Appointment-led chapters hide the grid and lead with a consultation. */
  appointmentOnly?: boolean;
  lookbook: LookbookFrame[];
}

/**
 * Collection architecture (Phase 5).
 *
 * Products keep their canonical `collectionSlug` of gold | bridal | diamond, so
 * nothing about the Firestore schema or security rules changes. Editorial
 * chapters describe *how the maison presents the catalogue*, and membership is
 * derived from attributes the admin already edits (featured flag, weight,
 * purity, finish). Firestore collection documents can still override names,
 * descriptions, imagery and ordering through the existing admin editor.
 */
export const CAMPAIGNS: CampaignMeta[] = [
  {
    slug: 'signature',
    name: 'Signature Collection',
    shortName: 'Signature',
    eyebrow: 'Chapter I',
    headline: 'The pieces we would keep for ourselves.',
    intro: 'A short edit of 22K gold chosen piece by piece — the forms we return to, year after year.',
    story: [
      'The Signature edit is what we would set aside if the workshop closed tomorrow. Collars with weight in the hand, jhumkas that move when you turn, bangles whose engraving is cut rather than cast.',
      'Nothing here is trend-led. These are the pieces our clients wear to weddings, to work and to their daughters\u2019 weddings — so we make them slowly, and only a few of each.',
    ],
    image: EDITORIAL.signature,
    imageAlt: 'Sculptural 22K gold collar necklace on a model',
    imagePosition: 'object-[58%_center]',
    startingPriceLabel: 'From PKR 145,000',
    displayOrder: 1,
    rule: 'signature',
    lookbook: [
      {src: EDITORIAL.hero, caption: 'The Noor collar, worn'},
      {src: EDITORIAL.craft, caption: 'Hand-pierced filigree'},
      {src: EDITORIAL.everyday, caption: 'Layered chains in daylight'},
    ],
  },
  {
    slug: 'bridal',
    name: 'Bridal Collection',
    shortName: 'Bridal',
    eyebrow: 'Chapter II',
    headline: 'For the day everything changes.',
    intro: 'Sets composed around the bride — weight, stones and finish agreed before a single gram is cut.',
    story: [
      'A bridal set is a negotiation between what a family has, what a bride wants to wear and what the gold will carry. We begin with the weight you are comfortable with, then draw within it.',
      'Kundan, polki and jadau work is set by hand in our own workshop, which is why a set takes three to four weeks rather than three days. Fittings are private, and by appointment.',
    ],
    image: EDITORIAL.bridal,
    imageAlt: 'Bride wearing an heirloom 22K gold and polki bridal set',
    imagePosition: 'object-[62%_center]',
    startingPriceLabel: 'Price on request',
    displayOrder: 2,
    rule: 'bridal',
    lookbook: [
      {src: EDITORIAL.bridalFlatlay, caption: 'A complete polki set'},
      {src: EDITORIAL.heritage, caption: 'Kundan and pearl detail'},
      {src: EDITORIAL.bridal, caption: 'Fitting at the atelier'},
    ],
  },
  {
    slug: 'diamond',
    name: 'Diamond Collection',
    shortName: 'Diamond',
    eyebrow: 'Chapter III',
    headline: 'Brilliance, kept quiet.',
    intro: 'Certified natural stones in 18K white and yellow gold — set low, worn daily.',
    story: [
      'We buy stones by hand and by certificate, never by reputation. Each diamond above a quarter carat arrives with its grading report, and we will read it with you before anything is set.',
      'The settings are deliberately restrained: pavé that follows the finger, studs that sit close to the lobe, a rivière that lies flat. Brilliance, without noise.',
    ],
    image: EDITORIAL.diamond,
    imageAlt: 'Diamond rivière necklace and studs worn with cream silk',
    imagePosition: 'object-[55%_center]',
    startingPriceLabel: 'From PKR 265,000',
    displayOrder: 3,
    rule: 'diamond',
    lookbook: [
      {src: EDITORIAL.diamondRing, caption: 'Aurora solitaire, 1.04ct'},
      {src: EDITORIAL.diamond, caption: 'The rivière, worn'},
      {src: EDITORIAL.craft, caption: 'Setting by hand'},
    ],
  },
  {
    slug: 'gold',
    name: 'Gold Jewellery',
    shortName: 'Gold',
    eyebrow: 'The gold room',
    headline: 'Gold, by weight and by hand.',
    intro: '916 hallmarked 22K, priced on the day\u2019s rate and weighed in front of you.',
    story: [
      'Gold is the oldest part of the business and still the simplest: rate, weight, making charges. We publish all three, on every piece, and the scale stays on the counter.',
      'From a six-gram stacking ring to a forty-gram kada, the workshop finishes each piece by hand — filed, polished and stamped in front of you before it is boxed.',
    ],
    image: EDITORIAL.legacyGold,
    imageAlt: '22K gold rings, chain and bangle on an ivory surface',
    imagePosition: 'object-center',
    startingPriceLabel: 'From PKR 145,000',
    displayOrder: 4,
    rule: 'gold',
    lookbook: [
      {src: EDITORIAL.rings, caption: 'Rings, three weights'},
      {src: EDITORIAL.bangles, caption: 'Engraved kadas'},
      {src: EDITORIAL.necklaceBust, caption: 'The collar on a bust'},
    ],
  },
  {
    slug: 'heritage',
    name: 'Heritage Collection',
    shortName: 'Heritage',
    eyebrow: 'Chapter IV',
    headline: 'Heirlooms, made again.',
    intro: 'Kundan, jadau and antique gold finishes drawn from the Punjab\u2019s own archive.',
    story: [
      'Heritage pieces begin with a reference — a grandmother\u2019s jhumka, a photograph, a temple carving — and end with a new object that carries the same weight and intention.',
      'We work in antique-finished 22K, setting uncut stones in gold foil as it was done a century ago, then ageing the surface so it sits beside the original without pretending to be it.',
    ],
    image: EDITORIAL.heritage,
    imageAlt: 'Antique gold kundan choker with ruby, emerald and pearl drops',
    imagePosition: 'object-center',
    startingPriceLabel: 'From PKR 480,000',
    displayOrder: 5,
    rule: 'heritage',
    lookbook: [
      {src: EDITORIAL.heritage, caption: 'Kundan choker, antique finish'},
      {src: EDITORIAL.jhumkas, caption: 'Filigree jhumkas'},
      {src: EDITORIAL.bespoke, caption: 'Foiling by hand'},
    ],
  },
  {
    slug: 'everyday',
    name: 'Everyday Elegance',
    shortName: 'Everyday',
    eyebrow: 'Chapter V',
    headline: 'Gold you never take off.',
    intro: 'Light weights, soft finishes, and clasps that survive a working week.',
    story: [
      'Most jewellery is bought for an occasion and worn twice. This chapter is the opposite: six-gram hoops, rope chains, rings that stack and a cuff that survives a keyboard.',
      'Everything is still 22K and still hallmarked — we simply take the weight out of the form rather than the standard out of the gold.',
    ],
    image: EDITORIAL.everyday,
    imageAlt: 'Delicate everyday gold chain, hoops and stacking ring',
    imagePosition: 'object-center',
    startingPriceLabel: 'From PKR 68,000',
    displayOrder: 6,
    rule: 'everyday',
    lookbook: [
      {src: EDITORIAL.everyday, caption: 'Everyday layers'},
      {src: EDITORIAL.socialThree, caption: 'The twisted hoop'},
      {src: EDITORIAL.rings, caption: 'Stacking weights'},
    ],
  },
  {
    slug: 'bespoke',
    name: 'Bespoke Commissions',
    shortName: 'Bespoke',
    eyebrow: 'The atelier',
    headline: 'Made for one person only.',
    intro: 'A drawing, a weight estimate and a price — all agreed before the first cut is made.',
    story: [
      'Bring a photograph, an heirloom to be reset, or simply an idea. We draw it, weigh it and quote it in writing, then make it in our own workshop over three to five weeks.',
      'You will see the wax, the casting and the setting as they happen. Nothing is outsourced, and nothing leaves the atelier without being stamped and weighed in front of you.',
    ],
    image: EDITORIAL.bespoke,
    imageAlt: 'Goldsmith shaping a bespoke commission on the workbench',
    imagePosition: 'object-center',
    startingPriceLabel: 'By commission',
    displayOrder: 7,
    rule: 'bespoke',
    appointmentOnly: true,
    lookbook: [
      {src: EDITORIAL.bespoke, caption: 'At the bench'},
      {src: EDITORIAL.craft, caption: 'Filigree in progress'},
      {src: EDITORIAL.storeDetail, caption: 'The commission drawer'},
    ],
  },
];

export const CAMPAIGN_BY_SLUG: Record<string, CampaignMeta> = Object.fromEntries(
  CAMPAIGNS.map((campaign) => [campaign.slug, campaign])
);

export function getCampaign(slug?: string): CampaignMeta | null {
  if (!slug) return null;
  return CAMPAIGN_BY_SLUG[slug] ?? null;
}

const MIN_HERITAGE_WEIGHT = 25;
const MAX_EVERYDAY_WEIGHT = 12;

/** Membership rules — derived from attributes the admin already controls. */
export function productInCollection(product: Product, rule: CollectionRule): boolean {
  switch (rule) {
    case 'gold':
      return product.collectionSlug === 'gold';
    case 'bridal':
      return product.collectionSlug === 'bridal';
    case 'diamond':
      return product.collectionSlug === 'diamond';
    case 'signature':
      return product.isFeatured && product.collectionSlug !== 'bridal';
    case 'heritage':
      return product.collectionSlug === 'bridal' && product.weightGrams >= MIN_HERITAGE_WEIGHT;
    case 'everyday':
      return product.collectionSlug === 'gold' && product.weightGrams <= MAX_EVERYDAY_WEIGHT;
    case 'bespoke':
    default:
      return false;
  }
}

export interface CategoryMeta {
  slug: ProductCategory;
  label: string;
  blurb: string;
}

export const CATEGORY_META: CategoryMeta[] = [
  {slug: 'rings', label: 'Gold Rings', blurb: 'Bands, solitaires and signets'},
  {slug: 'bangles', label: 'Gold Bangles', blurb: 'Kadas, pairs and engraved cuffs'},
  {slug: 'necklaces', label: 'Necklaces', blurb: 'Collars, chains and rani haars'},
  {slug: 'earrings', label: 'Earrings', blurb: 'Jhumkas, studs and drops'},
  {slug: 'bracelets', label: 'Bracelets', blurb: 'Cuffs, tennis lines and ropes'},
  {slug: 'bridal-sets', label: 'Bridal Sets', blurb: 'Complete sets by commission'},
];

export const CATEGORY_LABEL: Record<ProductCategory, string> = Object.fromEntries(
  CATEGORY_META.map((category) => [category.slug, category.label])
) as Record<ProductCategory, string>;

export function getCategoryMeta(slug?: string): CategoryMeta | null {
  if (!slug) return null;
  return CATEGORY_META.find((category) => category.slug === slug) ?? null;
}

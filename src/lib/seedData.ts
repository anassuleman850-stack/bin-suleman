import type {CollectionItem, Coupon, Product, StoreSettings} from '../types/jewellery';
import {EDITORIAL} from './images';

/* ------------------------------------------------------------------ *
 * Image aliases kept for the business profile and legacy Firestore data
 * ------------------------------------------------------------------ */
export const IMG_HERO = EDITORIAL.hero;
export const IMG_GOLD = EDITORIAL.legacyGold;
export const IMG_BRIDAL = EDITORIAL.bridal;
export const IMG_DIAMOND = EDITORIAL.diamond;
export const IMG_CRAFT = EDITORIAL.craft;
export const IMG_LIFESTYLE = EDITORIAL.lifestyle;

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  rate24k: 24500,
  rate22k: 22450,
  rate21k: 21430,
  rate18k: 18375,
  currency: 'PKR',
  rateSourceNote: 'Admin Atelier Rate · Updated manually by Ashraf Jewellers',
  defaultMakingPerGram: 2800,
  shippingThreshold: 250000,
  standardShippingFee: 2500,
  codEnabled: true,
  bankTransferEnabled: true,
  bankAccountDetails: 'Ashraf Jewellers (Pvt) Ltd · Meezan Bank · IBAN PK42MEZN0002840104921844',
  jazzCashEnabled: true,
  jazzCashAccount: 'JazzCash Merchant · 0322-5071111 (Ashraf Jewellers)',
  easypaisaEnabled: true,
  easypaisaAccount: 'Easypaisa Merchant · 0322-5071111 (Ashraf Jewellers)',
  cardGatewayEnabled: true,
  heroWordmark: 'ashraf.',
  heroTagline: 'ASHRAF JEWELLERS',
  heroSubtitle: 'A Legacy of Elegance. A Symbol of Excellence.',
  heroImage: EDITORIAL.hero,
  featureQuote:
    'THE ART OF FINE JEWELLERY THAT INSPIRES CONFIDENCE AND CELEBRATES EVERY PRECIOUS MOMENT.',
  featureCraftImage: EDITORIAL.craft,
  featureLifestyleImage: EDITORIAL.bespoke,
};

/**
 * Presentation chapters. `gold`, `bridal` and `diamond` are the canonical
 * product-bearing collections referenced by `products.collectionSlug`; the rest
 * are editorial chapters whose membership is derived (see `lib/collections.ts`).
 */
export const DEFAULT_COLLECTIONS: CollectionItem[] = [
  {
    id: 'signature',
    slug: 'signature',
    name: 'Signature Collection',
    subtitle: 'The edit we keep for ourselves',
    description: 'A short edit of 22K gold chosen piece by piece — collars, jhumkas and bangles.',
    startingPriceLabel: 'From PKR 145,000',
    imageUrl: EDITORIAL.signature,
    displayOrder: 1,
    isFeatured: true,
  },
  {
    id: 'bridal',
    slug: 'bridal',
    name: 'Bridal Collection',
    subtitle: 'Heirlooms by commission',
    description: 'Kundan, polki and jadau bridal sets, composed around the bride and set by hand.',
    startingPriceLabel: 'Price on request',
    imageUrl: EDITORIAL.bridal,
    displayOrder: 2,
    isFeatured: true,
  },
  {
    id: 'diamond',
    slug: 'diamond',
    name: 'Diamond Collection',
    subtitle: 'Certified 18K stones',
    description: 'Certified natural diamonds in restrained 18K settings, made to be worn daily.',
    startingPriceLabel: 'From PKR 265,000',
    imageUrl: EDITORIAL.diamond,
    displayOrder: 3,
    isFeatured: true,
  },
  {
    id: 'gold',
    slug: 'gold',
    name: 'Gold Jewellery',
    subtitle: '22K, priced by the gram',
    description: '916 hallmarked gold across rings, bangles, necklaces and earrings.',
    startingPriceLabel: 'From PKR 68,000',
    imageUrl: EDITORIAL.legacyGold,
    displayOrder: 4,
    isFeatured: true,
  },
  {
    id: 'heritage',
    slug: 'heritage',
    name: 'Heritage Collection',
    subtitle: 'Kundan, jadau, antique finish',
    description: 'Heirloom forms drawn from the Punjab archive, made again with uncut stones.',
    startingPriceLabel: 'From PKR 480,000',
    imageUrl: EDITORIAL.heritage,
    displayOrder: 5,
    isFeatured: false,
  },
  {
    id: 'everyday',
    slug: 'everyday',
    name: 'Everyday Elegance',
    subtitle: 'Light gold, worn daily',
    description: 'Six-gram hoops, rope chains and stacking rings — gold you never take off.',
    startingPriceLabel: 'From PKR 68,000',
    imageUrl: EDITORIAL.everyday,
    displayOrder: 6,
    isFeatured: false,
  },
  {
    id: 'bespoke',
    slug: 'bespoke',
    name: 'Bespoke Commissions',
    subtitle: 'Made for one person only',
    description: 'A drawing, a weight estimate and a written price before the first cut is made.',
    startingPriceLabel: 'By commission',
    imageUrl: EDITORIAL.bespoke,
    displayOrder: 7,
    isFeatured: false,
  },
];

type SeedProduct = Omit<
  Product,
  | 'makingChargeType'
  | 'makingChargeValue'
  | 'stoneCharge'
  | 'priceOnRequest'
  | 'fixedPriceOverride'
  | 'stockCount'
  | 'craftsmanship'
  | 'finish'
  | 'hallmark'
  | 'isFeatured'
> & {
  isFeatured?: boolean;
  making?: number;
  makingType?: Product['makingChargeType'];
  stone?: number;
  onRequest?: boolean;
  stock?: number;
  craftsmanship?: string;
  finish?: string;
  hallmark?: string;
  reviews?: Product['reviews'];
  ratingAverage?: number;
  ratingCount?: number;
};

function makeProduct(seed: SeedProduct): Product {
  const {making, makingType, stone, onRequest, stock, craftsmanship, finish, hallmark, ...rest} = seed;
  const makingValue =
    making ??
    (rest.collectionSlug === 'bridal' ? 3400 : rest.collectionSlug === 'diamond' ? 2600 : 2800);

  return {
    makingChargeType: makingType ?? 'per_gram',
    makingChargeValue: makingValue,
    stoneCharge: stone ?? 0,
    priceOnRequest: onRequest ?? false,
    fixedPriceOverride: 0,
    stockCount: stock ?? (rest.availability === 'in_stock' ? 3 : 0),
    craftsmanship: craftsmanship ?? 'Hand-finished',
    finish: finish ?? 'Brushed champagne gold',
    hallmark: hallmark ?? (rest.collectionSlug === 'diamond' ? '18K 750 Certified' : '22K 916 Certified'),
    ...rest,
    isFeatured: rest.isFeatured ?? false,
  };
}

/**
 * Demo catalogue — 26 pieces across the three canonical collections.
 * These are shown immediately when Firestore is empty, and can be imported
 * into an existing catalogue from the admin dashboard.
 */
export const DEFAULT_PRODUCTS: Product[] = [
  /* ----------------------------- Gold ----------------------------- */
  makeProduct({
    id: 'prod-noor-collar',
    sku: 'AJ-GLD-101',
    name: 'Noor Sculptural Collar Necklace',
    slug: 'noor-sculptural-collar-necklace',
    collectionSlug: 'gold',
    category: 'necklaces',
    purity: '22K',
    weightGrams: 24.5,
    availability: 'in_stock',
    images: [EDITORIAL.necklaceBust, EDITORIAL.hero],
    isFeatured: true,
    description:
      'Hand-forged 22K brushed yellow gold architectural collar engineered to drape along the collarbone, finished with a concealed bayonet clasp and a satin interior so it sits without catching.',
    craftsmanship: 'Hand-forged satin finish',
    finish: 'Brushed champagne gold',
    ratingAverage: 4.9,
    ratingCount: 14,
  }),
  makeProduct({
    id: 'prod-filigree-bangles',
    sku: 'AJ-GLD-104',
    name: 'Filigree Heritage Bangles',
    slug: 'filigree-heritage-bangles',
    collectionSlug: 'gold',
    category: 'bangles',
    purity: '22K',
    weightGrams: 34.6,
    availability: 'in_stock',
    images: [EDITORIAL.bangles, EDITORIAL.craft],
    isFeatured: true,
    description:
      'A pair of hand-pierced 22K bangles with a repeating jali motif, made in our own workshop and finished with a soft matte interior so the pair slips on easily.',
    craftsmanship: 'Hand-pierced jali',
    finish: 'Matte antique gold',
    ratingAverage: 4.8,
    ratingCount: 9,
  }),
  makeProduct({
    id: 'prod-layered-medallion',
    sku: 'AJ-GLD-115',
    name: 'Layered Medallion Chains',
    slug: 'layered-medallion-chains',
    collectionSlug: 'gold',
    category: 'necklaces',
    purity: '22K',
    weightGrams: 16.2,
    availability: 'in_stock',
    images: [EDITORIAL.socialFour, EDITORIAL.everyday],
    description:
      'Two 22K rope chains joined at a hand-cut medallion, designed to sit at slightly different lengths so both read at once without tangling.',
    craftsmanship: 'Rope chain, hand-cut pendant',
    finish: 'High-polish gold',
  }),
  makeProduct({
    id: 'prod-rukhsana-jhumkas',
    sku: 'AJ-GLD-118',
    name: 'Rukhsana Filigree Jhumkas',
    slug: 'rukhsana-filigree-jhumkas',
    collectionSlug: 'gold',
    category: 'earrings',
    purity: '22K',
    weightGrams: 14.8,
    availability: 'in_stock',
    images: [EDITORIAL.jhumkas, EDITORIAL.lifestyle],
    isFeatured: true,
    description:
      'Traditional dome jhumkas in 22K gold with a filigree body, granulated edge and freshwater pearl drops, balanced so they move without pulling the lobe.',
    craftsmanship: 'Granulation & filigree',
    finish: 'High-polish gold',
    ratingAverage: 4.7,
    ratingCount: 21,
  }),
  makeProduct({
    id: 'prod-arooj-hoops',
    sku: 'AJ-GLD-121',
    name: 'Arooj Twisted Hoops',
    slug: 'arooj-twisted-hoops',
    collectionSlug: 'gold',
    category: 'earrings',
    purity: '22K',
    weightGrams: 6.2,
    availability: 'in_stock',
    images: [EDITORIAL.everyday, EDITORIAL.socialThree],
    description:
      'Everyday 22K hoops with a twisted rope profile and a hinged snap closure — light enough for a working week, solid enough to keep on.',
    craftsmanship: 'Hand-twisted profile',
    finish: 'Satin gold',
  }),
  makeProduct({
    id: 'prod-sana-rope-bracelet',
    sku: 'AJ-GLD-124',
    name: 'Sana Rope Chain Bracelet',
    slug: 'sana-rope-chain-bracelet',
    collectionSlug: 'gold',
    category: 'bracelets',
    purity: '18K',
    weightGrams: 5.6,
    availability: 'in_stock',
    images: [EDITORIAL.craft, EDITORIAL.everyday],
    description:
      'An 18K rope bracelet sized for stacking, finished with a lobster clasp and a small extension ring so it can be worn tight or loose.',
    craftsmanship: 'Rope chain, hand-finished clasp',
    finish: 'High-polish gold',
    hallmark: '18K 750 Certified',
  }),
  makeProduct({
    id: 'prod-hamza-signet',
    sku: 'AJ-GLD-127',
    name: 'Hamza Sculpted Signet Ring',
    slug: 'hamza-sculpted-signet-ring',
    collectionSlug: 'gold',
    category: 'rings',
    purity: '21K',
    weightGrams: 11.3,
    availability: 'in_stock',
    images: [EDITORIAL.rings, EDITORIAL.signature],
    description:
      'A low-domed 21K signet with a flat table left blank for engraving — a modern reading of a form that has been worn in this market for a century.',
    craftsmanship: 'Cast and hand-filed',
    finish: 'Brushed gold',
    hallmark: '21K 875 Certified',
  }),
  makeProduct({
    id: 'prod-alina-stacking',
    sku: 'AJ-GLD-130',
    name: 'Alina Stacking Ring Trio',
    slug: 'alina-stacking-ring-trio',
    collectionSlug: 'gold',
    category: 'rings',
    purity: '22K',
    weightGrams: 7.8,
    availability: 'in_stock',
    images: [EDITORIAL.rings, EDITORIAL.everyday],
    description:
      'Three slim 22K rings — plain, twisted and granulated — designed to be worn together or split across hands without looking mismatched.',
    craftsmanship: 'Hand-twisted & granulated',
    finish: 'Mixed satin and polish',
  }),
  makeProduct({
    id: 'prod-farah-cuff',
    sku: 'AJ-GLD-133',
    name: 'Farah Woven Cuff',
    slug: 'farah-woven-cuff',
    collectionSlug: 'gold',
    category: 'bracelets',
    purity: '22K',
    weightGrams: 18.9,
    availability: 'in_stock',
    images: [EDITORIAL.craft, EDITORIAL.signature],
    description:
      'An open 22K cuff built from three woven strands, with a brushed outer face and a polished interior so it slides on without a clasp.',
    craftsmanship: 'Woven strand construction',
    finish: 'Brushed outer, polished inner',
  }),
  makeProduct({
    id: 'prod-nargis-band',
    sku: 'AJ-GLD-136',
    name: 'Nargis Wide Band Ring',
    slug: 'nargis-wide-band-ring',
    collectionSlug: 'gold',
    category: 'rings',
    purity: '22K',
    weightGrams: 6.4,
    availability: 'in_stock',
    images: [EDITORIAL.rings, EDITORIAL.bangles],
    isFeatured: true,
    description:
      'A wide flat 22K band with a softly rounded edge, polished to a mirror on the face and left matte at the sides so it stacks cleanly.',
    craftsmanship: 'Hand-polished band',
    finish: 'Mirror face, matte sides',
  }),
  makeProduct({
    id: 'prod-zainab-kadas',
    sku: 'AJ-GLD-139',
    name: 'Zainab Engraved Kadas',
    slug: 'zainab-engraved-kadas',
    collectionSlug: 'gold',
    category: 'bangles',
    purity: '22K',
    weightGrams: 41.2,
    availability: 'made_to_order',
    images: [EDITORIAL.bangles, EDITORIAL.necklaceBust],
    description:
      'A pair of heavyweight 22K kadas with a deep hand-engraved vine pattern and a hinged clasp, made to order in your size over two to three weeks.',
    craftsmanship: 'Hand-engraved vine pattern',
    finish: 'High-polish gold',
    ratingAverage: 4.9,
    ratingCount: 6,
  }),

  makeProduct({
    id: 'prod-rida-link-bracelet',
    sku: 'AJ-GLD-142',
    name: 'Rida Flat Link Bracelet',
    slug: 'rida-flat-link-bracelet',
    collectionSlug: 'gold',
    category: 'bracelets',
    purity: '22K',
    weightGrams: 9.2,
    availability: 'in_stock',
    images: [EDITORIAL.craft, EDITORIAL.rings],
    description:
      'A flat 22K link bracelet with hand-finished edges and a fold-over clasp, weighted so it sits still on the wrist rather than sliding under a sleeve.',
    craftsmanship: 'Flat link, fold-over clasp',
    finish: 'Satin gold',
  }),

  /* ---------------------------- Bridal ---------------------------- */
  makeProduct({
    id: 'prod-mehr-bridal-set',
    sku: 'AJ-BRD-201',
    name: 'Mehr Heirloom Bridal Set',
    slug: 'mehr-heirloom-bridal-set',
    collectionSlug: 'bridal',
    category: 'bridal-sets',
    purity: '22K',
    weightGrams: 68.4,
    availability: 'made_to_order',
    onRequest: true,
    stone: 48000,
    images: [EDITORIAL.bridalFlatlay, EDITORIAL.bridal],
    isFeatured: true,
    description:
      'A complete bridal set — choker, matching jhumkas and tikka — in 22K gold with hand-pierced filigree, uncut polki accents and freshwater pearl drops, made to commission.',
    craftsmanship: 'Kundan, polki & filigree',
    finish: 'Antique 22K gold',
    ratingAverage: 5,
    ratingCount: 8,
  }),
  makeProduct({
    id: 'prod-gul-bano-choker',
    sku: 'AJ-BRD-204',
    name: 'Gul Bano Polki Choker',
    slug: 'gul-bano-polki-choker',
    collectionSlug: 'bridal',
    category: 'necklaces',
    purity: '22K',
    weightGrams: 42.6,
    stone: 120000,
    availability: 'in_stock',
    images: [EDITORIAL.heritage, EDITORIAL.bridal],
    description:
      'A kundan choker set with uncut polki in gold foil, finished with ruby and emerald accents and a soft velvet backing for all-day wear.',
    craftsmanship: 'Kundan setting in gold foil',
    finish: 'Antique 22K gold',
  }),
  makeProduct({
    id: 'prod-shabnam-jhumkas',
    sku: 'AJ-BRD-207',
    name: 'Shabnam Polki Jhumkas',
    slug: 'shabnam-polki-jhumkas',
    collectionSlug: 'bridal',
    category: 'earrings',
    purity: '22K',
    weightGrams: 22.4,
    stone: 65000,
    availability: 'in_stock',
    images: [EDITORIAL.jhumkas, EDITORIAL.heritage],
    description:
      'Bridal jhumkas with a polki-set dome, pearl fringe and a supporting post at the back so the weight is carried by the ear rather than the lobe.',
    craftsmanship: 'Polki set, pearl fringe',
    finish: 'Antique 22K gold',
  }),
  makeProduct({
    id: 'prod-zohra-kadas',
    sku: 'AJ-BRD-210',
    name: 'Zohra Kada Bangles',
    slug: 'zohra-kada-bangles',
    collectionSlug: 'bridal',
    category: 'bangles',
    purity: '22K',
    weightGrams: 52.8,
    availability: 'made_to_order',
    images: [EDITORIAL.bangles, EDITORIAL.heritage],
    description:
      'A set of four 22K bridal kadas with alternating engraved and polki-set panels, sized to the bride and delivered in a fitted case.',
    craftsmanship: 'Engraved & polki panels',
    finish: 'Antique 22K gold',
  }),
  makeProduct({
    id: 'prod-bano-rani-haar',
    sku: 'AJ-BRD-213',
    name: 'Bano Pearl Rani Haar',
    slug: 'bano-pearl-rani-haar',
    collectionSlug: 'bridal',
    category: 'necklaces',
    purity: '22K',
    weightGrams: 31.2,
    stone: 42000,
    availability: 'in_stock',
    images: [EDITORIAL.heritage, EDITORIAL.bridalFlatlay],
    description:
      'A long rani haar in 22K antique gold with graduating freshwater pearls and a central polki medallion, designed to be worn under or over the dupatta.',
    craftsmanship: 'Strung pearls, polki medallion',
    finish: 'Antique 22K gold',
  }),
  makeProduct({
    id: 'prod-naseem-pair',
    sku: 'AJ-BRD-216',
    name: 'Naseem Antique Bangle Pair',
    slug: 'naseem-antique-bangle-pair',
    collectionSlug: 'bridal',
    category: 'bangles',
    purity: '22K',
    weightGrams: 28.6,
    availability: 'in_stock',
    images: [EDITORIAL.craft, EDITORIAL.heritage],
    description:
      'A pair of antique-finished 22K bangles with deep granulation and a blackened recess, made to sit beside older family pieces without looking new.',
    craftsmanship: 'Granulated, antiqued surface',
    finish: 'Blackened antique gold',
  }),
  makeProduct({
    id: 'prod-sultana-set',
    sku: 'AJ-BRD-219',
    name: 'Sultana Nizami Bridal Set',
    slug: 'sultana-nizami-bridal-set',
    collectionSlug: 'bridal',
    category: 'bridal-sets',
    purity: '22K',
    weightGrams: 84.2,
    availability: 'made_to_order',
    onRequest: true,
    stone: 185000,
    images: [EDITORIAL.bridal, EDITORIAL.bridalFlatlay],
    description:
      'Our heaviest commission: a Nizami-inspired bridal set with a layered rani haar, choker, jhumkas, tikka and kadas, taking four to six weeks to complete.',
    craftsmanship: 'Full Nizami suite, hand-set',
    finish: 'Antique 22K gold',
  }),
  makeProduct({
    id: 'prod-rani-choker-set',
    sku: 'AJ-BRD-222',
    name: 'Rani Choker & Tikka Set',
    slug: 'rani-choker-tikka-set',
    collectionSlug: 'bridal',
    category: 'bridal-sets',
    purity: '22K',
    weightGrams: 46.8,
    stone: 78000,
    availability: 'in_stock',
    images: [EDITORIAL.bridalFlatlay, EDITORIAL.heritage],
    description:
      'A lighter bridal pairing — polki choker with a matching tikka — for the bride who wants presence without a full suite on the neck.',
    craftsmanship: 'Polki set, hand-strung',
    finish: 'Antique 22K gold',
  }),

  /* ---------------------------- Diamond --------------------------- */
  makeProduct({
    id: 'prod-aurora-solitaire',
    sku: 'AJ-DMD-301',
    name: 'Aurora Solitaire Ring',
    slug: 'aurora-solitaire-ring',
    collectionSlug: 'diamond',
    category: 'rings',
    purity: 'Diamond-18K',
    weightGrams: 4.2,
    stone: 480000,
    making: 42000,
    makingType: 'fixed',
    availability: 'in_stock',
    images: [EDITORIAL.diamondRing, EDITORIAL.diamond],
    isFeatured: true,
    description:
      'A 1.04ct brilliant-cut solitaire in a low six-claw 18K white gold setting, supplied with its grading report and sized to your finger before delivery.',
    craftsmanship: 'Six-claw solitaire setting',
    finish: '18K white gold, high polish',
    hallmark: '18K 750 Certified',
    ratingAverage: 5,
    ratingCount: 11,
  }),
  makeProduct({
    id: 'prod-eclat-riviere',
    sku: 'AJ-DMD-304',
    name: 'Éclat Rivière Necklace',
    slug: 'eclat-riviere-necklace',
    collectionSlug: 'diamond',
    category: 'necklaces',
    purity: 'Diamond-18K',
    weightGrams: 18.6,
    stone: 780000,
    making: 96000,
    makingType: 'fixed',
    availability: 'made_to_order',
    onRequest: true,
    images: [EDITORIAL.diamond, EDITORIAL.necklaceBust],
    description:
      'A graduated rivière of certified brilliants in 18K white gold, set low so the necklace lies flat at the collarbone. Made to order with a full stone schedule.',
    craftsmanship: 'Graduated rivière setting',
    finish: '18K white gold',
    hallmark: '18K 750 Certified',
  }),
  makeProduct({
    id: 'prod-halo-studs',
    sku: 'AJ-DMD-307',
    name: 'Halo Diamond Studs',
    slug: 'halo-diamond-studs',
    collectionSlug: 'diamond',
    category: 'earrings',
    purity: 'Diamond-18K',
    weightGrams: 3.8,
    stone: 220000,
    making: 28000,
    makingType: 'fixed',
    availability: 'in_stock',
    images: [EDITORIAL.diamond, EDITORIAL.diamondRing],
    isFeatured: true,
    description:
      'Half-carat centre stones circled by a fine halo and set in 18K white gold, with a screw-back fitting so they sit close to the lobe.',
    craftsmanship: 'Halo setting, screw-back',
    finish: '18K white gold',
    hallmark: '18K 750 Certified',
    ratingAverage: 4.8,
    ratingCount: 17,
  }),
  makeProduct({
    id: 'prod-fine-line-bangle',
    sku: 'AJ-DMD-310',
    name: 'Fine Line Diamond Bangle',
    slug: 'fine-line-diamond-bangle',
    collectionSlug: 'diamond',
    category: 'bangles',
    purity: 'Diamond-18K',
    weightGrams: 12.4,
    stone: 340000,
    making: 46000,
    makingType: 'fixed',
    availability: 'out_of_stock',
    images: [EDITORIAL.diamond, EDITORIAL.bangles],
    description:
      'A single 18K bangle with a continuous line of pavé-set brilliants and a hidden box clasp — the piece our clients wear on the same wrist every day.',
    craftsmanship: 'Pavé line, hidden clasp',
    finish: '18K white gold',
    hallmark: '18K 750 Certified',
  }),
  makeProduct({
    id: 'prod-marquise-drops',
    sku: 'AJ-DMD-313',
    name: 'Marquise Drop Earrings',
    slug: 'marquise-drop-earrings',
    collectionSlug: 'diamond',
    category: 'earrings',
    purity: 'Diamond-18K',
    weightGrams: 5.1,
    stone: 295000,
    making: 32000,
    makingType: 'fixed',
    availability: 'in_stock',
    images: [EDITORIAL.diamond, EDITORIAL.jhumkas],
    description:
      'Marquise-cut diamonds suspended from a slim 18K bar, articulated so the stones catch light as you turn rather than sitting flat.',
    craftsmanship: 'Articulated drop setting',
    finish: '18K white gold',
    hallmark: '18K 750 Certified',
  }),
  makeProduct({
    id: 'prod-pave-tennis',
    sku: 'AJ-DMD-316',
    name: 'Pavé Tennis Bracelet',
    slug: 'pave-tennis-bracelet',
    collectionSlug: 'diamond',
    category: 'bracelets',
    purity: 'Diamond-18K',
    weightGrams: 9.8,
    stone: 410000,
    making: 38000,
    makingType: 'fixed',
    availability: 'in_stock',
    images: [EDITORIAL.diamond, EDITORIAL.craft],
    description:
      'A flexible line of pavé-set brilliants in 18K white gold with a double safety clasp, made to sit flat on the wrist and stay there.',
    craftsmanship: 'Pavé line, double clasp',
    finish: '18K white gold',
    hallmark: '18K 750 Certified',
  }),
  makeProduct({
    id: 'prod-trillion-three-stone',
    sku: 'AJ-DMD-319',
    name: 'Trillion Three-Stone Ring',
    slug: 'trillion-three-stone-ring',
    collectionSlug: 'diamond',
    category: 'rings',
    purity: 'Diamond-18K',
    weightGrams: 5.6,
    stone: 520000,
    making: 44000,
    makingType: 'fixed',
    availability: 'made_to_order',
    images: [EDITORIAL.diamondRing, EDITORIAL.diamond],
    description:
      'A trillion-cut centre with two tapered side stones in an 18K setting, chosen for the couples who want something other than a solitaire.',
    craftsmanship: 'Three-stone setting',
    finish: '18K white gold',
    hallmark: '18K 750 Certified',
  }),
];

export const DEFAULT_COUPONS: Coupon[] = [
  {
    code: 'ASHRAF10',
    discountType: 'percentage',
    discountValue: 10,
    minOrderAmount: 100000,
    active: true,
  },
  {
    code: 'BRIDAL25K',
    discountType: 'fixed',
    discountValue: 25000,
    minOrderAmount: 500000,
    active: true,
  },
];

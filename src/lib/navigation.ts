export type MegaKey = 'jewellery' | 'collections' | 'bridal' | 'services';

export interface NavItem {
  id: string;
  label: string;
  path: string;
  mega?: MegaKey;
}

export interface MegaLink {
  label: string;
  path: string;
  note?: string;
}

export interface MegaGroup {
  title: string;
  links: MegaLink[];
}

export interface MegaContent {
  eyebrow: string;
  title: string;
  description: string;
  groups: MegaGroup[];
  /** Collection slugs used for the editorial tiles inside the panel. */
  tiles: string[];
  ctaLabel: string;
  ctaPath: string;
  contactCard?: boolean;
}

/**
 * Navigation. `Jewellery` points at the shop-by-form catalogue (`/jewellery`),
 * `Collections` at the editorial chapters (`/collections/:slug`) and
 * `Custom Design` at the bespoke chapter (`/bespoke`).
 */
export const PRIMARY_NAV: NavItem[] = [
  {id: 'jewellery', label: 'Jewellery', path: '/jewellery', mega: 'jewellery'},
  {id: 'collections', label: 'Collections', path: '/collections', mega: 'collections'},
  {id: 'bridal', label: 'Bridal', path: '/collections/bridal', mega: 'bridal'},
  {id: 'custom', label: 'Custom Design', path: '/bespoke'},
  {id: 'services', label: 'Our Services', path: '/services', mega: 'services'},
  {id: 'about', label: 'About Us', path: '/about'},
  {id: 'contact', label: 'Contact', path: '/contact'},
];

export const MEGA_CONTENT: Record<MegaKey, MegaContent> = {
  jewellery: {
    eyebrow: 'Shop by form',
    title: 'Jewellery',
    description:
      'Gold, bridal and diamond pieces crafted in Lahore — hallmarked, weighed in front of you, priced on the day.',
    groups: [
      {
        title: 'By category',
        links: [
          {label: 'Gold rings', path: '/jewellery/rings', note: 'Bands & signets'},
          {label: 'Gold bangles', path: '/jewellery/bangles', note: 'Kadas & pairs'},
          {label: 'Necklaces', path: '/jewellery/necklaces', note: 'Collars & chains'},
          {label: 'Bracelets', path: '/jewellery/bracelets', note: 'Cuffs & tennis lines'},
          {label: 'Earrings', path: '/jewellery/earrings', note: 'Jhumkas & studs'},
          {label: 'Bridal sets', path: '/jewellery/bridal-sets', note: 'Complete suites'},
        ],
      },
      {
        title: 'By material',
        links: [
          {label: '22K gold', path: '/collections/gold'},
          {label: 'Bridal gold', path: '/collections/bridal'},
          {label: '18K diamond', path: '/collections/diamond'},
          {label: 'Everyday elegance', path: '/collections/everyday'},
          {label: 'All collections', path: '/collections'},
        ],
      },
    ],
    tiles: ['gold', 'diamond'],
    ctaLabel: 'View all jewellery',
    ctaPath: '/jewellery',
  },
  collections: {
    eyebrow: 'The maison',
    title: 'Collections',
    description:
      'Every collection begins as a drawing in our Shadman atelier and ends as a heirloom. Explore the chapters.',
    groups: [
      {
        title: 'Chapters',
        links: [
          {label: 'Signature', path: '/collections/signature', note: 'The edit we keep'},
          {label: 'Bridal', path: '/collections/bridal', note: 'Heirloom sets'},
          {label: 'Diamond', path: '/collections/diamond', note: 'Certified 18K'},
          {label: 'Heritage', path: '/collections/heritage', note: 'Kundan & jadau'},
          {label: 'Everyday', path: '/collections/everyday', note: 'Light 22K'},
          {label: 'All collections', path: '/collections'},
        ],
      },
      {
        title: 'Services',
        links: [
          {label: 'Custom design', path: '/bespoke'},
          {label: 'Gold buying & selling', path: '/services'},
          {label: 'Jewellery repair', path: '/services'},
          {label: 'Book an appointment', path: '/contact'},
        ],
      },
    ],
    tiles: ['gold', 'bridal'],
    ctaLabel: 'Enter the collections',
    ctaPath: '/collections',
  },
  bridal: {
    eyebrow: 'For the wedding',
    title: 'Bridal',
    description:
      'Sets built around the bride, not the season. Weight, stones and finish agreed before a single gram is cut.',
    groups: [
      {
        title: 'Bridal wardrobe',
        links: [
          {label: 'Bridal sets', path: '/collections/bridal?category=bridal-sets'},
          {label: 'Bridal necklaces', path: '/collections/bridal?category=necklaces'},
          {label: 'Bridal earrings', path: '/collections/bridal?category=earrings'},
          {label: 'Bridal bangles', path: '/collections/bridal?category=bangles'},
        ],
      },
      {
        title: 'The bridal journey',
        links: [
          {label: 'Private appointment', path: '/contact'},
          {label: 'Custom bridal design', path: '/bespoke'},
          {label: 'Heirloom redesign', path: '/bespoke'},
          {label: 'Care & repair', path: '/services'},
        ],
      },
    ],
    tiles: ['bridal', 'gold'],
    ctaLabel: 'Discover bridal',
    ctaPath: '/collections/bridal',
    contactCard: true,
  },
  services: {
    eyebrow: 'At your service',
    title: 'Our services',
    description:
      'Four generations of craft, and a workshop that stays open after the sale.',
    groups: [
      {
        title: 'What we do',
        links: [
          {label: 'Jewellery sales', path: '/services', note: 'Gold, bridal & diamond'},
          {label: 'Custom jewellery design', path: '/bespoke', note: 'From sketch to setting'},
          {label: 'Gold buying & selling', path: '/services', note: 'Transparent day rates'},
          {label: 'Jewellery repair', path: '/services', note: 'Polishing, sizing, restoration'},
        ],
      },
      {
        title: 'Visit',
        links: [
          {label: 'Showroom & map', path: '/contact'},
          {label: 'Live gold rates', path: '/services'},
          {label: 'WhatsApp concierge', path: '/contact'},
          {label: 'About the maison', path: '/about'},
        ],
      },
    ],
    tiles: ['gold', 'diamond'],
    ctaLabel: 'Explore all services',
    ctaPath: '/services',
    contactCard: true,
  },
};

export const FOOTER_COLUMNS = [
  {
    title: 'Collections',
    links: [
      {label: 'Signature collection', path: '/collections/signature'},
      {label: 'Bridal jewellery', path: '/collections/bridal'},
      {label: 'Diamond jewellery', path: '/collections/diamond'},
      {label: 'Gold rings', path: '/jewellery/rings'},
      {label: 'Gold bangles', path: '/jewellery/bangles'},
      {label: 'All collections', path: '/collections'},
    ],
  },
  {
    title: 'Client care',
    links: [
      {label: 'Order tracking', path: '/account'},
      {label: 'Wishlist', path: '/wishlist'},
      {label: 'Shipping & delivery', path: '/services'},
      {label: 'Jewellery care', path: '/services'},
      {label: 'Repairs & resizing', path: '/services'},
      {label: 'Contact us', path: '/contact'},
    ],
  },
  {
    title: 'The maison',
    links: [
      {label: 'Our story', path: '/about'},
      {label: 'Our services', path: '/services'},
      {label: 'Custom design', path: '/bespoke'},
      {label: 'Showroom & map', path: '/contact'},
      {label: 'Admin dashboard', path: '/admin'},
    ],
  },
] as const;

export const PAYMENT_MARKS = ['Cash on delivery', 'Bank transfer', 'JazzCash', 'Easypaisa', 'Visa', 'Mastercard'];

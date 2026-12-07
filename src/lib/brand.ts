import {BUSINESS_PROFILE} from './businessProfile';

/**
 * Brand identity contract.
 *
 * The official Ashraf Jewellers logo is a drop-in asset: place the supplied file
 * inside `src/assets/brand/` (svg, png or webp) and it is picked up automatically
 * everywhere BrandMark is rendered (header, footer, drawers, checkout, admin).
 * Until the file exists, an original typographic lockup is used instead — it is
 * never a copy of any other brand's mark.
 */
const logoModules = import.meta.glob('../assets/brand/*.{svg,png,jpg,jpeg,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const logoEntry = Object.entries(logoModules).sort(([a], [b]) => {
  const score = (path: string) => (path.toLowerCase().includes('logo') ? 0 : 1);
  return score(a) - score(b) || a.localeCompare(b);
})[0];

export const LOGO_SRC: string | null = logoEntry ? logoEntry[1] : null;

export const BRAND = {
  name: BUSINESS_PROFILE.brandName,
  wordmark: 'ASHRAF',
  wordmarkSub: 'JEWELLERS',
  monogram: 'AJ',
  tagline: BUSINESS_PROFILE.tagline,
  descriptor: 'Fine jewellery · Lahore',
  established: 'Shadman Market, Lahore',
  city: BUSINESS_PROFILE.cityLabel,
  phoneDisplay: BUSINESS_PROFILE.phoneDisplay,
  phoneTel: BUSINESS_PROFILE.phoneTel,
  whatsappUrl: BUSINESS_PROFILE.whatsappUrl,
  whatsappDigits: BUSINESS_PROFILE.whatsappDigits,
  address: BUSINESS_PROFILE.address,
  mapsUrl: BUSINESS_PROFILE.mapsUrl,
  facebookUrl: BUSINESS_PROFILE.facebookUrl,
  socialHandle: '@ashrafjewellers',
  hours: 'Monday – Saturday · 11:00 – 21:00',
  hoursNote: 'Appointments outside these hours by arrangement',
} as const;

export const ANNOUNCEMENTS = [
  {
    full: 'Complimentary insured delivery across Pakistan on orders above PKR 250,000',
    short: 'Insured delivery above PKR 250,000',
  },
  {
    full: 'Private atelier appointments at 55 Main Shadman Market, Lahore',
    short: 'Private atelier appointments · Lahore',
  },
  {
    full: 'Live 22K gold rate published daily — every piece priced transparently',
    short: 'Live 22K gold rate, published daily',
  },
] as const;

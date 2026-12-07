import lockup from '../assets/brand/logo-lockup.svg?url';
import lockupChampagne from '../assets/brand/logo-lockup-champagne.svg?url';
import wordmark from '../assets/brand/logo-wordmark.svg?url';
import wordmarkChampagne from '../assets/brand/logo-wordmark-champagne.svg?url';
import monogram from '../assets/brand/logo-monogram.svg?url';
import monogramChampagne from '../assets/brand/logo-monogram-champagne.svg?url';
import {BUSINESS_PROFILE} from './businessProfile';

export type LogoVariant = 'lockup' | 'wordmark' | 'monogram';
export type LogoTone = 'dark' | 'light';

/**
 * Official Ashraf Jewellers identity, vector-extracted from the supplied
 * "AJ LOGO" artwork and trimmed to its ink bounds.
 *
 *   dark   → antique gold (#A9823F) for ivory / white surfaces
 *   light  → champagne gold (#C6A15B) for charcoal surfaces
 *
 * Geometry is untouched from the original mark: only whitespace trimming,
 * colour normalisation and outline extraction were applied.
 */
export const LOGOS: Record<LogoVariant, Record<LogoTone, string>> = {
  lockup: {dark: lockup, light: lockupChampagne},
  wordmark: {dark: wordmark, light: wordmarkChampagne},
  monogram: {dark: monogram, light: monogramChampagne},
};

/** Intrinsic aspect ratios (width ÷ height) used to reserve layout space. */
export const LOGO_RATIO: Record<LogoVariant, number> = {
  lockup: 266.64 / 187.9,
  wordmark: 263.64 / 30.75,
  monogram: 151.44 / 145.41,
};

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

/**
 * Editorial image library plus a resolver that keeps historical Firestore image
 * paths working. Older documents may store `/src/assets/images/*.jpg` strings
 * (Vite dev paths); those break in a production build, so every image rendered
 * from settings, collections or products passes through `resolveImage`.
 */
import legacyHero from '../assets/images/hero_ashraf_model_1796408267801.jpg';
import legacyGold from '../assets/images/card_gold_jewellery_1796408267991.jpg';
import legacyBridal from '../assets/images/card_bridal_collection_1796408269179.jpg';
import legacyDiamond from '../assets/images/card_diamond_jewellery_1796408268955.jpg';
import legacyCraft from '../assets/images/feature_craftsmanship_closeup_1796408270423.jpg';
import legacyLifestyle from '../assets/images/feature_lifestyle_vertical_1796408270445.jpg';

import heroCampaign from '../assets/images/editorial/hero-campaign.jpg';
import bridalCampaign from '../assets/images/editorial/bridal-campaign.jpg';
import collectionSignature from '../assets/images/editorial/collection-signature.jpg';
import collectionHeritage from '../assets/images/editorial/collection-heritage.jpg';
import collectionEveryday from '../assets/images/editorial/collection-everyday.jpg';
import collectionDiamond from '../assets/images/editorial/collection-diamond.jpg';
import bespokeCrafting from '../assets/images/editorial/bespoke-crafting.jpg';
import craftMacro from '../assets/images/editorial/craft-macro.jpg';
import storeInterior from '../assets/images/editorial/store-interior.jpg';
import storeDetail from '../assets/images/editorial/store-detail.jpg';

export const EDITORIAL = {
  hero: heroCampaign,
  bridal: bridalCampaign,
  signature: collectionSignature,
  heritage: collectionHeritage,
  everyday: collectionEveryday,
  diamond: collectionDiamond,
  bespoke: bespokeCrafting,
  craft: craftMacro,
  storeInterior,
  storeDetail,
} as const;

export const SOCIAL_TILES = [
  {src: collectionSignature, alt: 'Signature gold collar necklace on a model'},
  {src: craftMacro, alt: 'Macro detail of hand-pierced gold filigree'},
  {src: collectionEveryday, alt: 'Everyday gold chains and hoops in daylight'},
  {src: collectionHeritage, alt: 'Heritage kundan choker with pearl drops'},
  {src: storeDetail, alt: 'Gold bangles resting on cream velvet trays'},
  {src: collectionDiamond, alt: 'Diamond rivière necklace and studs'},
] as const;

const LEGACY_MAP: Record<string, string> = {
  '/src/assets/images/hero_ashraf_model_1796408267801.jpg': legacyHero,
  '/src/assets/images/card_gold_jewellery_1796408267991.jpg': legacyGold,
  '/src/assets/images/card_bridal_collection_1796408269179.jpg': legacyBridal,
  '/src/assets/images/card_diamond_jewellery_1796408268955.jpg': legacyDiamond,
  '/src/assets/images/feature_craftsmanship_closeup_1796408270423.jpg': legacyCraft,
  '/src/assets/images/feature_lifestyle_vertical_1796408270445.jpg': legacyLifestyle,
};

export function resolveImage(src: string | null | undefined, fallback = EDITORIAL.hero): string {
  if (!src) return fallback;
  const mapped = LEGACY_MAP[src];
  if (mapped) return mapped;
  if (src.startsWith('/src/assets/')) {
    const filename = src.split('/').pop() ?? '';
    const hit = Object.keys(LEGACY_MAP).find((key) => key.endsWith(filename));
    if (hit) return LEGACY_MAP[hit];
  }
  return src;
}

/** Editorial art direction used when a collection has no bespoke image yet. */
export function collectionArtDirection(slug: string): string {
  switch (slug) {
    case 'bridal':
      return EDITORIAL.bridal;
    case 'heritage':
      return EDITORIAL.heritage;
    case 'everyday':
    case 'everyday-elegance':
      return EDITORIAL.everyday;
    case 'diamond':
      return EDITORIAL.diamond;
    case 'bespoke':
      return EDITORIAL.bespoke;
    case 'signature':
    case 'gold':
    default:
      return EDITORIAL.signature;
  }
}

import {LOGOS, LOGO_RATIO, type LogoTone, type LogoVariant} from '../../lib/brand';
import {cx} from '../../lib/cx';

interface BrandMarkProps {
  variant?: LogoVariant;
  tone?: LogoTone;
  /** Rendered height in px. Omit to control it with `className`. */
  height?: number;
  className?: string;
}

/**
 * Renders the official Ashraf Jewellers mark.
 *
 * - `wordmark` — wide "ASHRAF ❋ JEWELLERS" lockup for the header and drawers.
 * - `lockup`   — full monogram + wordmark for the footer and editorial moments.
 * - `monogram` — the AJ seal for favicons, seals and compact placements.
 */
export function BrandMark({variant = 'lockup', tone = 'dark', height, className}: BrandMarkProps) {
  const src = LOGOS[variant][tone];
  const ratio = LOGO_RATIO[variant];

  return (
    <img loading="eager" decoding="async"
      src={src}
      alt="Ashraf Jewellers"
      width={height ? Math.round(height * ratio) : undefined}
      height={height}
      draggable={false}
      className={cx('block w-auto select-none', className)}
      style={height ? {height} : undefined}
    />
  );
}

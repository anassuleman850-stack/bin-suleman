import {cx} from '../../lib/cx';
import {BRAND, LOGO_SRC} from '../../lib/brand';

type Tone = 'dark' | 'light';
type Size = 'sm' | 'md' | 'lg';

interface BrandMarkProps {
  tone?: Tone;
  size?: Size;
  showSubline?: boolean;
  className?: string;
}

const SIZES: Record<Size, {word: string; sub: string; rule: string}> = {
  sm: {word: 'text-[15px] tracking-[0.26em]', sub: 'text-[6.5px] tracking-[0.42em]', rule: 'w-2.5'},
  md: {word: 'text-[19px] tracking-[0.28em]', sub: 'text-[7.5px] tracking-[0.46em]', rule: 'w-3.5'},
  lg: {word: 'text-[26px] tracking-[0.3em]', sub: 'text-[9px] tracking-[0.5em]', rule: 'w-5'},
};

/**
 * Official logo when present in `src/assets/brand/`, otherwise the original
 * typographic Ashraf Jewellers lockup.
 */
export function BrandMark({tone = 'dark', size = 'md', showSubline = true, className}: BrandMarkProps) {
  const palette = tone === 'light' ? 'text-ivory' : 'text-charcoal';
  const dimensions: Record<Size, number> = {sm: 30, md: 40, lg: 56};

  if (LOGO_SRC) {
    return (
      <img
        src={LOGO_SRC}
        alt={BRAND.name}
        height={dimensions[size]}
        style={{height: dimensions[size], width: 'auto'}}
        className={cx('block select-none', tone === 'light' ? 'brightness-0 invert' : '', className)}
      />
    );
  }

  const s = SIZES[size];

  return (
    <span
      className={cx('inline-flex select-none flex-col items-center leading-none', palette, className)}
      aria-label={BRAND.name}
    >
      <span className={cx('font-serif font-normal uppercase', s.word)} style={{letterSpacing: undefined}}>
        {BRAND.wordmark}
      </span>
      {showSubline && (
        <span className="mt-[5px] flex items-center gap-2" aria-hidden="true">
          <span className={cx('h-px bg-current opacity-40', s.rule)} />
          <span className={cx('font-sans font-medium uppercase', s.sub)}>{BRAND.wordmarkSub}</span>
          <span className={cx('h-px bg-current opacity-40', s.rule)} />
        </span>
      )}
    </span>
  );
}

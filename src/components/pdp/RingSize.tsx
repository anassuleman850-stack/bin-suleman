import {AnimatePresence, motion} from 'motion/react';
import {Ruler, X} from 'lucide-react';
import {useEffect} from 'react';
import {cx} from '../../lib/cx';
import {EASE} from '../../lib/motion';

export const RING_SIZES = ['10', '12', '14', '16', '18', '20', '22', '24'];

const SIZE_CHART = RING_SIZES.map((size) => {
  const diameter = 15.9 + (Number(size) - 10) * 0.32;
  return {
    size,
    diameter: diameter.toFixed(1),
    circumference: (Math.PI * diameter).toFixed(1),
  };
});

const UK_BY_INDEX = ['K', 'L½', 'N', 'O½', 'Q', 'R½', 'T', 'U½'];

interface RingSizeSelectorProps {
  value: string | null;
  onChange: (size: string) => void;
  onOpenChart: () => void;
}

export function RingSizeSelector({value, onChange, onOpenChart}: RingSizeSelectorProps) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[10px] tracking-[0.2em] uppercase text-softgrey">Ring size</p>
        <button
          type="button"
          onClick={onOpenChart}
          className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.14em] uppercase text-antique transition-colors hover:text-charcoal"
        >
          <Ruler className="h-3 w-3" strokeWidth={1.5} />
          Size chart
        </button>
      </div>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {RING_SIZES.map((size) => (
          <button
            key={size}
            type="button"
            onClick={() => onChange(size)}
            aria-pressed={value === size}
            className={cx(
              'h-9 min-w-[42px] border px-2 font-mono text-[11.5px] tabular-nums transition-colors',
              value === size
                ? 'border-charcoal bg-charcoal text-ivory'
                : 'border-hairline text-charcoal hover:border-charcoal'
            )}
          >
            {size}
          </button>
        ))}
      </div>
      <p className="mt-2 text-[10.5px] leading-relaxed text-softgrey">
        {value
          ? `Size ${value} noted — we confirm the fit at the atelier and resize once free of charge.`
          : 'Not sure? Choose at the atelier — the first resize is complimentary.'}
      </p>
    </div>
  );
}

export function RingSizeChartModal({open, onClose}: {open: boolean; onClose: () => void}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.22, ease: EASE}}
          className="fixed inset-0 z-[85] flex items-end justify-center bg-charcoal/55 backdrop-blur-[2px] sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label="Ring size chart"
          onClick={onClose}
        >
          <motion.div
            initial={{y: 24, opacity: 0}}
            animate={{y: 0, opacity: 1}}
            exit={{y: 16, opacity: 0}}
            transition={{duration: 0.32, ease: EASE}}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[88vh] w-full max-w-lg overflow-y-auto bg-ivory p-6 sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow text-antique">Measure at home</p>
                <h2 className="mt-2 font-serif text-2xl text-charcoal">Ring size chart</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close size chart"
                className="icon-btn"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <p className="mt-3 text-[12px] leading-relaxed text-softgrey">
              Wrap a strip of paper around the base of the finger, mark where it meets and measure
              the length in millimetres — that is your circumference. Between two sizes, take the
              larger.
            </p>

            <table className="mt-5 w-full border-collapse text-left">
              <thead>
                <tr className="border-y border-hairline text-[9px] uppercase tracking-[0.16em] text-softgrey">
                  <th className="py-2.5 pr-3 font-medium">Our size</th>
                  <th className="py-2.5 pr-3 font-medium">Inside Ø</th>
                  <th className="py-2.5 pr-3 font-medium">Circumference</th>
                  <th className="py-2.5 font-medium">UK</th>
                </tr>
              </thead>
              <tbody>
                {SIZE_CHART.map((row, index) => (
                  <tr key={row.size} className="border-b border-hairline/70">
                    <td className="py-2.5 pr-3 font-mono text-[12px] tabular-nums text-charcoal">
                      {row.size}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-[12px] tabular-nums text-charcoal/75">
                      {row.diameter} mm
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-[12px] tabular-nums text-charcoal/75">
                      {row.circumference} mm
                    </td>
                    <td className="py-2.5 font-mono text-[12px] tabular-nums text-charcoal/75">
                      {UK_BY_INDEX[index]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <p className="mt-4 text-[10.5px] leading-relaxed text-softgrey">
              Indicative only — every Ashraf Jewellers ring is sized on a steel mandrel at the
              Shadman atelier, and the first resizing is complimentary.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

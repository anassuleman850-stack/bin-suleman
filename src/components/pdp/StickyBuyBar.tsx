import {AnimatePresence, motion} from 'motion/react';
import {MessageCircle, ShoppingBag} from 'lucide-react';
import {EASE} from '../../lib/motion';

interface StickyBuyBarProps {
  show: boolean;
  name: string;
  priceLabel: string;
  canBuy: boolean;
  added: boolean;
  whatsappUrl: string;
  onAdd: () => void;
}

export function StickyBuyBar({
  show,
  name,
  priceLabel,
  canBuy,
  added,
  whatsappUrl,
  onAdd,
}: StickyBuyBarProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{y: '100%'}}
          animate={{y: 0}}
          exit={{y: '100%'}}
          transition={{duration: 0.35, ease: EASE}}
          className="fixed inset-x-0 bottom-0 z-40 border-t border-hairline bg-ivory/97 backdrop-blur-sm lg:hidden"
          style={{paddingBottom: 'env(safe-area-inset-bottom)'}}
        >
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[10px] tracking-[0.12em] uppercase text-softgrey">{name}</p>
              <p className="mt-0.5 font-mono text-[13px] tabular-nums text-charcoal">{priceLabel}</p>
            </div>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Enquire on WhatsApp"
              className="flex h-11 w-11 shrink-0 items-center justify-center border border-hairline text-charcoal"
            >
              <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
            </a>
            {canBuy ? (
              <button
                type="button"
                onClick={onAdd}
                className="flex h-11 shrink-0 items-center gap-2 bg-charcoal px-5 text-[10px] font-medium tracking-[0.18em] uppercase text-ivory transition-colors hover:bg-antique"
              >
                <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.6} />
                {added ? 'Added' : 'Add to bag'}
              </button>
            ) : (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 shrink-0 items-center gap-2 bg-charcoal px-5 text-[10px] font-medium tracking-[0.18em] uppercase text-ivory"
              >
                Enquire
              </a>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

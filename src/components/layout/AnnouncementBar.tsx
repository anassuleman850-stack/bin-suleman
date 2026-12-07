import {AnimatePresence, motion} from 'motion/react';
import {X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {ANNOUNCEMENTS, BRAND} from '../../lib/brand';
import {EASE} from '../../lib/motion';

interface AnnouncementBarProps {
  collapsed: boolean;
  onNavigate: (path: string) => void;
}

const STORAGE_KEY = 'ashraf:announcementDismissed';

export function AnnouncementBar({collapsed, onNavigate}: AnnouncementBarProps) {
  const [dismissed, setDismissed] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    try {
      setDismissed(window.localStorage.getItem(STORAGE_KEY) === '1');
    } catch {
      // Storage unavailable — keep the bar visible.
    }
  }, []);

  useEffect(() => {
    if (dismissed) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [dismissed]);

  if (dismissed) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // Ignore persistence failures.
    }
  };

  return (
    <motion.div
      initial={false}
      animate={{height: collapsed ? 0 : 'auto', opacity: collapsed ? 0 : 1}}
      transition={{duration: 0.45, ease: EASE}}
      className="overflow-hidden bg-charcoal text-ivory"
      aria-hidden={collapsed}
      inert={collapsed}
    >
      <div className="relative flex h-8 items-center justify-center px-10 sm:h-9">
        <a
          href={`tel:${BRAND.phoneTel}`}
          className="absolute left-5 hidden text-[10px] tracking-[0.18em] text-ivory/70 transition-colors hover:text-ivory md:block"
        >
          {BRAND.phoneDisplay}
        </a>

        <div className="relative h-full overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={index}
              initial={{opacity: 0, y: 8}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -8}}
              transition={{duration: 0.4, ease: EASE}}
              className="flex h-full items-center whitespace-nowrap text-[9px] font-medium tracking-[0.16em] text-ivory/90 uppercase sm:text-[10px] sm:tracking-[0.22em]"
            >
              <span className="sm:hidden">{ANNOUNCEMENTS[index].short}</span>
              <span className="hidden sm:inline">{ANNOUNCEMENTS[index].full}</span>
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="absolute right-4 flex items-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate('/contact')}
            className="hidden text-[10px] tracking-[0.18em] text-ivory/70 uppercase transition-colors hover:text-ivory md:block"
          >
            Our store
          </button>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss announcement"
            className="flex h-6 w-6 items-center justify-center text-ivory/55 transition-colors hover:text-ivory"
          >
            <X className="h-3 w-3" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

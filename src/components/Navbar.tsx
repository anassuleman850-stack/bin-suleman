import {AnimatePresence} from 'motion/react';
import {Heart, Menu, Search, ShoppingBag, User} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {useStore} from '../context/StoreContext';
import {BrandMark} from './brand/BrandMark';
import {AnnouncementBar} from './layout/AnnouncementBar';
import {MegaMenu} from './layout/MegaMenu';
import {MobileMenu} from './layout/MobileMenu';
import {SearchOverlay} from './layout/SearchOverlay';
import {cx} from '../lib/cx';
import {MEGA_CONTENT, PRIMARY_NAV, type MegaKey} from '../lib/navigation';

interface NavbarProps {
  currentPage: string;
  currentSlug?: string;
  onNavigate: (path: string) => void;
  onOpenCart: () => void;
}

export const HEADER_OFFSET = {mobile: 96, desktop: 120} as const;

export function Navbar({currentPage, currentSlug, onNavigate, onOpenCart}: NavbarProps) {
  const {cartCount, wishlistIds} = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [openMega, setOpenMega] = useState<MegaKey | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const openTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);

  const isHome = currentPage === 'home';
  const overHero = isHome && !scrolled && openMega === null;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpenMega(null);
    setMenuOpen(false);
    setSearchOpen(false);
  }, [currentPage, currentSlug]);

  useEffect(() => {
    const locked = menuOpen || searchOpen;
    const previous = document.body.style.overflow;
    document.body.style.overflow = locked ? 'hidden' : previous;
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuOpen, searchOpen]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
      }
      if (event.key === 'Escape') setOpenMega(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    return () => {
      if (openTimer.current) window.clearTimeout(openTimer.current);
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    };
  }, []);

  const clearTimers = () => {
    if (openTimer.current) window.clearTimeout(openTimer.current);
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
  };

  const scheduleOpen = (key: MegaKey) => {
    clearTimers();
    openTimer.current = window.setTimeout(() => setOpenMega(key), 140);
  };

  const scheduleClose = () => {
    clearTimers();
    closeTimer.current = window.setTimeout(() => setOpenMega(null), 180);
  };

  const go = (path: string) => {
    setOpenMega(null);
    setMenuOpen(false);
    onNavigate(path);
  };

  const tone = overHero ? 'text-ivory' : 'text-charcoal';
  const activeMega = openMega ? MEGA_CONTENT[openMega] : null;

  const isActive = (id: string) => {
    if (id === 'bridal') return currentSlug === 'bridal';
    if (id === 'services') return currentPage === 'features';
    if (id === 'about') return currentPage === 'about';
    if (id === 'contact') return currentPage === 'contact';
    if (id === 'collections') return currentPage === 'collections';
    if (id === 'jewellery') return currentPage === 'jewellery';
    if (id === 'custom') return currentSlug === 'bespoke';
    return false;
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50">
        <AnnouncementBar collapsed={scrolled} onNavigate={go} />

        <div className="relative">
          <div
            className={cx(
              'border-b transition-[background-color,border-color,backdrop-filter,box-shadow] duration-500 ease-editorial',
              overHero
                ? 'border-transparent bg-gradient-to-b from-charcoal/45 via-charcoal/12 to-transparent'
                : 'border-hairline bg-ivory/92 shadow-[0_10px_30px_-24px_rgba(37,35,31,0.45)] backdrop-blur-md'
            )}
          >
            <div
              className={cx(
                'container-editorial grid grid-cols-[auto_1fr_auto] items-center gap-3 transition-all duration-500 ease-editorial',
                scrolled ? 'h-16' : 'h-16 lg:h-[84px]'
              )}
            >
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMenuOpen(true)}
                  aria-label="Open menu"
                  className={cx('icon-btn -ml-2 xl:hidden', tone)}
                >
                  <Menu className="h-5 w-5" strokeWidth={1.4} />
                </button>
                <button
                  type="button"
                  onClick={() => go('/')}
                  aria-label="Ashraf Jewellers — home"
                  className={cx('shrink-0 transition-colors', tone)}
                >
                  <BrandMark
                    variant="wordmark"
                    tone={overHero ? 'light' : 'dark'}
                    className={scrolled ? 'h-[13px] lg:h-[15px]' : 'h-[14px] lg:h-[17px]'}
                  />
                </button>
              </div>

              <nav aria-label="Primary" className={cx('hidden items-center justify-center gap-6 xl:flex', tone)}>
                {PRIMARY_NAV.map((item) => {
                  const active = isActive(item.id);
                  const expanded = openMega !== null && item.mega === openMega;
                  return (
                    <div
                      key={item.id}
                      onMouseEnter={() => (item.mega ? scheduleOpen(item.mega) : scheduleClose())}
                      onMouseLeave={() => item.mega && scheduleClose()}
                    >
                      <button
                        type="button"
                        onClick={() => go(item.path)}
                        aria-haspopup={item.mega ? 'true' : undefined}
                        aria-expanded={item.mega ? expanded : undefined}
                        className={cx(
                          'relative py-2 text-[10.5px] font-medium tracking-[0.18em] uppercase transition-colors duration-300',
                          active || expanded ? 'text-champagne' : 'hover:text-champagne',
                          overHero && !active && !expanded && 'text-ivory/90'
                        )}
                      >
                        {item.label}
                        <span
                          className={cx(
                            'absolute -bottom-0.5 left-0 h-px bg-champagne transition-all duration-500 ease-editorial',
                            active || expanded ? 'w-full' : 'w-0'
                          )}
                        />
                      </button>
                    </div>
                  );
                })}
              </nav>

              <div className={cx('flex items-center justify-end gap-0.5', tone)}>
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  aria-label="Search"
                  className="icon-btn"
                >
                  <Search className="h-[18px] w-[18px]" strokeWidth={1.4} />
                </button>
                <button
                  type="button"
                  onClick={() => go('/account')}
                  aria-label="Account"
                  className="icon-btn hidden sm:inline-flex"
                >
                  <User className="h-[18px] w-[18px]" strokeWidth={1.4} />
                </button>
                <button
                  type="button"
                  onClick={() => go('/wishlist')}
                  aria-label={`Wishlist${wishlistIds.length > 0 ? `, ${wishlistIds.length} saved` : ''}`}
                  className="icon-btn relative hidden sm:inline-flex"
                >
                  <Heart className="h-[18px] w-[18px]" strokeWidth={1.4} />
                  {wishlistIds.length > 0 && (
                    <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-champagne" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={onOpenCart}
                  aria-label={`Shopping bag${cartCount > 0 ? `, ${cartCount} items` : ''}`}
                  className="icon-btn relative"
                >
                  <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.4} />
                  {cartCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-champagne px-1 font-mono text-[9px] tabular-nums text-white">
                      {cartCount}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>

          <AnimatePresence>
            {openMega && (
              <div onMouseEnter={clearTimers} onMouseLeave={scheduleClose}>
                <MegaMenu mega={openMega} onNavigate={go} onClose={() => setOpenMega(null)} />
              </div>
            )}
          </AnimatePresence>

          {activeMega && (
            <div className="sr-only" aria-live="polite">
              {activeMega.title} menu open
            </div>
          )}
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <MobileMenu
            onClose={() => setMenuOpen(false)}
            onNavigate={go}
            onOpenSearch={() => setSearchOpen(true)}
            onOpenCart={onOpenCart}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {searchOpen && (
          <SearchOverlay onClose={() => setSearchOpen(false)} onNavigate={go} />
        )}
      </AnimatePresence>
    </>
  );
}

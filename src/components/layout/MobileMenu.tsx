import {AnimatePresence, motion} from 'motion/react';
import {
  ChevronDown,
  Heart,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import {useStore} from '../../context/StoreContext';
import {BrandMark} from '../brand/BrandMark';
import {cx} from '../../lib/cx';
import {BRAND} from '../../lib/brand';
import {collectionArtDirection, resolveImage} from '../../lib/images';
import {EASE} from '../../lib/motion';
import {MEGA_CONTENT, PRIMARY_NAV} from '../../lib/navigation';

interface MobileMenuProps {
  onClose: () => void;
  onNavigate: (path: string) => void;
  onOpenSearch: () => void;
  onOpenCart: () => void;
}

export function MobileMenu({onClose, onNavigate, onOpenSearch, onOpenCart}: MobileMenuProps) {
  const {collections, cartCount, wishlistIds} = useStore();
  const [expanded, setExpanded] = useState<string | null>(null);

  // Lock the storefront behind the drawer and close on Escape.
  useEffect(() => {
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
  }, [onClose]);

  const go = (path: string) => {
    onClose();
    onNavigate(path);
  };

  return (
    <motion.div
      initial={{x: '100%'}}
      animate={{x: 0}}
      exit={{x: '100%'}}
      transition={{duration: 0.45, ease: EASE}}
      className="fixed inset-0 z-[65] flex flex-col bg-ivory xl:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
    >
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-hairline px-5">
        <BrandMark variant="wordmark" className="h-[13px]" />
        <button type="button" onClick={onClose} aria-label="Close menu" className="icon-btn text-charcoal">
          <X className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain pb-10">
        <nav aria-label="Mobile navigation" className="px-5">
          <ul className="divide-y divide-hairline">
            {PRIMARY_NAV.map((item, index) => {
              const mega = item.mega ? MEGA_CONTENT[item.mega] : null;
              const isOpen = expanded === item.id;
              return (
                <motion.li
                  key={item.id}
                  initial={{opacity: 0, y: 10}}
                  animate={{opacity: 1, y: 0}}
                  transition={{duration: 0.4, ease: EASE, delay: 0.06 + index * 0.035}}
                >
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => go(item.path)}
                      className="flex-1 py-4 text-left font-serif text-[26px] leading-none text-charcoal"
                    >
                      {item.label}
                    </button>
                    {mega && (
                      <button
                        type="button"
                        onClick={() => setExpanded(isOpen ? null : item.id)}
                        aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${item.label}`}
                        aria-expanded={isOpen}
                        className="p-2 text-softgrey"
                      >
                        <ChevronDown
                          className={cx('h-4 w-4 transition-transform duration-300', isOpen && 'rotate-180')}
                          strokeWidth={1.4}
                        />
                      </button>
                    )}
                  </div>

                  <AnimatePresence initial={false}>
                    {mega && isOpen && (
                      <motion.div
                        initial={{height: 0, opacity: 0}}
                        animate={{height: 'auto', opacity: 1}}
                        exit={{height: 0, opacity: 0}}
                        transition={{duration: 0.35, ease: EASE}}
                        className="overflow-hidden"
                      >
                        <div className="pb-5">
                          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-4">
                            {mega.tiles.slice(0, 2).map((slug) => {
                              const collection = collections.find((c) => c.slug === slug);
                              return (
                                <button
                                  key={slug}
                                  type="button"
                                  onClick={() => go(`/collections/${slug}`)}
                                  className="relative h-36 w-28 shrink-0 overflow-hidden bg-pure"
                                >
                                  <img
                                    src={resolveImage(collection?.imageUrl, collectionArtDirection(slug))}
                                    alt={collection?.name ?? slug}
                                    loading="lazy"
                                    className="h-full w-full object-cover"
                                  />
                                  <span className="absolute inset-0 bg-gradient-to-t from-charcoal/70 to-transparent" />
                                  <span className="absolute inset-x-0 bottom-0 p-2 text-[10px] tracking-[0.14em] uppercase text-ivory">
                                    {collection?.name ?? slug}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                          {mega.groups.map((group) => (
                            <div key={group.title} className="mb-4">
                              <p className="eyebrow text-softgrey">{group.title}</p>
                              <ul className="mt-2 space-y-2">
                                {group.links.map((link) => (
                                  <li key={`${group.title}-${link.label}`}>
                                    <button
                                      type="button"
                                      onClick={() => go(link.path)}
                                      className="text-[13px] text-charcoal/80"
                                    >
                                      {link.label}
                                    </button>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-6 grid grid-cols-4 gap-1 border-y border-hairline px-3 py-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSearch();
            }}
            className="flex flex-col items-center gap-1.5 py-2 text-charcoal/80"
          >
            <Search className="h-4 w-4" strokeWidth={1.5} />
            <span className="text-[9px] tracking-[0.16em] uppercase">Search</span>
          </button>
          <button
            type="button"
            onClick={() => go('/account')}
            className="flex flex-col items-center gap-1.5 py-2 text-charcoal/80"
          >
            <User className="h-4 w-4" strokeWidth={1.5} />
            <span className="text-[9px] tracking-[0.16em] uppercase">Account</span>
          </button>
          <button
            type="button"
            onClick={() => go('/wishlist')}
            className="relative flex flex-col items-center gap-1.5 py-2 text-charcoal/80"
          >
            <Heart className="h-4 w-4" strokeWidth={1.5} />
            <span className="text-[9px] tracking-[0.16em] uppercase">Wishlist</span>
            {wishlistIds.length > 0 && (
              <span className="absolute right-3 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-champagne px-1 text-[9px] text-white">
                {wishlistIds.length}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenCart();
            }}
            className="relative flex flex-col items-center gap-1.5 py-2 text-charcoal/80"
          >
            <ShoppingBag className="h-4 w-4" strokeWidth={1.5} />
            <span className="text-[9px] tracking-[0.16em] uppercase">Bag</span>
            {cartCount > 0 && (
              <span className="absolute right-3 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-charcoal px-1 text-[9px] text-ivory">
                {cartCount}
              </span>
            )}
          </button>
        </div>

        <div className="space-y-3 px-5 pt-6 text-[12px] text-charcoal/75">
          <p className="flex gap-2">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-antique" strokeWidth={1.5} />
            <span className="leading-relaxed">{BRAND.address}</span>
          </p>
          <a href={`tel:${BRAND.phoneTel}`} className="flex items-center gap-2">
            <Phone className="h-3.5 w-3.5 text-antique" strokeWidth={1.5} />
            {BRAND.phoneDisplay}
          </a>
          <a
            href={BRAND.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2"
          >
            <MessageCircle className="h-3.5 w-3.5 text-antique" strokeWidth={1.5} />
            WhatsApp concierge
          </a>
          <p className="pt-1 text-[10px] tracking-[0.14em] uppercase text-softgrey">{BRAND.hours}</p>
        </div>
      </div>
    </motion.div>
  );
}

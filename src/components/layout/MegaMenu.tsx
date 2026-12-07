import {motion} from 'motion/react';
import {ArrowRight, Clock, MapPin, MessageCircle, Phone} from 'lucide-react';
import {BRAND} from '../../lib/brand';
import {collectionArtDirection, resolveImage} from '../../lib/images';
import {EASE} from '../../lib/motion';
import {MEGA_CONTENT, type MegaKey} from '../../lib/navigation';
import {useStore} from '../../context/StoreContext';
import type {CollectionItem} from '../../types/jewellery';

interface MegaMenuProps {
  mega: MegaKey;
  onNavigate: (path: string) => void;
  onClose: () => void;
}

const SLUG_LABEL: Record<string, string> = {
  gold: 'Gold Jewellery',
  bridal: 'Bridal Jewellery',
  diamond: 'Diamond Jewellery',
  signature: 'Signature',
  heritage: 'Heritage',
  everyday: 'Everyday Elegance',
  bespoke: 'Bespoke',
};

export function MegaMenu({mega, onNavigate, onClose}: MegaMenuProps) {
  const {collections} = useStore();
  const content = MEGA_CONTENT[mega];

  const tiles = content.tiles.slice(0, 2).map((slug) => {
    const match: CollectionItem | undefined = collections.find((c) => c.slug === slug);
    return {
      slug,
      label: match?.name ?? SLUG_LABEL[slug] ?? slug,
      subtitle: match?.subtitle ?? '',
      image: resolveImage(match?.imageUrl, collectionArtDirection(slug)),
    };
  });

  const go = (path: string) => {
    onClose();
    onNavigate(path);
  };

  return (
    <motion.div
      initial={{opacity: 0, y: -10}}
      animate={{opacity: 1, y: 0}}
      exit={{opacity: 0, y: -8}}
      transition={{duration: 0.3, ease: EASE}}
      className="absolute inset-x-0 top-full hidden border-t border-hairline bg-ivory shadow-[0_28px_60px_-30px_rgba(37,35,31,0.28)] xl:block"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="container-editorial grid grid-cols-12 gap-10 py-11">
        {/* Links */}
        <div className="col-span-4">
          <p className="eyebrow text-antique">{content.eyebrow}</p>
          <h2 className="display-md mt-2">{content.title}</h2>
          <p className="lede mt-3 max-w-[34ch] text-[13px] leading-relaxed">{content.description}</p>

          <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-8">
            {content.groups.map((group) => (
              <div key={group.title}>
                <p className="eyebrow text-softgrey">{group.title}</p>
                <ul className="mt-3 space-y-2.5">
                  {group.links.map((link) => (
                    <li key={`${group.title}-${link.label}`}>
                      <button
                        type="button"
                        onClick={() => go(link.path)}
                        className="group/link flex flex-col items-start text-left text-[13px] text-charcoal/85 transition-colors hover:text-antique"
                      >
                        <span className="relative">
                          {link.label}
                          <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-antique transition-all duration-500 ease-editorial group-hover/link:w-full" />
                        </span>
                        {link.note && (
                          <span className="mt-0.5 text-[10.5px] tracking-[0.04em] text-softgrey">
                            {link.note}
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Editorial tiles */}
        <div className="col-span-5 grid grid-cols-2 gap-5">
          {tiles.map((tile) => (
            <button
              key={tile.slug}
              type="button"
              onClick={() => go(`/collections/${tile.slug}`)}
              className="zoom-mask group/tile relative aspect-[3/4] overflow-hidden bg-ivory text-left"
            >
              <img
                src={tile.image}
                alt={tile.label}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-charcoal/5 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 p-5">
                <span className="eyebrow block text-ivory/75">{tile.subtitle || 'Collection'}</span>
                <span className="mt-1 flex items-center gap-2 font-serif text-xl text-ivory">
                  {tile.label}
                  <ArrowRight className="h-3.5 w-3.5 opacity-0 transition-all duration-500 ease-editorial group-hover/tile:translate-x-1 group-hover/tile:opacity-100" />
                </span>
              </span>
            </button>
          ))}
        </div>

        {/* Contact / CTA */}
        <div className="col-span-3 border-l border-hairline pl-8">
          {content.contactCard && (
            <div className="space-y-3 text-[12px] text-charcoal/80">
              <p className="eyebrow text-softgrey">The showroom</p>
              <p className="flex gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-antique" strokeWidth={1.5} />
                <span className="leading-relaxed">{BRAND.address}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-antique" strokeWidth={1.5} />
                <a href={`tel:${BRAND.phoneTel}`} className="hover:text-antique">
                  {BRAND.phoneDisplay}
                </a>
              </p>
              <p className="flex gap-2">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-antique" strokeWidth={1.5} />
                <span className="leading-relaxed">{BRAND.hours}</span>
              </p>
            </div>
          )}

          <div className={content.contactCard ? 'mt-6 space-y-2.5' : 'space-y-2.5'}>
            <button type="button" onClick={() => go(content.ctaPath)} className="btn btn-primary btn-block btn-sm">
              {content.ctaLabel}
            </button>
            <button type="button" onClick={() => go('/contact')} className="btn btn-outline btn-block btn-sm">
              Book an appointment
            </button>
            <a
              href={BRAND.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link-line mt-2 text-charcoal/75"
            >
              <MessageCircle className="h-3.5 w-3.5 text-antique" strokeWidth={1.5} />
              WhatsApp the atelier
            </a>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

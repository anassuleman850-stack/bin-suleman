import {ArrowRight, ArrowUpRight, Pencil} from 'lucide-react';
import {useStore} from '../../context/StoreContext';
import {collectionArtDirection, resolveImage} from '../../lib/images';
import type {CollectionItem} from '../../types/jewellery';
import {Reveal} from '../ui/Reveal';

interface SignatureCollectionsProps {
  onSelectCollection: (slug: string) => void;
  onViewAll: () => void;
  onEditCollection?: (collectionId: string) => void;
}

export function SignatureCollections({
  onSelectCollection,
  onViewAll,
  onEditCollection,
}: SignatureCollectionsProps) {
  const {collections} = useStore();
  const featured: CollectionItem[] = [...collections]
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
    .slice(0, 3);

  return (
    <section className="bg-ivory pb-20 pt-2 sm:pb-24" aria-labelledby="signature-collections">
      <div className="container-editorial">
        <div className="flex flex-col gap-5 border-t border-hairline pt-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-antique">Signature collections</p>
            <h2 id="signature-collections" className="display-md mt-2">
              Chapters of the maison
            </h2>
          </div>
          <button type="button" onClick={onViewAll} className="link-line self-start text-charcoal sm:self-auto">
            View all collections
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>

        <div className="mt-10 grid gap-x-5 gap-y-10 sm:grid-cols-3">
          {featured.map((collection, index) => (
            <Reveal key={collection.id} delay={index * 0.08} className="group">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => onSelectCollection(collection.slug)}
                  aria-label={`Explore ${collection.name}`}
                  className="zoom-mask relative block aspect-[3/4] w-full overflow-hidden bg-[#efece5]"
                >
                  <img
                    src={resolveImage(collection.imageUrl, collectionArtDirection(collection.slug))}
                    alt={collection.name}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-charcoal/65 via-charcoal/0 to-transparent opacity-0 transition-opacity duration-500 ease-editorial group-hover:opacity-100"
                  />
                  <span className="absolute inset-x-0 bottom-0 flex translate-y-3 items-center justify-between p-4 opacity-0 transition-all duration-500 ease-editorial group-hover:translate-y-0 group-hover:opacity-100">
                    <span className="text-[9.5px] font-medium tracking-[0.22em] uppercase text-ivory">
                      Explore chapter
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full border border-ivory/50 text-ivory">
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </span>
                  </span>
                </button>

                {onEditCollection && (
                  <button
                    type="button"
                    onClick={() => onEditCollection(collection.id)}
                    aria-label={`Edit ${collection.name}`}
                    className="absolute right-3 top-3 z-10 inline-flex h-8 items-center gap-1 bg-ivory/92 px-2.5 text-[10px] font-medium uppercase tracking-[0.12em] text-charcoal backdrop-blur-sm hover:bg-charcoal hover:text-ivory"
                  >
                    <Pencil className="h-3 w-3" strokeWidth={1.6} />
                    Edit
                  </button>
                )}
              </div>

              <div className="mt-4 flex items-start justify-between gap-4">
                <div>
                  <p className="text-[9.5px] tracking-[0.22em] uppercase text-softgrey">
                    {String(index + 1).padStart(2, '0')} — {collection.subtitle || collection.startingPriceLabel}
                  </p>
                  <h3 className="mt-1.5 font-serif text-xl text-charcoal">{collection.name}</h3>
                  <p className="mt-1 line-clamp-1 text-[12px] text-softgrey">{collection.description}</p>
                </div>
                <ArrowUpRight
                  className="mt-1 h-4 w-4 shrink-0 text-softgrey transition-colors group-hover:text-antique"
                  strokeWidth={1.5}
                />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

import {ArrowUpRight, Heart, MessageCircle} from 'lucide-react';
import {ProductCard} from '../components/product/ProductCard';
import {Reveal} from '../components/ui/Reveal';
import {useStore} from '../context/StoreContext';
import {BRAND} from '../lib/brand';

interface WishlistPageProps {
  onNavigate: (path: string) => void;
}

export function WishlistPage({onNavigate}: WishlistPageProps) {
  const {user, products, wishlistIds, authError, signInWithGoogle} = useStore();

  const saved = wishlistIds
    .map((id) => products.find((product) => product.id === id))
    .filter((product): product is NonNullable<typeof product> => Boolean(product));

  return (
    <div className="container-editorial pb-20 pt-28 sm:pt-32">
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-hairline pb-6">
        <div>
          <p className="eyebrow text-antique">Saved pieces</p>
          <h1 className="display-md mt-2">Wishlist</h1>
          <p className="mt-2 max-w-[46ch] text-[12.5px] leading-relaxed text-softgrey">
            Pieces you have set aside. Prices follow the day&rsquo;s gold rate, so a saved piece may
            move slightly between visits.
          </p>
        </div>
        <p className="font-mono text-[10.5px] tabular-nums tracking-[0.12em] uppercase text-softgrey">
          {saved.length} {saved.length === 1 ? 'piece' : 'pieces'}
        </p>
      </div>

      {!user ? (
        <div className="mx-auto mt-14 max-w-md border border-hairline bg-pure p-8 text-center">
          <Heart className="mx-auto h-6 w-6 text-antique" strokeWidth={1.3} />
          <h2 className="mt-4 font-serif text-2xl text-charcoal">Sign in to keep a wishlist</h2>
          <p className="mx-auto mt-2 max-w-[34ch] text-[12px] leading-relaxed text-softgrey">
            Saved pieces are tied to your account so they follow you between devices.
          </p>
          {authError && (
            <p className="mt-4 border border-red-200 bg-red-50 p-3 text-left text-[11.5px] text-red-700">
              {authError}
            </p>
          )}
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="btn btn-primary btn-sm mt-6"
          >
            Continue with Google
          </button>
        </div>
      ) : saved.length === 0 ? (
        <div className="mx-auto mt-14 max-w-md border border-hairline bg-pure p-8 text-center">
          <Heart className="mx-auto h-6 w-6 text-antique" strokeWidth={1.3} />
          <h2 className="mt-4 font-serif text-2xl text-charcoal">Nothing saved yet</h2>
          <p className="mx-auto mt-2 max-w-[36ch] text-[12px] leading-relaxed text-softgrey">
            Tap the heart on any piece to keep it here while you decide.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
            <button type="button" onClick={() => onNavigate('/jewellery')} className="btn btn-primary btn-sm">
              Browse jewellery
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/collections/signature')}
              className="btn btn-outline btn-sm"
            >
              The signature edit
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-5 lg:grid-cols-3 xl:grid-cols-4">
            {saved.map((product, index) => (
              <Reveal key={product.id} delay={Math.min(index, 6) * 0.04}>
                <ProductCard product={product} onNavigate={onNavigate} priority={index < 4} />
              </Reveal>
            ))}
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-hairline pt-6 sm:flex-row sm:items-center">
            <div>
              <p className="eyebrow text-antique">Deciding between pieces?</p>
              <p className="mt-1.5 max-w-[52ch] text-[12.5px] leading-relaxed text-softgrey">
                Send the wishlist to the atelier and we will photograph the actual pieces side by
                side, or arrange a private viewing at Shadman.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <a
                href={`${BRAND.whatsappUrl}?text=${encodeURIComponent(
                  `Assalam-o-Alaikum Ashraf Jewellers, I would like to ask about these pieces from my wishlist: ${saved
                    .map((product) => `${product.name} (${product.sku})`)
                    .join(', ')}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-sm"
              >
                <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
                Ask about these pieces
              </a>
              <button
                type="button"
                onClick={() => onNavigate('/jewellery')}
                className="btn btn-outline btn-sm"
              >
                Keep browsing
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

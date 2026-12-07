import {doc, runTransaction, serverTimestamp} from 'firebase/firestore';
import {ArrowLeft, ArrowUpRight, Heart, MessageCircle, Pencil, ShoppingBag, Star, Trash2} from 'lucide-react';
import {useEffect, useMemo, useRef, useState} from 'react';
import {useStore} from '../context/StoreContext';
import {Disclosure} from '../components/pdp/Disclosure';
import {PriceBreakdown} from '../components/pdp/PriceBreakdown';
import {ProductGallery} from '../components/pdp/ProductGallery';
import {RingSizeChartModal, RingSizeSelector} from '../components/pdp/RingSize';
import {RecentlyViewed} from '../components/pdp/RecentlyViewed';
import {StickyBuyBar} from '../components/pdp/StickyBuyBar';
import {TrustStrip} from '../components/pdp/TrustStrip';
import {ProductCard} from '../components/product/ProductCard';
import {Reveal} from '../components/ui/Reveal';
import {BUSINESS_PROFILE} from '../lib/businessProfile';
import {getCampaign} from '../lib/collections';
import {OperationType, db, handleFirestoreError} from '../lib/firebase';
import {calculateProductPrice, formatCurrency} from '../lib/pricing';
import {recordProductView} from '../lib/recentlyViewed';
import type {Product, ProductReview} from '../types/jewellery';

interface ProductDetailPageProps {
  slug?: string;
  onNavigate: (path: string) => void;
  onBuyNow: (product: Product) => void;
  onEditProduct: (productId: string) => void;
}

const CARE_COPY =
  'Store each piece in the pouch supplied, away from perfume, chlorine and direct sun. Wash gold in lukewarm water with a drop of mild soap, dry with a soft cloth, and bring it to the atelier once a year for a complimentary polish and prong check.';

export function ProductDetailPage({slug, onNavigate, onBuyNow, onEditProduct}: ProductDetailPageProps) {
  const {
    user,
    products,
    settings,
    isAdmin,
    addToCart,
    wishlistIds,
    authError,
    toggleWishlist,
    signInWithGoogle,
  } = useStore();

  const [addedFeedback, setAddedFeedback] = useState(false);
  const [ringSize, setRingSize] = useState<string | null>(null);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const ctaRef = useRef<HTMLDivElement>(null);

  // Review state
  const [reviewRating, setReviewRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewMessage, setReviewMessage] = useState<{type: 'ok' | 'err'; text: string} | null>(null);

  const product = useMemo(() => {
    if (!slug) return products[0];
    return products.find((p) => p.slug === slug || p.id === slug);
  }, [products, slug]);

  const recentProducts = useMemo(
    () =>
      recentIds
        .map((id) => products.find((item) => item.id === id))
        .filter((item): item is Product => Boolean(item) && item?.id !== product?.id)
        .slice(0, 4),
    [products, recentIds, product?.id]
  );

  const related = useMemo(() => {
    if (!product) return [];
    const pool = products.filter((p) => p.id !== product.id);
    const sameCollection = pool.filter((p) => p.collectionSlug === product.collectionSlug);
    const sameCategory = pool.filter(
      (p) => p.collectionSlug !== product.collectionSlug && p.category === product.category
    );
    return [...sameCollection, ...sameCategory].slice(0, 3);
  }, [product, products]);

  // Reset per-product state when navigating between pieces.
  useEffect(() => {
    setRingSize(null);
    setAddedFeedback(false);
    setReviewMessage(null);
  }, [product?.id]);

  // Recently viewed rail (localStorage; silent when storage is unavailable).
  useEffect(() => {
    if (!product) return;
    setRecentIds(recordProductView(product.id));
  }, [product?.id]);

  // Sticky mobile action bar: appears once the main CTA scrolls out of view.
  useEffect(() => {
    const target = ctaRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyBar(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      {threshold: 0, rootMargin: '-96px 0px 0px 0px'}
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [product?.id]);

  if (!product) {
    return (
      <div className="container-editorial pb-20 pt-32 text-center">
        <p className="eyebrow text-antique">Not found</p>
        <h1 className="display-md mt-3">This piece has left the atelier</h1>
        <p className="mx-auto mt-3 max-w-[46ch] text-[13px] leading-relaxed text-softgrey">
          It may have been sold, or the link may have changed. The full catalogue is a click away.
        </p>
        <button type="button" onClick={() => onNavigate('/jewellery')} className="btn btn-primary btn-sm mt-7">
          Browse jewellery
        </button>
      </div>
    );
  }

  const breakdown = calculateProductPrice(product, settings);
  const isSaved = wishlistIds.includes(product.id);
  const campaign = getCampaign(product.collectionSlug);
  const chapterName = campaign?.shortName ?? product.collectionSlug;
  const canBuy = !breakdown.isPriceOnRequest && product.availability !== 'out_of_stock';
  const priceLabel = formatCurrency(breakdown.finalPrice, settings.currency);

  const whatsappText = encodeURIComponent(
    `Assalam-o-Alaikum Ashraf Jewellers, I would like to inquire about "${product.name}" (SKU: ${product.sku}, ${product.purity}, ${product.weightGrams}g${ringSize ? `, ring size ${ringSize}` : ''}).`
  );
  const whatsappUrl = `https://wa.me/${BUSINESS_PROFILE.whatsappDigits}?text=${whatsappText}`;

  const reviews = product.reviews || [];
  const sortedReviews = [...reviews].reverse();
  const reviewCount = product.ratingCount ?? reviews.length;
  const averageRating =
    reviewCount > 0
      ? product.ratingAverage ??
        Number((reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount).toFixed(1))
      : 0;
  const hasUserReviewed = Boolean(user && reviews.some((r) => r.userId === user.uid));

  const availability =
    product.availability === 'in_stock'
      ? {label: `In stock · ${product.stockCount} available`, tone: 'text-[#3F6B4A]', dot: 'bg-[#3F6B4A]'}
      : product.availability === 'made_to_order'
        ? {label: 'Made to order · 14–21 working days', tone: 'text-antique', dot: 'bg-antique'}
        : {label: 'Currently sold out · enquire', tone: 'text-softgrey', dot: 'bg-softgrey'};

  const deliveryLine =
    product.availability === 'made_to_order'
      ? 'Made in our workshop over 14–21 working days, then delivered insured.'
      : product.availability === 'out_of_stock'
        ? 'This piece is sold out. The atelier can remake it to order on request.'
        : 'Dispatched within 2–3 working days; insured delivery across Pakistan in 3–5.';

  const shippingLine =
    breakdown.finalPrice !== null && breakdown.finalPrice >= settings.shippingThreshold
      ? 'Complimentary insured shipping on this piece.'
      : `Delivery from ${formatCurrency(settings.standardShippingFee, settings.currency)} · free above ${formatCurrency(settings.shippingThreshold, settings.currency)}.`;

  const handleAddToBag = () => {
    addToCart(product, 1);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewMessage(null);
    if (!user || !user.emailVerified) {
      setReviewMessage({type: 'err', text: 'Please sign in with Google to leave a review.'});
      return;
    }
    const cleanComment = reviewComment.trim().slice(0, 600);
    if (cleanComment.length < 3) {
      setReviewMessage({type: 'err', text: 'Please write a short comment about this piece.'});
      return;
    }

    setSubmittingReview(true);
    try {
      const productRef = doc(db, 'products', product.id);
      await runTransaction(db, async (tx) => {
        const snap = await tx.get(productRef);
        if (!snap.exists()) {
          throw new Error(
            'This product is awaiting live catalog sync. Sign in as the store owner to initialize Firestore.'
          );
        }
        const data = snap.data() as Omit<Product, 'id'>;
        const currentReviews = Array.isArray(data.reviews) ? data.reviews : [];
        if (currentReviews.length >= 50) {
          throw new Error('This piece has reached the maximum number of reviews.');
        }
        if (currentReviews.some((r) => r.userId === user.uid)) {
          throw new Error('You have already submitted a review for this piece.');
        }

        const newReview: ProductReview = {
          id: `rev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          userId: user.uid,
          userName: (user.displayName || user.email?.split('@')[0] || 'Client')
            .trim()
            .slice(0, 80),
          rating: Math.min(5, Math.max(1, Math.round(reviewRating))),
          comment: cleanComment,
          createdAt: new Date().toISOString().slice(0, 32),
        };

        const nextReviews = [...currentReviews, newReview];
        const nextCount = nextReviews.length;
        const nextAvg = Number(
          (nextReviews.reduce((sum, r) => sum + r.rating, 0) / nextCount).toFixed(2)
        );

        tx.update(productRef, {
          reviews: nextReviews,
          ratingCount: nextCount,
          ratingAverage: nextAvg,
          updatedAt: serverTimestamp(),
        });
      });

      setReviewComment('');
      setReviewRating(5);
      setReviewMessage({type: 'ok', text: 'Thank you — your review has been published.'});
    } catch (err) {
      if (err instanceof Error && !err.message.toLowerCase().includes('permission')) {
        setReviewMessage({type: 'err', text: err.message});
      } else {
        handleFirestoreError(err, OperationType.UPDATE, `products/${product.id}`);
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleRemoveReview = async (reviewId: string) => {
    if (!isAdmin) return;
    try {
      const productRef = doc(db, 'products', product.id);
      await runTransaction(db, async (tx) => {
        const snap = await tx.get(productRef);
        if (!snap.exists()) return;
        const data = snap.data() as Omit<Product, 'id'>;
        const currentReviews = Array.isArray(data.reviews) ? data.reviews : [];
        const nextReviews = currentReviews.filter((r) => r.id !== reviewId);
        const nextCount = nextReviews.length;
        const nextAvg =
          nextCount > 0
            ? Number((nextReviews.reduce((sum, r) => sum + r.rating, 0) / nextCount).toFixed(2))
            : 0;
        tx.update(productRef, {
          reviews: nextReviews,
          ratingCount: nextCount,
          ratingAverage: nextAvg,
          updatedAt: serverTimestamp(),
        });
      });
      setReviewMessage({type: 'ok', text: 'Review removed.'});
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `products/${product.id}`);
    }
  };

  return (
    <div className="pb-28 lg:pb-16">
      {/* Breadcrumb ------------------------------------------------------ */}
      <div className="container-editorial pt-28 sm:pt-32">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-[9.5px] tracking-[0.18em] uppercase text-softgrey"
          >
            <button type="button" onClick={() => onNavigate('/')} className="hover:text-charcoal">
              Home
            </button>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              onClick={() => onNavigate(`/collections/${product.collectionSlug}`)}
              className="hover:text-charcoal"
            >
              {chapterName}
            </button>
            <span aria-hidden="true">/</span>
            <span className="max-w-[46vw] truncate text-charcoal">{product.name}</span>
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate(`/collections/${product.collectionSlug}`)}
              className="inline-flex items-center gap-1.5 text-[9.5px] tracking-[0.14em] uppercase text-softgrey transition-colors hover:text-charcoal"
            >
              <ArrowLeft className="h-3 w-3" strokeWidth={1.6} />
              Back to chapter
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => onEditProduct(product.id)}
                className="inline-flex h-8 items-center gap-1.5 border border-hairline px-3 text-[9.5px] font-medium tracking-[0.14em] uppercase text-antique transition-colors hover:border-charcoal hover:bg-charcoal hover:text-ivory"
              >
                <Pencil className="h-3 w-3" strokeWidth={1.6} />
                Edit
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Gallery + purchase rail ---------------------------------------- */}
      <div className="container-editorial mt-8 grid gap-10 lg:grid-cols-2 lg:gap-14">
        <div className="lg:sticky lg:top-[124px] lg:self-start">
          <ProductGallery images={product.images} name={product.name} sku={product.sku} />
        </div>

        <div>
          <p className="text-[9.5px] tracking-[0.2em] uppercase text-softgrey">
            {chapterName} · {product.sku}
          </p>
          <h1 className="display-md mt-2.5">{product.name}</h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
            <button
              type="button"
              onClick={() =>
                document.getElementById('reviews')?.scrollIntoView({behavior: 'smooth', block: 'start'})
              }
              className="inline-flex items-center gap-2 text-[11px] text-charcoal/70 transition-colors hover:text-charcoal"
            >
              <span className="flex items-center gap-0.5 text-antique" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className="h-3 w-3"
                    fill={n <= Math.round(averageRating) ? 'currentColor' : 'none'}
                    strokeWidth={1.4}
                  />
                ))}
              </span>
              {reviewCount > 0 ? (
                <>
                  <span className="font-mono tabular-nums">{averageRating.toFixed(1)}</span>
                  <span className="text-softgrey">
                    ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
                  </span>
                </>
              ) : (
                <span className="text-softgrey">No reviews yet</span>
              )}
            </button>
            <p className={`inline-flex items-center gap-2 text-[11px] ${availability.tone}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${availability.dot}`} aria-hidden="true" />
              {availability.label}
            </p>
          </div>

          <div className="mt-5 border-y border-hairline py-5">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <p className="font-mono text-[26px] leading-none tabular-nums text-charcoal">
                {priceLabel}
              </p>
              {breakdown.isPriceOnRequest && (
                <p className="text-[11px] text-softgrey">Quoted individually by the atelier</p>
              )}
            </div>
            <p className="mt-2 text-[10.5px] leading-relaxed text-softgrey">
              {breakdown.isPriceOnRequest
                ? 'Bridal suites are priced after stones and weight are agreed.'
                : `${product.purity} at ${formatCurrency(breakdown.ratePerGram, settings.currency)}/g · making charges included`}
            </p>
          </div>

          <p className="mt-5 line-clamp-3 text-[13px] leading-[1.85] text-charcoal/80">
            {product.description}
          </p>

          {/* Specs */}
          <dl className="mt-6 grid grid-cols-2 gap-x-6">
            {[
              {label: 'Purity', value: product.purity},
              {label: 'Net weight', value: `${product.weightGrams.toFixed(2)} g`},
              {
                label: 'Making',
                value:
                  product.makingChargeType === 'per_gram'
                    ? `${formatCurrency(product.makingChargeValue, settings.currency)}/g`
                    : formatCurrency(product.makingChargeValue, settings.currency),
              },
              {
                label: 'Stones',
                value: product.stoneCharge > 0 ? 'Set by hand' : 'None',
              },
              {label: 'Finish', value: product.finish},
              {label: 'Hallmark', value: product.hallmark},
            ].map((spec) => (
              <div key={spec.label} className="border-t border-hairline py-2.5">
                <dt className="text-[9px] tracking-[0.18em] uppercase text-softgrey">{spec.label}</dt>
                <dd className="mt-1 text-[11.5px] text-charcoal">{spec.value}</dd>
              </div>
            ))}
          </dl>

          {product.category === 'rings' && (
            <div className="mt-6">
              <RingSizeSelector
                value={ringSize}
                onChange={setRingSize}
                onOpenChart={() => setSizeChartOpen(true)}
              />
            </div>
          )}

          {/* Delivery + shipping */}
          <div className="mt-6 border-t border-hairline pt-4">
            <p className="text-[11.5px] leading-relaxed text-charcoal/80">{deliveryLine}</p>
            <p className="mt-1 text-[10.5px] leading-relaxed text-softgrey">{shippingLine}</p>
          </div>

          {/* CTAs */}
          <div ref={ctaRef} className="mt-6 space-y-2.5">
            {canBuy ? (
              <>
                <button type="button" onClick={handleAddToBag} className="btn btn-primary btn-block">
                  <ShoppingBag className="h-4 w-4" strokeWidth={1.5} />
                  {addedFeedback ? 'Added to bag' : 'Add to bag'}
                </button>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onBuyNow(product)}
                    className="btn btn-outline btn-block"
                  >
                    Buy now
                  </button>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline btn-block"
                  >
                    <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
                    Talk to an expert
                  </a>
                </div>
              </>
            ) : (
              <>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary btn-block"
                >
                  <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
                  {product.availability === 'out_of_stock'
                    ? 'Enquire about a remake'
                    : 'Request a quotation'}
                </a>
                <a href={BUSINESS_PROFILE.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-block">
                  Book a private viewing
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </a>
              </>
            )}

            <button
              type="button"
              onClick={() => void toggleWishlist(product.id)}
              aria-pressed={isSaved}
              className="flex w-full items-center justify-center gap-2 py-2.5 text-[10px] tracking-[0.16em] uppercase text-charcoal/65 transition-colors hover:text-charcoal"
            >
              <Heart className="h-3.5 w-3.5" strokeWidth={1.5} fill={isSaved ? 'currentColor' : 'none'} />
              {isSaved ? 'Saved to wishlist' : 'Save to wishlist'}
            </button>
          </div>

          <div className="mt-5">
            <TrustStrip />
          </div>

          {/* Accordions */}
          <div className="mt-2">
            <Disclosure title="Price breakdown" defaultOpen meta="Rate · weight · making">
              <PriceBreakdown product={product} breakdown={breakdown} settings={settings} />
            </Disclosure>
            <Disclosure title="Craftsmanship & care" meta={product.craftsmanship}>
              <p>
                {product.craftsmanship} in {product.finish.toLowerCase().replace(' gold', '')} gold,
                finished and hallmarked as {product.hallmark}. Each piece is made in our Shadman
                workshop rather than outsourced.
              </p>
              <p className="mt-3">{CARE_COPY}</p>
            </Disclosure>
            <Disclosure title="Delivery & returns" meta="Insured, Pakistan-wide">
              <p>{deliveryLine}</p>
              <p className="mt-3">
                Every parcel is insured, requires a signature and travels with its hallmarking
                certificate and invoice. Unworn pieces can be exchanged within seven days; bespoke
                and resized commissions are final, but the first resizing is complimentary.
              </p>
            </Disclosure>
            <Disclosure title="Certification" meta={product.purity === 'Diamond-18K' ? 'Grading report' : '916 hallmark'}>
              {product.purity === 'Diamond-18K' ? (
                <p>
                  Diamonds are supplied with their grading report and a stone schedule; the 18K gold
                  is stamped 750. We will read the certificate with you at the atelier before the
                  piece is boxed.
                </p>
              ) : (
                <p>
                  Stamped {product.hallmark} and weighed on a calibrated scale in front of you. The
                  invoice records the net weight, the day&rsquo;s rate and the making charge, so the
                  valuation is auditable if you ever insure or resell the piece.
                </p>
              )}
            </Disclosure>
          </div>
        </div>
      </div>

      {/* Reviews --------------------------------------------------------- */}
      <section id="reviews" className="container-editorial scroll-mt-[120px] pt-16 sm:pt-20">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-5">
          <div>
            <p className="eyebrow text-antique">Client impressions</p>
            <h2 className="display-md mt-2">Reviews</h2>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-charcoal/70">
            <span className="flex items-center gap-0.5 text-antique" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  className="h-3.5 w-3.5"
                  fill={n <= Math.round(averageRating) ? 'currentColor' : 'none'}
                  strokeWidth={1.4}
                />
              ))}
            </span>
            <span className="font-mono tabular-nums">
              {reviewCount > 0 ? `${averageRating.toFixed(1)} / 5.0` : 'No ratings yet'}
            </span>
            <span className="text-softgrey">
              ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
            </span>
          </div>
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <h3 className="font-serif text-2xl text-charcoal">Share your experience</h3>

            {!user ? (
              <div className="mt-3 space-y-4">
                <p className="text-[12.5px] leading-relaxed text-softgrey">
                  Sign in with Google to rate this piece and share feedback with other Ashraf
                  Jewellers clients.
                </p>
                {authError && (
                  <p className="border border-red-200 bg-red-50 p-3 text-[11.5px] text-red-700">
                    {authError}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="btn btn-primary btn-sm"
                >
                  Sign in with Google
                </button>
              </div>
            ) : hasUserReviewed ? (
              <p className="mt-3 border border-hairline bg-pure p-4 text-[12px] leading-relaxed text-charcoal/70">
                Thank you, {user.displayName || 'valued client'}. You have already reviewed{' '}
                {product.name}.
              </p>
            ) : (
              <form onSubmit={(e) => void handleSubmitReview(e)} className="mt-4 space-y-4">
                <div>
                  <p className="text-[9px] tracking-[0.18em] uppercase text-softgrey">Your rating</p>
                  <div className="mt-2 flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const active = star <= (hoverRating ?? reviewRating);
                      return (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(null)}
                          aria-label={`Rate ${star} out of 5 stars`}
                          className="p-0.5 text-antique transition-transform hover:scale-110"
                        >
                          <Star className="h-5 w-5" fill={active ? 'currentColor' : 'none'} strokeWidth={1.3} />
                        </button>
                      );
                    })}
                    <span className="ml-2 font-mono text-[11px] text-softgrey">
                      {hoverRating ?? reviewRating} / 5
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="review-comment"
                    className="block text-[9px] tracking-[0.18em] uppercase text-softgrey"
                  >
                    Your comment
                  </label>
                  <textarea
                    id="review-comment"
                    required
                    rows={4}
                    maxLength={600}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Craftsmanship, finish, weight, or the gifting experience…"
                    className="mt-2 w-full border border-hairline bg-pure p-3 text-[12px] text-charcoal placeholder:text-charcoal/35 focus:border-antique focus:outline-none"
                  />
                </div>

                {reviewMessage && (
                  <p
                    className={
                      reviewMessage.type === 'ok'
                        ? 'border border-hairline bg-pure p-3 text-[11.5px] text-antique'
                        : 'border border-red-200 bg-red-50 p-3 text-[11.5px] text-red-700'
                    }
                  >
                    {reviewMessage.text}
                  </p>
                )}

                <button type="submit" disabled={submittingReview} className="btn btn-primary btn-sm">
                  {submittingReview ? 'Submitting…' : 'Submit review'}
                </button>
              </form>
            )}
          </div>

          <div className="lg:col-span-7">
            {sortedReviews.length === 0 ? (
              <div className="border border-hairline bg-pure p-8 text-center">
                <p className="font-serif text-xl text-charcoal">No reviews yet</p>
                <p className="mx-auto mt-2 max-w-[38ch] text-[12px] leading-relaxed text-softgrey">
                  Be the first to write about this piece — or ask the atelier for photographs of the
                  actual item before you order.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-hairline border-y border-hairline">
                {sortedReviews.map((rev) => (
                  <li key={rev.id} className="py-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span className="text-[11.5px] font-medium text-charcoal">{rev.userName}</span>
                        <span className="flex items-center gap-0.5 text-antique" aria-hidden="true">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star
                              key={n}
                              className="h-3 w-3"
                              fill={n <= rev.rating ? 'currentColor' : 'none'}
                              strokeWidth={1.4}
                            />
                          ))}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[10.5px] tabular-nums text-softgrey">
                          {rev.createdAt.slice(0, 10)}
                        </span>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => void handleRemoveReview(rev.id)}
                            aria-label={`Delete review by ${rev.userName}`}
                            className="text-softgrey transition-colors hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="mt-2 max-w-[68ch] text-[12.5px] leading-[1.8] text-charcoal/80">
                      {rev.comment}
                    </p>
                  </li>
                ))}
              </ul>
            )}

            {reviewMessage && sortedReviews.length > 0 && (
              <p
                className={
                  reviewMessage.type === 'ok'
                    ? 'mt-3 text-[11.5px] text-antique'
                    : 'mt-3 text-[11.5px] text-red-700'
                }
              >
                {reviewMessage.text}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Related ---------------------------------------------------------- */}
      {related.length > 0 && (
        <section className="container-editorial pt-16 sm:pt-20">
          <div className="flex items-end justify-between gap-4 border-b border-hairline pb-5">
            <div>
              <p className="eyebrow text-antique">Companion pieces</p>
              <h2 className="display-md mt-2">Worn well together</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(`/collections/${product.collectionSlug}`)}
              className="link-line self-start text-charcoal sm:self-auto"
            >
              All {chapterName.toLowerCase()} pieces
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-5 lg:grid-cols-3">
            {related.map((item, index) => (
              <Reveal key={item.id} delay={index * 0.05}>
                <ProductCard product={item} onNavigate={onNavigate} priority={index === 0} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      <RecentlyViewed products={recentProducts} onNavigate={onNavigate} />

      <RingSizeChartModal open={sizeChartOpen} onClose={() => setSizeChartOpen(false)} />
      <StickyBuyBar
        show={showStickyBar}
        name={product.name}
        priceLabel={priceLabel}
        canBuy={canBuy}
        added={addedFeedback}
        whatsappUrl={whatsappUrl}
        onAdd={handleAddToBag}
      />
    </div>
  );
}

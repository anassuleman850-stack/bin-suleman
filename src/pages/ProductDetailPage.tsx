import {doc, runTransaction, serverTimestamp} from 'firebase/firestore';
import {
  ArrowLeft,
  Heart,
  MessageCircle,
  Pencil,
  ShoppingBag,
  Star,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {useStore} from '../context/StoreContext';
import {BUSINESS_PROFILE} from '../lib/businessProfile';
import {OperationType, db, handleFirestoreError} from '../lib/firebase';
import {calculateProductPrice, formatCurrency} from '../lib/pricing';
import type {Product, ProductReview} from '../types/jewellery';

interface ProductDetailPageProps {
  slug?: string;
  onNavigate: (path: string) => void;
  onBuyNow: (product: Product) => void;
  onEditProduct: (productId: string) => void;
}

export function ProductDetailPage({
  slug,
  onNavigate,
  onBuyNow,
  onEditProduct,
}: ProductDetailPageProps) {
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
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({x: 50, y: 50});
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Review state
  const [reviewRating, setReviewRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewMessage, setReviewMessage] = useState<{type: 'ok' | 'err'; text: string} | null>(
    null
  );

  const product = useMemo(
    () => products.find((p) => p.slug === slug || p.id === slug) || products[0],
    [products, slug]
  );

  const related = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.id !== product.id && p.collectionSlug === product.collectionSlug)
      .slice(0, 3);
  }, [product, products]);

  if (!product) {
    return (
      <div className="pt-28 pb-16 px-4 sm:px-8 max-w-[1360px] mx-auto text-center">
        <p className="font-serif text-3xl">Piece not found</p>
        <button
          type="button"
          onClick={() => onNavigate('/collections')}
          className="mt-4 px-6 py-2.5 rounded-full bg-[#25231F] text-white text-xs uppercase tracking-wider cursor-pointer"
        >
          Back to Collections
        </button>
      </div>
    );
  }

  const breakdown = calculateProductPrice(product, settings);
  const isSaved = wishlistIds.includes(product.id);
  const images = product.images.length > 0 ? product.images : [settings.heroImage];
  const currentImg = images[activeImageIdx % images.length];

  const whatsappText = encodeURIComponent(
    `Assalam-o-Alaikum Ashraf Jewellers, I would like to inquire about "${product.name}" (SKU: ${product.sku}, ${product.purity}, ${product.weightGrams}g).`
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
    <div className="pt-24 pb-16 px-4 sm:px-8">
      <div className="max-w-[1360px] mx-auto space-y-12">
        {/* Top Breadcrumb & Admin Quick Edit */}
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate(`/collections/${product.collectionSlug}`)}
            className="inline-flex items-center gap-2 text-xs text-[#25231F]/75 hover:text-[#25231F] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to {product.collectionSlug} Collection
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => onEditProduct(product.id)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#C6A15B]/50 text-[#C6A15B] text-[11px] font-medium tracking-[0.12em] uppercase hover:bg-[#C6A15B] hover:text-white transition-colors cursor-pointer"
            >
              <Pencil className="w-3 h-3" />
              Edit Piece in Admin
            </button>
          )}
        </div>

        {/* Main 2-Column Product Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Sticky Gallery Left */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 bg-white rounded-[28px] border border-[#E4E0D8] p-5 sm:p-7 space-y-4">
            <div
              onClick={() => setIsZoomed((z) => !z)}
              onMouseMove={(e) => {
                if (!isZoomed) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * 100;
                const y = ((e.clientY - rect.top) / rect.height) * 100;
                setZoomOrigin({x, y});
              }}
              className={`relative aspect-[4/3] lg:aspect-square rounded-[20px] overflow-hidden bg-[#EFECE5] ${
                isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
              }`}
            >
              <img
                src={currentImg}
                alt={product.name}
                referrerPolicy="no-referrer"
                style={
                  isZoomed
                    ? {transform: 'scale(1.9)', transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`}
                    : undefined
                }
                className="w-full h-full object-cover transition-transform duration-200 ease-out"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsZoomed((z) => !z);
                }}
                aria-label={isZoomed ? 'Zoom out' : 'Zoom in'}
                className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-white/90 text-[#25231F] flex items-center justify-center shadow-sm cursor-pointer"
              >
                {isZoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
              </button>
            </div>

            {images.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {images.map((img, i) => (
                  <button
                    key={`${img}-${i}`}
                    type="button"
                    onClick={() => {
                      setActiveImageIdx(i);
                      setIsZoomed(false);
                    }}
                    className={`w-16 h-16 rounded-xl overflow-hidden border transition-all shrink-0 cursor-pointer ${
                      i === activeImageIdx
                        ? 'border-[#25231F] ring-1 ring-[#25231F]'
                        : 'border-[#E4E0D8] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${product.name} view ${i + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Contiguous Purchase Module Right */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-[11px] font-mono tracking-[0.16em] uppercase text-[#25231F]/55">
                {product.sku} · {product.collectionSlug} Collection
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl text-[#25231F] mt-2 leading-tight">
                {product.name}
              </h1>
              {reviewCount > 0 && (
                <div className="mt-2.5 flex items-center gap-2 text-xs text-[#25231F]/75">
                  <div className="flex items-center gap-0.5 text-[#C6A15B]">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className="w-3.5 h-3.5"
                        fill={n <= Math.round(averageRating) ? 'currentColor' : 'none'}
                      />
                    ))}
                  </div>
                  <span className="font-mono tabular-nums font-medium">
                    {averageRating.toFixed(1)}
                  </span>
                  <span className="text-[#25231F]/50">
                    ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
                  </span>
                </div>
              )}
              <div className="mt-4 flex items-baseline justify-between gap-4">
                <p className="font-mono tabular-nums text-2xl font-medium text-[#25231F]">
                  {formatCurrency(breakdown.finalPrice, settings.currency)}
                </p>
                <span className="text-xs text-[#25231F]/65">
                  {product.availability === 'in_stock'
                    ? `In Stock (${product.stockCount} available)`
                    : product.availability === 'made_to_order'
                      ? 'Made to Order (10–14 days)'
                      : 'Currently Unavailable'}
                </span>
              </div>
              <p className="text-sm text-[#25231F]/75 mt-4 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Gold Price Breakdown */}
            <div className="bg-white rounded-[24px] border border-[#E4E0D8] p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#C6A15B]">
                  Gold &amp; Valuation Breakdown
                </span>
                <span className="text-[10px] font-mono text-[#25231F]/50">{product.purity}</span>
              </div>
              <dl className="space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <dt className="text-[#25231F]/60">Net Weight</dt>
                  <dd className="font-mono tabular-nums">{product.weightGrams.toFixed(2)} g</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#25231F]/60">Atelier Gold Rate ({product.purity})</dt>
                  <dd className="font-mono tabular-nums">
                    {formatCurrency(breakdown.ratePerGram, settings.currency)}/g
                  </dd>
                </div>
                {!breakdown.isPriceOnRequest && product.fixedPriceOverride === 0 && (
                  <>
                    <div className="flex justify-between">
                      <dt className="text-[#25231F]/60">Gold Value</dt>
                      <dd className="font-mono tabular-nums">
                        {formatCurrency(breakdown.goldValue, settings.currency)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#25231F]/60">Making Charges</dt>
                      <dd className="font-mono tabular-nums">
                        {formatCurrency(breakdown.makingCharges, settings.currency)}
                      </dd>
                    </div>
                    {breakdown.stoneCharges > 0 && (
                      <div className="flex justify-between">
                        <dt className="text-[#25231F]/60">Diamond / Stone Charges</dt>
                        <dd className="font-mono tabular-nums">
                          {formatCurrency(breakdown.stoneCharges, settings.currency)}
                        </dd>
                      </div>
                    )}
                  </>
                )}
              </dl>
              <p className="text-[10px] text-[#25231F]/45 mt-3 pt-3 border-t border-[#E4E0D8]">
                {settings.rateSourceNote}
              </p>
            </div>

            {/* Specifications */}
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="bg-white rounded-2xl border border-[#E4E0D8] p-4">
                <span className="text-[10px] uppercase tracking-[0.12em] text-[#25231F]/50 block">
                  Craftsmanship
                </span>
                <span className="font-medium mt-1 block">{product.craftsmanship}</span>
              </div>
              <div className="bg-white rounded-2xl border border-[#E4E0D8] p-4">
                <span className="text-[10px] uppercase tracking-[0.12em] text-[#25231F]/50 block">
                  Finish
                </span>
                <span className="font-medium mt-1 block">{product.finish}</span>
              </div>
              <div className="bg-white rounded-2xl border border-[#E4E0D8] p-4">
                <span className="text-[10px] uppercase tracking-[0.12em] text-[#25231F]/50 block">
                  Hallmark
                </span>
                <span className="font-medium mt-1 block">{product.hallmark}</span>
              </div>
            </div>

            {/* Purchase CTAs */}
            <div className="flex flex-col gap-3 pt-2">
              <div className="flex flex-wrap items-center gap-3">
                {!product.priceOnRequest && product.availability !== 'out_of_stock' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        addToCart(product, 1);
                        setAddedFeedback(true);
                        setTimeout(() => setAddedFeedback(false), 1800);
                      }}
                      className="flex-1 min-w-[180px] h-12 px-6 rounded-full bg-[#25231F] text-white text-[11px] font-medium tracking-[0.16em] uppercase hover:bg-[#C6A15B] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      {addedFeedback ? 'Added to Bag' : 'Add to Bag'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onBuyNow(product)}
                      className="h-12 px-7 rounded-full bg-white border border-[#25231F] text-[#25231F] text-[11px] font-medium tracking-[0.16em] uppercase hover:bg-[#25231F] hover:text-white transition-colors cursor-pointer"
                    >
                      Buy Now
                    </button>
                  </>
                ) : (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 h-12 px-6 rounded-full bg-[#25231F] text-white text-[11px] font-medium tracking-[0.16em] uppercase hover:bg-[#C6A15B] transition-colors flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Request Custom Quotation via WhatsApp
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => void toggleWishlist(product.id)}
                  aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
                  className={`w-12 h-12 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                    isSaved
                      ? 'bg-[#25231F] border-[#25231F] text-[#C6A15B]'
                      : 'bg-white border-[#E4E0D8] text-[#25231F] hover:border-[#25231F]'
                  }`}
                >
                  <Heart className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                </button>
              </div>

              {!product.priceOnRequest && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-11 px-5 rounded-full border border-[#E4E0D8] bg-white text-[#25231F]/80 text-xs flex items-center justify-center gap-2 hover:border-[#25231F] transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#C6A15B]" />
                  Order or Customize on WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Customer Reviews & Star Ratings */}
        <section className="pt-10 border-t border-[#E4E0D8] space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#C6A15B]">
                CLIENT IMPRESSIONS
              </p>
              <h2 className="font-serif text-3xl text-[#25231F] mt-1">
                Reviews &amp; Ratings
              </h2>
            </div>

            <div className="bg-white rounded-full border border-[#E4E0D8] px-5 py-2.5 flex items-center gap-3 text-xs">
              <div className="flex items-center gap-0.5 text-[#C6A15B]">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className="w-3.5 h-3.5"
                    fill={n <= Math.round(averageRating) ? 'currentColor' : 'none'}
                  />
                ))}
              </div>
              <span className="font-mono tabular-nums font-medium text-[#25231F]">
                {reviewCount > 0 ? `${averageRating.toFixed(1)} / 5.0` : 'No ratings yet'}
              </span>
              <span className="text-[#25231F]/50">
                ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Write a Review Card */}
            <div className="lg:col-span-5 bg-white rounded-[24px] border border-[#E4E0D8] p-6 space-y-4">
              <h3 className="font-serif text-2xl text-[#25231F]">Share Your Experience</h3>

              {!user ? (
                <div className="space-y-4">
                  <p className="text-xs text-[#25231F]/65 leading-relaxed">
                    Sign in with your Google account to rate this piece and share feedback with
                    fellow Ashraf Jewellers clients.
                  </p>
                  {authError && (
                    <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
                      {authError}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => void signInWithGoogle()}
                    className="px-6 py-2.5 rounded-full bg-[#25231F] text-white text-[11px] font-medium tracking-[0.14em] uppercase hover:bg-[#C6A15B] transition-colors cursor-pointer"
                  >
                    Sign in with Google
                  </button>
                </div>
              ) : hasUserReviewed ? (
                <p className="text-xs text-[#25231F]/70 bg-[#F8F6F1] rounded-2xl p-4 leading-relaxed">
                  Thank you, {user.displayName || 'valued client'}. You have already submitted a
                  review for {product.name}.
                </p>
              ) : (
                <form onSubmit={(e) => void handleSubmitReview(e)} className="space-y-4">
                  <div>
                    <label className="text-[10px] uppercase tracking-[0.14em] text-[#25231F]/55 block mb-2">
                      Your Star Rating
                    </label>
                    <div className="flex items-center gap-1.5">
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
                            className="p-1 text-[#C6A15B] transition-transform hover:scale-110 cursor-pointer"
                          >
                            <Star className="w-5 h-5" fill={active ? 'currentColor' : 'none'} />
                          </button>
                        );
                      })}
                      <span className="ml-2 font-mono text-xs text-[#25231F]/65">
                        {hoverRating ?? reviewRating} / 5
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase tracking-[0.14em] text-[#25231F]/55 block mb-1.5">
                      Your Comment *
                    </label>
                    <textarea
                      required
                      rows={3}
                      maxLength={600}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Describe the craftsmanship, finish, weight, or gifting experience..."
                      className="w-full p-3.5 rounded-2xl border border-[#E4E0D8] text-xs focus:outline-none focus:border-[#25231F]"
                    />
                  </div>

                  {reviewMessage && (
                    <p
                      className={`text-xs rounded-xl px-3 py-2 ${
                        reviewMessage.type === 'ok'
                          ? 'bg-[#F8F6F1] text-[#8A6A2B]'
                          : 'bg-red-50 text-red-700 border border-red-200'
                      }`}
                    >
                      {reviewMessage.text}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="px-6 py-2.5 rounded-full bg-[#25231F] text-white text-[11px] font-medium tracking-[0.14em] uppercase hover:bg-[#C6A15B] disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              )}
            </div>

            {/* Published Reviews List */}
            <div className="lg:col-span-7 space-y-3">
              {sortedReviews.length === 0 ? (
                <div className="bg-white rounded-[24px] border border-[#E4E0D8] p-8 text-center text-xs text-[#25231F]/55">
                  No client reviews yet for this creation. Be the first to share your rating and
                  impressions.
                </div>
              ) : (
                sortedReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="bg-white rounded-[22px] border border-[#E4E0D8] p-5 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span className="font-medium text-xs text-[#25231F]">{rev.userName}</span>
                        <div className="flex items-center gap-0.5 text-[#C6A15B]">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star
                              key={n}
                              className="w-3 h-3"
                              fill={n <= rev.rating ? 'currentColor' : 'none'}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[11px] text-[#25231F]/45">
                          {rev.createdAt.slice(0, 10)}
                        </span>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => void handleRemoveReview(rev.id)}
                            aria-label={`Delete review by ${rev.userName}`}
                            className="text-red-700 hover:text-red-900 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-[#25231F]/75 leading-relaxed">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Related Pieces */}
        {related.length > 0 && (
          <div className="pt-10 border-t border-[#E4E0D8]">
            <h2 className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#25231F]/70 mb-6">
              COMPANION PIECES
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {related.map((item) => {
                const p = calculateProductPrice(item, settings).finalPrice;
                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      setActiveImageIdx(0);
                      setIsZoomed(false);
                      onNavigate(`/product/${item.slug}`);
                    }}
                    className="bg-white rounded-[24px] border border-[#E4E0D8] overflow-hidden cursor-pointer group"
                  >
                    <div className="aspect-[4/3] bg-[#EFECE5] overflow-hidden">
                      <img
                        src={item.images[0]}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-5 flex items-center justify-between gap-3">
                      <p className="font-serif text-lg text-[#25231F] truncate">{item.name}</p>
                      <span className="font-mono text-xs text-[#C6A15B] shrink-0">
                        {formatCurrency(p, settings.currency)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

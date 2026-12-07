import {doc, getDoc} from 'firebase/firestore';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowRight, MessageCircle, Minus, Plus, Tag, X} from 'lucide-react';
import {useEffect, useMemo, useRef, useState} from 'react';
import {useStore} from '../context/StoreContext';
import {BUSINESS_PROFILE} from '../lib/businessProfile';
import {EASE} from '../lib/motion';
import {db} from '../lib/firebase';
import {resolveImage} from '../lib/images';
import {calculateProductPrice, formatCurrency} from '../lib/pricing';
import {DEFAULT_COUPONS} from '../lib/seedData';
import type {Coupon} from '../types/jewellery';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  appliedCoupon: Coupon | null;
  onApplyCoupon: (coupon: Coupon | null) => void;
  onProceedToCheckout: () => void;
  onBrowse: () => void;
}

export function CartDrawer({
  open,
  onClose,
  appliedCoupon,
  onApplyCoupon,
  onProceedToCheckout,
  onBrowse,
}: CartDrawerProps) {
  const {cart, settings, updateCartQty, removeFromCart} = useStore();
  const [couponInput, setCouponInput] = useState('');
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const price = calculateProductPrice(item.product, settings).finalPrice ?? 0;
      return sum + price * item.quantity;
    }, 0);
  }, [cart, settings]);

  const discountAmount = useMemo(() => {
    if (!appliedCoupon || !appliedCoupon.active) return 0;
    if (subtotal < appliedCoupon.minOrderAmount) return 0;
    if (appliedCoupon.discountType === 'percentage') {
      return Math.round((subtotal * appliedCoupon.discountValue) / 100);
    }
    return Math.min(subtotal, Math.round(appliedCoupon.discountValue));
  }, [appliedCoupon, subtotal]);

  const shippingFee =
    subtotal === 0 || subtotal >= settings.shippingThreshold ? 0 : settings.standardShippingFee;
  const total = Math.max(0, subtotal - discountAmount + shippingFee);

  const remainingForFreeShipping = Math.max(0, settings.shippingThreshold - subtotal);
  const shippingProgress =
    settings.shippingThreshold > 0
      ? Math.min(100, Math.round((subtotal / settings.shippingThreshold) * 100))
      : 100;

  // Close on Escape + lock background scroll while open.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      // Keep keyboard focus inside the drawer while it is open.
      if (event.key === 'Tab' && panelRef.current) {
        const focusable = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'
          )
        ).filter((node) => node.offsetParent !== null);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement as HTMLElement | null;
        if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus();
        } else if (event.shiftKey && (active === first || !panelRef.current.contains(active))) {
          event.preventDefault();
          last.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => closeRef.current?.focus(), 220);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
      window.clearTimeout(timer);
    };
  }, [open, onClose]);

  const handleValidateCoupon = async () => {
    const code = couponInput.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!code) return;
    setCheckingCoupon(true);
    setCouponMessage(null);
    try {
      const snap = await getDoc(doc(db, 'coupons', code));
      let found: Coupon | null = snap.exists() ? (snap.data() as Coupon) : null;
      if (!found) {
        found = DEFAULT_COUPONS.find((c) => c.code === code) ?? null;
      }
      if (!found || !found.active) {
        onApplyCoupon(null);
        setCouponMessage('Coupon code is invalid or inactive.');
      } else if (subtotal < found.minOrderAmount) {
        onApplyCoupon(null);
        setCouponMessage(
          `Minimum order ${formatCurrency(found.minOrderAmount, settings.currency)} required.`
        );
      } else {
        onApplyCoupon(found);
        setCouponMessage(`Applied ${found.code}.`);
      }
    } catch {
      const fallback = DEFAULT_COUPONS.find((c) => c.code === code) ?? null;
      if (fallback && fallback.active && subtotal >= fallback.minOrderAmount) {
        onApplyCoupon(fallback);
        setCouponMessage(`Applied ${fallback.code}.`);
      } else {
        setCouponMessage('Could not verify coupon code.');
      }
    } finally {
      setCheckingCoupon(false);
    }
  };

  const whatsappSummary = encodeURIComponent(
    `Assalam-o-Alaikum Ashraf Jewellers, I would like to order:\n${cart
      .map(
        (i) =>
          `- ${i.quantity}x ${i.product.name} (${i.product.sku}, ${formatCurrency(
            calculateProductPrice(i.product, settings).finalPrice,
            settings.currency
          )})`
      )
      .join('\n')}\nTotal: ${formatCurrency(total, settings.currency)}`
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.25, ease: EASE}}
          className="fixed inset-0 z-[70] flex justify-end bg-charcoal/50 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping bag"
          onClick={onClose}
        >
          <motion.aside
            ref={panelRef}
            initial={{x: '100%'}}
            animate={{x: 0}}
            exit={{x: '100%'}}
            transition={{duration: 0.38, ease: EASE}}
            onClick={(event) => event.stopPropagation()}
            className="flex h-full w-full max-w-[480px] flex-col border-l border-hairline bg-ivory"
          >
            <header className="flex items-center justify-between border-b border-hairline px-5 py-5 sm:px-6">
              <div>
                <p className="eyebrow text-antique">Your selection</p>
                <h2 className="mt-1 font-serif text-2xl leading-none text-charcoal">
                  Shopping bag
                  {cart.length > 0 && (
                    <span className="ml-2 font-sans text-[11px] tracking-[0.1em] text-softgrey align-middle">
                      ({cart.reduce((sum, item) => sum + item.quantity, 0)})
                    </span>
                  )}
                </h2>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close shopping bag"
                className="flex h-10 w-10 items-center justify-center border border-hairline text-charcoal transition-colors hover:bg-charcoal hover:text-ivory"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </header>

            {cart.length > 0 && (
              <div className="border-b border-hairline px-5 py-3.5 sm:px-6">
                {remainingForFreeShipping > 0 ? (
                  <p className="text-[10.5px] leading-relaxed text-charcoal/75">
                    You are{' '}
                    <span className="font-mono tabular-nums text-charcoal">
                      {formatCurrency(remainingForFreeShipping, settings.currency)}
                    </span>{' '}
                    from complimentary insured delivery.
                  </p>
                ) : (
                  <p className="text-[10.5px] leading-relaxed text-antique">
                    Complimentary insured delivery unlocked.
                  </p>
                )}
                <div
                  className="mt-2 h-[3px] w-full bg-hairline"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={shippingProgress}
                  aria-label="Progress to complimentary delivery"
                >
                  <div
                    className="h-full bg-champagne transition-[width] duration-700 ease-editorial"
                    style={{width: `${shippingProgress}%`}}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto">
              {cart.length === 0 ? (
                <div className="px-6 py-20 text-center">
                  <p className="font-serif text-2xl text-charcoal">Your bag is empty</p>
                  <p className="mx-auto mt-2 max-w-[30ch] text-[12px] leading-relaxed text-softgrey">
                    Every piece is made and finished in Lahore. Start with the signature edit or the
                    gold room.
                  </p>
                  <div className="mt-6 flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onBrowse();
                      }}
                      className="btn btn-primary btn-block"
                    >
                      Browse the catalogue
                    </button>
                  </div>
                </div>
              ) : (
                <ul className="divide-y divide-hairline px-5 sm:px-6">
                  {cart.map((item) => {
                    const unitPrice =
                      calculateProductPrice(item.product, settings).finalPrice ?? 0;
                    return (
                      <li key={item.product.id} className="flex gap-4 py-5">
                        <div className="relative h-[92px] w-[74px] shrink-0 overflow-hidden bg-[#efece5]">
                          <img loading="lazy" decoding="async"
                            src={resolveImage(item.product.images[0])}
                            alt={item.product.name}
                            className="h-full w-full object-cover"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="truncate font-serif text-[16px] leading-snug text-charcoal">
                                {item.product.name}
                              </p>
                              <p className="mt-1 text-[9.5px] tracking-[0.14em] uppercase text-softgrey">
                                {item.product.sku} · {item.product.purity} ·{' '}
                                {item.product.weightGrams.toFixed(1)}g
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.product.id)}
                              aria-label={`Remove ${item.product.name}`}
                              className="shrink-0 text-softgrey transition-colors hover:text-red-700"
                            >
                              <X className="h-3.5 w-3.5" strokeWidth={1.6} />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-3">
                            <div className="flex items-center border border-hairline">
                              <button
                                type="button"
                                onClick={() => updateCartQty(item.product.id, item.quantity - 1)}
                                aria-label={`Decrease quantity of ${item.product.name}`}
                                className="flex h-8 w-8 items-center justify-center text-charcoal/70 transition-colors hover:text-charcoal"
                              >
                                <Minus className="h-3 w-3" strokeWidth={1.8} />
                              </button>
                              <span className="w-7 text-center font-mono text-[11px] tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateCartQty(item.product.id, item.quantity + 1)}
                                aria-label={`Increase quantity of ${item.product.name}`}
                                className="flex h-8 w-8 items-center justify-center text-charcoal/70 transition-colors hover:text-charcoal"
                              >
                                <Plus className="h-3 w-3" strokeWidth={1.8} />
                              </button>
                            </div>
                            <p className="font-mono text-[12px] tabular-nums text-charcoal">
                              {formatCurrency(unitPrice * item.quantity, settings.currency)}
                            </p>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {cart.length > 0 && (
              <footer
                className="border-t border-hairline px-5 pt-5 sm:px-6"
                style={{paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom))'}}
              >
                <div>
                  <label
                    htmlFor="cart-coupon"
                    className="text-[9px] tracking-[0.18em] uppercase text-softgrey"
                  >
                    Promo code
                  </label>
                  <div className="mt-1.5 flex gap-2">
                    <div className="relative flex-1">
                      <Tag
                        className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-softgrey"
                        strokeWidth={1.5}
                      />
                      <input
                        id="cart-coupon"
                        type="text"
                        value={couponInput}
                        onChange={(event) => setCouponInput(event.target.value.toUpperCase())}
                        placeholder="ASHRAF10"
                        className="h-10 w-full border border-hairline bg-pure pl-9 pr-3 text-[11px] uppercase tracking-[0.1em] text-charcoal placeholder:text-charcoal/30 focus:border-antique focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={checkingCoupon}
                      onClick={() => void handleValidateCoupon()}
                      className="h-10 border border-hairline px-4 text-[10px] font-medium tracking-[0.14em] uppercase text-charcoal transition-colors hover:border-charcoal hover:bg-charcoal hover:text-ivory disabled:opacity-50"
                    >
                      {checkingCoupon ? '…' : 'Apply'}
                    </button>
                  </div>
                  {couponMessage && (
                    <p className="mt-1.5 text-[10.5px] text-antique">{couponMessage}</p>
                  )}
                </div>

                <dl className="mt-4 divide-y divide-hairline/70 border-y border-hairline">
                  <Row label="Subtotal" value={formatCurrency(subtotal, settings.currency)} />
                  {discountAmount > 0 && (
                    <Row
                      label={`Discount · ${appliedCoupon?.code ?? ''}`}
                      value={`− ${formatCurrency(discountAmount, settings.currency)}`}
                      accent
                    />
                  )}
                  <Row
                    label="Insured delivery"
                    value={
                      shippingFee === 0
                        ? 'Complimentary'
                        : formatCurrency(shippingFee, settings.currency)
                    }
                  />
                  <div className="flex items-baseline justify-between py-3">
                    <dt className="text-[10.5px] font-medium tracking-[0.16em] uppercase text-charcoal">
                      Total
                    </dt>
                    <dd className="font-mono text-[15px] tabular-nums text-charcoal">
                      {formatCurrency(total, settings.currency)}
                    </dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={onProceedToCheckout}
                  className="btn btn-primary btn-block mt-4"
                >
                  Proceed to checkout
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>

                <a
                  href={`https://wa.me/${BUSINESS_PROFILE.whatsappDigits}?text=${whatsappSummary}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2.5 flex items-center justify-center gap-2 py-2 text-[10px] tracking-[0.14em] uppercase text-charcoal/65 transition-colors hover:text-charcoal"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-antique" strokeWidth={1.5} />
                  Complete the order on WhatsApp
                </a>
              </footer>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Row({label, value, accent = false}: {label: string; value: string; accent?: boolean}) {
  return (
    <div className="flex items-baseline justify-between py-2">
      <dt className="text-[11px] text-softgrey">{label}</dt>
      <dd className={`font-mono text-[11px] tabular-nums ${accent ? 'text-antique' : 'text-charcoal'}`}>
        {value}
      </dd>
    </div>
  );
}

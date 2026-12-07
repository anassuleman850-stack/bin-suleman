import {doc, getDoc} from 'firebase/firestore';
import {MessageCircle, Minus, Plus, ShoppingBag, Tag, Trash2, X} from 'lucide-react';
import {useMemo, useState} from 'react';
import {useStore} from '../context/StoreContext';
import {BUSINESS_PROFILE} from '../lib/businessProfile';
import {db} from '../lib/firebase';
import {calculateProductPrice, formatCurrency} from '../lib/pricing';
import {DEFAULT_COUPONS} from '../lib/seedData';
import type {Coupon} from '../types/jewellery';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  appliedCoupon: Coupon | null;
  onApplyCoupon: (coupon: Coupon | null) => void;
  onProceedToCheckout: () => void;
}

export function CartDrawer({
  open,
  onClose,
  appliedCoupon,
  onApplyCoupon,
  onProceedToCheckout,
}: CartDrawerProps) {
  const {cart, settings, updateCartQty, removeFromCart} = useStore();
  const [couponInput, setCouponInput] = useState('');
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);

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

  if (!open) return null;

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
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#F8F6F1] h-full flex flex-col border-l border-[#E4E0D8] shadow-2xl"
      >
        <div className="p-6 bg-white border-b border-[#E4E0D8] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShoppingBag className="w-4 h-4 text-[#25231F]" />
            <h2 className="font-serif text-2xl text-[#25231F]">Shopping Bag</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="w-9 h-9 rounded-full border border-[#E4E0D8] flex items-center justify-center hover:bg-[#25231F] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.length === 0 ? (
            <div className="bg-white rounded-[24px] border border-[#E4E0D8] p-10 text-center my-8">
              <p className="font-serif text-2xl text-[#25231F]">Your bag is empty</p>
              <p className="text-xs text-[#25231F]/60 mt-2">
                Explore our 22K gold, bridal, and diamond collections to add pieces.
              </p>
            </div>
          ) : (
            cart.map((item) => {
              const unitPrice =
                calculateProductPrice(item.product, settings).finalPrice ?? 0;
              return (
                <div
                  key={item.product.id}
                  className="bg-white rounded-[20px] border border-[#E4E0D8] p-4 flex gap-4 items-center"
                >
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    referrerPolicy="no-referrer"
                    className="w-20 h-20 rounded-xl object-cover bg-[#EFECE5] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-lg text-[#25231F] truncate">
                      {item.product.name}
                    </p>
                    <p className="text-[11px] font-mono text-[#25231F]/55 mt-0.5">
                      {item.product.purity} · {item.product.weightGrams.toFixed(1)}g
                    </p>
                    <p className="font-mono tabular-nums text-xs font-medium text-[#C6A15B] mt-1">
                      {formatCurrency(unitPrice * item.quantity, settings.currency)}
                    </p>

                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-2 border border-[#E4E0D8] rounded-full px-2 py-0.5">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.product.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="w-6 h-6 flex items-center justify-center text-[#25231F]/75 hover:text-[#25231F] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-mono tabular-nums text-xs w-5 text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.product.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="w-6 h-6 flex items-center justify-center text-[#25231F]/75 hover:text-[#25231F] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.product.id)}
                        aria-label={`Remove ${item.product.name}`}
                        className="text-[#25231F]/40 hover:text-red-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-6 bg-white border-t border-[#E4E0D8] space-y-4">
            {/* Coupon Code */}
            <div>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-[#25231F]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Promo code (e.g. ASHRAF10)"
                    className="w-full h-10 pl-9 pr-3 rounded-full border border-[#E4E0D8] text-xs uppercase focus:outline-none focus:border-[#25231F]"
                  />
                </div>
                <button
                  type="button"
                  disabled={checkingCoupon}
                  onClick={() => void handleValidateCoupon()}
                  className="h-10 px-4 rounded-full border border-[#E4E0D8] text-[11px] font-medium tracking-wider uppercase hover:border-[#25231F] transition-colors cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {couponMessage && (
                <p className="text-[11px] text-[#C6A15B] mt-1.5 px-2">{couponMessage}</p>
              )}
            </div>

            {/* Totals */}
            <dl className="space-y-2 text-xs pt-2 border-t border-[#E4E0D8]">
              <div className="flex justify-between">
                <dt className="text-[#25231F]/60">Subtotal</dt>
                <dd className="font-mono tabular-nums">
                  {formatCurrency(subtotal, settings.currency)}
                </dd>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#C6A15B]">
                  <dt>Discount ({appliedCoupon?.code})</dt>
                  <dd className="font-mono tabular-nums">
                    -{formatCurrency(discountAmount, settings.currency)}
                  </dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-[#25231F]/60">Insured Delivery</dt>
                <dd className="font-mono tabular-nums">
                  {shippingFee === 0 ? 'Complimentary' : formatCurrency(shippingFee, settings.currency)}
                </dd>
              </div>
              <div className="flex justify-between text-sm font-medium pt-2 border-t border-[#E4E0D8]">
                <dt>Total</dt>
                <dd className="font-mono tabular-nums">
                  {formatCurrency(total, settings.currency)}
                </dd>
              </div>
            </dl>

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={onProceedToCheckout}
                className="w-full h-11 rounded-full bg-[#25231F] text-white text-[11px] font-medium tracking-[0.16em] uppercase hover:bg-[#C6A15B] transition-colors cursor-pointer"
              >
                Proceed to Secure Checkout
              </button>
              <a
                href={`https://wa.me/${BUSINESS_PROFILE.whatsappDigits}?text=${whatsappSummary}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-10 rounded-full border border-[#E4E0D8] text-[#25231F]/80 text-xs flex items-center justify-center gap-2 hover:border-[#25231F] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#C6A15B]" />
                Complete Order via WhatsApp
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

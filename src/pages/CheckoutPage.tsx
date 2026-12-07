import {collection, doc, serverTimestamp, writeBatch} from 'firebase/firestore';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  CreditCard,
  Lock,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Truck,
  University,
} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {useStore} from '../context/StoreContext';
import {BUSINESS_PROFILE} from '../lib/businessProfile';
import {cx} from '../lib/cx';
import {OperationType, db, handleFirestoreError} from '../lib/firebase';
import {resolveImage} from '../lib/images';
import {calculateProductPrice, formatCurrency} from '../lib/pricing';
import type {Coupon, CustomPaymentMethod, CustomerSavedPayment, PaymentMethod} from '../types/jewellery';

interface CheckoutPageProps {
  appliedCoupon: Coupon | null;
  onOrderSuccess: (orderNumber: string) => void;
  onNavigate: (path: string) => void;
}

interface CheckoutPaymentOption {
  key: string;
  id: PaymentMethod;
  label: string;
  subtitle: string;
  customMethod?: CustomPaymentMethod;
}

export function CheckoutPage({appliedCoupon, onOrderSuccess, onNavigate}: CheckoutPageProps) {
  const {
    user,
    userPrivateInfo,
    cart,
    settings,
    customPaymentMethods,
    savedPayments,
    authError,
    clearCart,
    signInWithGoogle,
    saveCustomerProfile,
  } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [shippingCity, setShippingCity] = useState('Lahore');
  const [shippingPostalCode, setShippingPostalCode] = useState('');
  const [notes, setNotes] = useState('');

  const activeCustomMethods = useMemo(
    () => customPaymentMethods.filter((m) => m.active),
    [customPaymentMethods]
  );

  const availableMethods = useMemo<CheckoutPaymentOption[]>(() => {
    const list: CheckoutPaymentOption[] = [];
    if (settings.codEnabled) {
      list.push({
        key: 'cod',
        id: 'cod',
        label: 'Cash on Delivery',
        subtitle: 'Pay upon insured courier handover',
      });
    }
    if (settings.bankTransferEnabled) {
      list.push({
        key: 'bank_transfer',
        id: 'bank_transfer',
        label: 'Bank Transfer (IBFT)',
        subtitle: settings.bankAccountDetails,
      });
    }
    if (settings.jazzCashEnabled) {
      list.push({
        key: 'jazzcash',
        id: 'jazzcash',
        label: 'JazzCash Mobile Wallet',
        subtitle: settings.jazzCashAccount,
      });
    }
    if (settings.easypaisaEnabled) {
      list.push({
        key: 'easypaisa',
        id: 'easypaisa',
        label: 'Easypaisa Mobile Wallet',
        subtitle: settings.easypaisaAccount,
      });
    }
    if (settings.cardGatewayEnabled) {
      list.push({
        key: 'card',
        id: 'card',
        label: 'Debit / Credit Card',
        subtitle: 'Verified encrypted gateway (Visa / Mastercard)',
      });
    }
    for (const custom of activeCustomMethods) {
      list.push({
        key: `custom:${custom.id}`,
        id: 'custom',
        label: custom.name,
        subtitle: custom.accountDetails || custom.instructions || 'Store payment method',
        customMethod: custom,
      });
    }
    return list;
  }, [settings, activeCustomMethods]);

  const [selectedOptionKey, setSelectedOptionKey] = useState<string>('cod');
  const [appliedSavedPref, setAppliedSavedPref] = useState(false);
  const [walletNumber, setWalletNumber] = useState('');
  const [transferReference, setTransferReference] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrderNumber, setConfirmedOrderNumber] = useState<string | null>(null);

  const selectedOption = useMemo(
    () => availableMethods.find((m) => m.key === selectedOptionKey) || availableMethods[0] || null,
    [availableMethods, selectedOptionKey]
  );
  const paymentMethod: PaymentMethod = selectedOption?.id || 'cod';
  const selectedCustomMethod = selectedOption?.customMethod || null;

  const applySavedPreference = (pref: CustomerSavedPayment) => {
    const match =
      pref.methodType === 'custom'
        ? availableMethods.find((m) => m.id === 'custom')
        : availableMethods.find((m) => m.id === pref.methodType);
    if (match) {
      setSelectedOptionKey(match.key);
    }
    if (
      (pref.methodType === 'jazzcash' || pref.methodType === 'easypaisa') &&
      /^03\d{9}$/.test(pref.accountHint.replace(/[\s-]/g, ''))
    ) {
      setWalletNumber(pref.accountHint.replace(/[\s-]/g, ''));
    }
  };

  useEffect(() => {
    if (!appliedSavedPref && savedPayments.length > 0 && availableMethods.length > 0) {
      const def = savedPayments.find((p) => p.isDefault) || savedPayments[0];
      applySavedPreference(def);
      setAppliedSavedPref(true);
    }
  }, [appliedSavedPref, savedPayments, availableMethods]);

  useEffect(() => {
    if (availableMethods.length > 0 && !availableMethods.some((m) => m.key === selectedOptionKey)) {
      setSelectedOptionKey(availableMethods[0].key);
    }
  }, [availableMethods, selectedOptionKey]);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.displayName || '');
      setCustomerEmail((prev) => prev || user.email || '');
    }
    if (userPrivateInfo) {
      setCustomerPhone((prev) => prev || userPrivateInfo.phone || '');
      setShippingAddress((prev) => prev || userPrivateInfo.address || '');
      setShippingCity((prev) => prev || userPrivateInfo.city || 'Lahore');
      setShippingPostalCode((prev) => prev || userPrivateInfo.postalCode || '');
    }
  }, [user, userPrivateInfo]);

  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const unit = calculateProductPrice(item.product, settings).finalPrice ?? 0;
      return sum + unit * item.quantity;
    }, 0);
  }, [cart, settings]);

  const discountAmount = useMemo(() => {
    if (!appliedCoupon || !appliedCoupon.active || subtotal < appliedCoupon.minOrderAmount)
      return 0;
    return appliedCoupon.discountType === 'percentage'
      ? Math.round((subtotal * appliedCoupon.discountValue) / 100)
      : Math.min(subtotal, Math.round(appliedCoupon.discountValue));
  }, [appliedCoupon, subtotal]);

  const shippingFee =
    subtotal === 0 || subtotal >= settings.shippingThreshold ? 0 : settings.standardShippingFee;
  const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!user || !user.emailVerified) {
      setErrorMsg('Please sign in with Google to verify your account before completing checkout.');
      return;
    }
    if (cart.length === 0) {
      setErrorMsg('Your shopping bag is empty.');
      return;
    }
    if (
      !customerName.trim() ||
      !customerPhone.trim() ||
      !shippingAddress.trim() ||
      !shippingCity.trim()
    ) {
      setErrorMsg('Please complete all required shipping fields.');
      return;
    }

    setSubmitting(true);
    try {
      const verifyResp = await fetch('/api/payments/verify', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          paymentMethod,
          customMethodName: selectedCustomMethod?.name,
          requiresReference: selectedCustomMethod?.requiresReference,
          subtotal,
          discountAmount,
          shippingFee,
          totalAmount,
          walletNumber,
          transferReference,
          cardHolder,
          cardNumber,
          cardExpiry,
          cardCvc,
        }),
      });
      const verifyData = await verifyResp.json();
      if (!verifyResp.ok) {
        setErrorMsg(verifyData.error || 'Payment verification failed.');
        setSubmitting(false);
        return;
      }

      const orderRef = doc(collection(db, 'orders'));
      const batch = writeBatch(db);
      const itemsSummary = cart
        .map((i) => `${i.quantity}x ${i.product.name}`)
        .join(', ')
        .slice(0, 495);

      batch.set(orderRef, {
        orderNumber: verifyData.orderNumber,
        userId: user.uid,
        customerName: customerName.trim().slice(0, 100),
        customerEmail: (customerEmail.trim() || user.email || '').slice(0, 160),
        customerPhone: customerPhone.trim().slice(0, 32),
        shippingAddress: shippingAddress.trim().slice(0, 320),
        shippingCity: shippingCity.trim().slice(0, 80),
        shippingPostalCode: shippingPostalCode.trim().slice(0, 24),
        paymentMethod,
        paymentStatus: verifyData.paymentStatus,
        paymentReference: String(verifyData.paymentReference).slice(0, 120),
        paymentSignature: String(verifyData.paymentSignature).slice(0, 128),
        orderStatus: 'placed',
        couponCode: appliedCoupon?.code || '',
        subtotal,
        discountAmount,
        shippingFee,
        totalAmount,
        itemCount,
        itemsSummary,
        notes: notes.trim().slice(0, 400),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      for (const item of cart) {
        const unitPrice = calculateProductPrice(item.product, settings).finalPrice ?? 0;
        const itemRef = doc(collection(db, 'orders', orderRef.id, 'items'));
        batch.set(itemRef, {
          orderId: orderRef.id,
          userId: user.uid,
          productId: item.product.id,
          sku: item.product.sku,
          name: item.product.name.slice(0, 120),
          purity: item.product.purity,
          weightGrams: item.product.weightGrams,
          quantity: item.quantity,
          unitPrice,
          lineTotal: unitPrice * item.quantity,
          imageUrl: item.product.images[0] || settings.heroImage,
        });
      }

      try {
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `orders/${orderRef.id}`);
      }

      await saveCustomerProfile({
        displayName: customerName.trim(),
        email: customerEmail.trim() || user.email || '',
        phone: customerPhone.trim(),
        address: shippingAddress.trim(),
        city: shippingCity.trim(),
        postalCode: shippingPostalCode.trim(),
      });

      clearCart();
      setConfirmedOrderNumber(verifyData.orderNumber);
      onOrderSuccess(verifyData.orderNumber);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to complete checkout.');
    } finally {
      setSubmitting(false);
    }
  };

  /* ------------------------------- Success ------------------------------- */
  if (confirmedOrderNumber) {
    const orderWhatsApp = `https://wa.me/${BUSINESS_PROFILE.whatsappDigits}?text=${encodeURIComponent(
      `Assalam-o-Alaikum Ashraf Jewellers, I have just placed order ${confirmedOrderNumber}. Could you confirm the delivery timeline?`
    )}`;

    return (
      <div className="container-editorial pb-20 pt-32">
        <div className="mx-auto max-w-2xl border border-hairline bg-pure px-6 py-12 text-center sm:px-12">
          <CheckCircle2 className="mx-auto h-9 w-9 text-antique" strokeWidth={1.3} />
          <p className="eyebrow mt-5 text-antique">Order confirmed</p>
          <h1 className="display-md mt-3">Thank you for choosing Ashraf Jewellers.</h1>
          <p className="mx-auto mt-3 max-w-[46ch] text-[12.5px] leading-relaxed text-softgrey">
            Your order and signed payment record are saved to your account. The atelier will confirm
            weigh-in and dispatch on the number you provided.
          </p>

          <div className="mx-auto mt-6 inline-flex flex-wrap items-center justify-center gap-3 border border-hairline bg-ivory px-5 py-3">
            <span className="text-[9px] tracking-[0.18em] uppercase text-softgrey">
              Tracking ID
            </span>
            <span className="font-mono text-[13px] tabular-nums tracking-[0.04em] text-charcoal">
              {confirmedOrderNumber}
            </span>
          </div>

          <ol className="mx-auto mt-8 max-w-md divide-y divide-hairline border-y border-hairline text-left">
            {[
              'The atelier confirms your order and payment by phone or WhatsApp within one working day.',
              'Each piece is weighed, hallmarked and photographed before it is boxed.',
              'Insured dispatch with a signature on delivery; tracking appears under your account.',
            ].map((step, index) => (
              <li key={step} className="grid grid-cols-[auto_1fr] gap-4 py-3.5">
                <span className="font-mono text-[10px] tabular-nums text-antique">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="text-[11.5px] leading-relaxed text-charcoal/75">{step}</span>
              </li>
            ))}
          </ol>

          <div className="mt-8 flex flex-col justify-center gap-2.5 sm:flex-row">
            <button type="button" onClick={() => onNavigate('/account')} className="btn btn-primary btn-sm">
              Track order
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
            <a href={orderWhatsApp} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
              <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
              Message the atelier
            </a>
            <button type="button" onClick={() => onNavigate('/jewellery')} className="btn btn-outline btn-sm">
              Continue shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* -------------------------------- Empty -------------------------------- */
  if (cart.length === 0) {
    return (
      <div className="container-editorial pb-20 pt-32">
        <div className="mx-auto max-w-xl text-center">
          <p className="eyebrow text-antique">Checkout</p>
          <h1 className="display-md mt-3">Your bag is empty</h1>
          <p className="mx-auto mt-3 max-w-[40ch] text-[13px] leading-relaxed text-softgrey">
            Add a piece from the signature edit, the gold room or the bridal chapters and it will
            appear here, priced from the day&rsquo;s rate.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-2.5 sm:flex-row">
            <button type="button" onClick={() => onNavigate('/jewellery')} className="btn btn-primary btn-sm">
              Browse jewellery
            </button>
            <button type="button" onClick={() => onNavigate('/collections')} className="btn btn-outline btn-sm">
              View collections
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------- Checkout ------------------------------ */
  return (
    <div className="container-editorial pb-20 pt-28 sm:pt-32">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
        <button
          type="button"
          onClick={() => onNavigate('/jewellery')}
          className="inline-flex items-center gap-2 text-[9.5px] tracking-[0.16em] uppercase text-softgrey transition-colors hover:text-charcoal"
        >
          <ArrowLeft className="h-3 w-3" strokeWidth={1.6} />
          Continue shopping
        </button>
        <p className="inline-flex items-center gap-2 text-[9.5px] tracking-[0.16em] uppercase text-softgrey">
          <Lock className="h-3 w-3 text-antique" strokeWidth={1.6} />
          Secure atelier checkout
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-2">
        <h1 className="display-md">Checkout</h1>
        <p className="max-w-[60ch] text-[12.5px] leading-relaxed text-softgrey">
          Three steps, no account needed to browse — signing in keeps your order receipt and tracking
          in one place.
        </p>
      </div>

      <form
        onSubmit={(e) => void handlePlaceOrder(e)}
        className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14"
      >
        <div className="space-y-10 lg:col-span-7">
          {!user && (
            <div className="border border-hairline bg-pure p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[11.5px] font-medium text-charcoal">
                    Verified Google sign-in required
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-softgrey">
                    Sign in to protect your order receipt and enable real-time tracking.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="btn btn-primary btn-sm shrink-0"
                >
                  Sign in with Google
                </button>
              </div>
              {authError && (
                <p className="mt-3 border border-red-200 bg-red-50 p-3 text-[11.5px] text-red-700">
                  {authError}
                </p>
              )}
            </div>
          )}

          <section>
            <StepHeading
              number="01"
              title="Contact & insured delivery"
              note="We call to confirm every order before dispatch."
            />

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Full name" required>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="As on the CNIC"
                  className="field"
                />
              </Field>
              <Field label="Phone" required>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="03001234567"
                  className="field"
                />
              </Field>
              <Field label="Email" required className="sm:col-span-2">
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="field"
                />
              </Field>
              <Field label="Street address" required className="sm:col-span-2">
                <input
                  type="text"
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="House / street / area"
                  className="field"
                />
              </Field>
              <Field label="City" required>
                <input
                  type="text"
                  required
                  value={shippingCity}
                  onChange={(e) => setShippingCity(e.target.value)}
                  placeholder="Lahore"
                  className="field"
                />
              </Field>
              <Field label="Postal code">
                <input
                  type="text"
                  value={shippingPostalCode}
                  onChange={(e) => setShippingPostalCode(e.target.value)}
                  placeholder="54000"
                  className="field"
                />
              </Field>
              <Field label="Ring size, engraving or delivery notes" className="sm:col-span-2">
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional — e.g. size 16, initials on the inside band, call before dispatch"
                  className="field"
                />
              </Field>
            </div>
          </section>

          <section>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <StepHeading
                number="02"
                title="Payment"
                note="Payment is verified server-side before the order is written."
              />
              {user && (
                <button
                  type="button"
                  onClick={() => onNavigate('/account')}
                  className="link-line text-charcoal"
                >
                  Saved methods
                  <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
                </button>
              )}
            </div>

            {savedPayments.length > 0 && (
              <div className="mt-5 border border-hairline bg-pure p-4">
                <p className="text-[9px] tracking-[0.18em] uppercase text-softgrey">
                  Quick-apply a saved preference
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {savedPayments.map((pref) => (
                    <button
                      key={pref.id}
                      type="button"
                      onClick={() => applySavedPreference(pref)}
                      className="h-8 border border-hairline bg-ivory px-3 text-[10px] tracking-[0.08em] text-charcoal transition-colors hover:border-charcoal"
                    >
                      {pref.label}
                      {pref.accountHint ? ` · ${pref.accountHint}` : ''}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-4 space-y-2.5">
              {availableMethods.map((method) => {
                const active = selectedOption?.key === method.key;
                const Icon =
                  method.id === 'cod'
                    ? Truck
                    : method.id === 'bank_transfer' || method.customMethod?.methodType === 'bank'
                      ? University
                      : method.id === 'card'
                        ? CreditCard
                        : Smartphone;

                return (
                  <label
                    key={method.key}
                    className={cx(
                      'flex cursor-pointer items-start gap-3.5 border p-4 transition-colors',
                      active
                        ? 'border-charcoal bg-pure'
                        : 'border-hairline hover:border-charcoal/40'
                    )}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={active}
                      onChange={() => setSelectedOptionKey(method.key)}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={cx(
                        'mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-champagne peer-focus-visible:ring-offset-2',
                        active ? 'border-charcoal' : 'border-charcoal/30'
                      )}
                    >
                      {active && <span className="h-2 w-2 rounded-full bg-charcoal" />}
                    </span>
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-antique" strokeWidth={1.4} />
                    <span className="min-w-0">
                      <span className="block text-[12px] font-medium text-charcoal">
                        {method.label}
                      </span>
                      <span className="mt-0.5 block text-[10.5px] leading-relaxed text-softgrey">
                        {method.subtitle}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>

            {(paymentMethod === 'jazzcash' || paymentMethod === 'easypaisa') && (
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Wallet mobile" required>
                  <input
                    type="tel"
                    required
                    value={walletNumber}
                    onChange={(e) => setWalletNumber(e.target.value)}
                    placeholder="03XXXXXXXXX"
                    className="field"
                  />
                </Field>
                <Field label="Transaction ID" required>
                  <input
                    type="text"
                    required
                    value={transferReference}
                    onChange={(e) => setTransferReference(e.target.value)}
                    placeholder="TID from your wallet app"
                    className="field"
                  />
                </Field>
              </div>
            )}

            {paymentMethod === 'bank_transfer' && (
              <div className="mt-4">
                <Field label="IBFT reference" required>
                  <input
                    type="text"
                    required
                    value={transferReference}
                    onChange={(e) => setTransferReference(e.target.value)}
                    placeholder="Bank transfer reference number"
                    className="field"
                  />
                </Field>
              </div>
            )}

            {paymentMethod === 'custom' && selectedCustomMethod && (
              <div className="mt-4 space-y-4">
                {(selectedCustomMethod.accountDetails || selectedCustomMethod.instructions) && (
                  <div className="border border-hairline bg-pure p-3.5 text-[11.5px] leading-relaxed">
                    {selectedCustomMethod.accountDetails && (
                      <p className="font-mono text-charcoal">{selectedCustomMethod.accountDetails}</p>
                    )}
                    {selectedCustomMethod.instructions && (
                      <p className="mt-1 text-softgrey">{selectedCustomMethod.instructions}</p>
                    )}
                  </div>
                )}
                <Field
                  label={`${selectedCustomMethod.name} reference`}
                  required={selectedCustomMethod.requiresReference}
                >
                  <input
                    type="text"
                    required={selectedCustomMethod.requiresReference}
                    value={transferReference}
                    onChange={(e) => setTransferReference(e.target.value)}
                    placeholder={
                      selectedCustomMethod.requiresReference
                        ? 'Transaction reference'
                        : 'Reference / note (optional)'
                    }
                    className="field"
                  />
                </Field>
              </div>
            )}

            {paymentMethod === 'card' && (
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Cardholder name" required className="sm:col-span-2">
                  <input
                    type="text"
                    required
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value)}
                    placeholder="As printed on the card"
                    className="field"
                  />
                </Field>
                <Field label="Card number" required className="sm:col-span-2">
                  <input
                    type="text"
                    required
                    inputMode="numeric"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="0000 0000 0000 0000"
                    className="field font-mono"
                  />
                </Field>
                <Field label="Expiry" required>
                  <input
                    type="text"
                    required
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    placeholder="MM/YY"
                    className="field font-mono"
                  />
                </Field>
                <Field label="CVC" required>
                  <input
                    type="password"
                    required
                    maxLength={4}
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value)}
                    placeholder="•••"
                    className="field font-mono"
                  />
                </Field>
              </div>
            )}
          </section>

          <p className="max-w-[62ch] text-[10.5px] leading-relaxed text-softgrey">
            By placing this order you confirm the delivery details above and accept that gold is
            invoiced at the rate of the day the order is confirmed. The atelier will call before
            dispatch.
          </p>
        </div>

        {/* Summary ------------------------------------------------------- */}
        <aside className="lg:col-span-5">
          <div className="lg:sticky lg:top-[124px]">
            <div className="border border-hairline bg-pure">
              <div className="flex items-baseline justify-between border-b border-hairline px-5 py-4">
                <div>
                  <p className="eyebrow text-antique">Step 03</p>
                  <h2 className="mt-1 font-serif text-xl text-charcoal">Order summary</h2>
                </div>
                <p className="font-mono text-[10px] tabular-nums tracking-[0.1em] text-softgrey">
                  {itemCount} {itemCount === 1 ? 'piece' : 'pieces'}
                </p>
              </div>

              <ul className="max-h-[280px] divide-y divide-hairline overflow-y-auto px-5">
                {cart.map((item) => {
                  const unit = calculateProductPrice(item.product, settings).finalPrice ?? 0;
                  return (
                    <li key={item.product.id} className="flex items-center gap-3.5 py-3.5">
                      <div className="h-14 w-11 shrink-0 overflow-hidden bg-[#efece5]">
                        <img loading="lazy" decoding="async"
                          src={resolveImage(item.product.images[0])}
                          alt={item.product.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-serif text-[14px] text-charcoal">
                          {item.product.name}
                        </p>
                        <p className="mt-0.5 text-[9.5px] tracking-[0.12em] uppercase text-softgrey">
                          Qty {item.quantity} · {item.product.purity} ·{' '}
                          {item.product.weightGrams.toFixed(1)}g
                        </p>
                      </div>
                      <p className="shrink-0 font-mono text-[11px] tabular-nums text-charcoal">
                        {formatCurrency(unit * item.quantity, settings.currency)}
                      </p>
                    </li>
                  );
                })}
              </ul>

              <dl className="border-t border-hairline px-5">
                <SummaryRow label="Subtotal" value={formatCurrency(subtotal, settings.currency)} />
                {discountAmount > 0 && (
                  <SummaryRow
                    label={`Coupon · ${appliedCoupon?.code ?? ''}`}
                    value={`− ${formatCurrency(discountAmount, settings.currency)}`}
                    accent
                  />
                )}
                <SummaryRow
                  label="Insured delivery"
                  value={
                    shippingFee === 0
                      ? 'Complimentary'
                      : formatCurrency(shippingFee, settings.currency)
                  }
                />
                <div className="flex items-baseline justify-between border-t border-hairline py-3.5">
                  <dt className="text-[10px] font-medium tracking-[0.18em] uppercase text-charcoal">
                    Total payable
                  </dt>
                  <dd className="font-mono text-[16px] tabular-nums text-charcoal">
                    {formatCurrency(totalAmount, settings.currency)}
                  </dd>
                </div>
              </dl>

              <div className="border-t border-hairline px-5 py-5">
                {errorMsg && (
                  <p className="mb-3 border border-red-200 bg-red-50 p-3 text-[11px] leading-relaxed text-red-700">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting || !user || cart.length === 0}
                  className="btn btn-primary btn-block"
                >
                  {submitting ? 'Verifying & placing order…' : 'Confirm & place order'}
                  {!submitting && <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />}
                </button>

                <p className="mt-3 flex items-start justify-center gap-2 text-center text-[10px] leading-relaxed text-softgrey">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-antique" strokeWidth={1.4} />
                  Server-verified payment signature, insured transit and a signed receipt in your
                  account.
                </p>

                <a
                  href={`https://wa.me/${BUSINESS_PROFILE.whatsappDigits}?text=${encodeURIComponent(
                    'Assalam-o-Alaikum Ashraf Jewellers, I would like help completing my order.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 flex items-center justify-center gap-2 py-1.5 text-[10px] tracking-[0.14em] uppercase text-charcoal/65 transition-colors hover:text-charcoal"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-antique" strokeWidth={1.5} />
                  Need help? WhatsApp the atelier
                </a>
              </div>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}

/* -------------------------------- Helpers ------------------------------- */

function StepHeading({number, title, note}: {number: string; title: string; note: string}) {
  return (
    <div className="flex items-baseline gap-3 border-b border-hairline pb-3">
      <span className="font-mono text-[10px] tabular-nums text-antique">{number}</span>
      <div>
        <h2 className="text-[11px] font-medium tracking-[0.16em] uppercase text-charcoal">{title}</h2>
        <p className="mt-1 text-[10.5px] leading-relaxed text-softgrey">{note}</p>
      </div>
    </div>
  );
}

function Field({
  label,
  required = false,
  className,
  children,
}: {
  label: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={cx('block', className)}>
      <span className="mb-1.5 block text-[9px] tracking-[0.18em] uppercase text-softgrey">
        {label}
        {required && <span className="text-antique"> *</span>}
      </span>
      {children}
    </label>
  );
}

function SummaryRow({label, value, accent = false}: {label: string; value: string; accent?: boolean}) {
  return (
    <div className="flex items-baseline justify-between py-2">
      <dt className="text-[11px] text-softgrey">{label}</dt>
      <dd className={cx('font-mono text-[11px] tabular-nums', accent ? 'text-antique' : 'text-charcoal')}>
        {value}
      </dd>
    </div>
  );
}

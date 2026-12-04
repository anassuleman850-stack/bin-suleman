import {collection, doc, serverTimestamp, writeBatch} from 'firebase/firestore';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Smartphone,
  Truck,
  University,
} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {useStore} from '../context/StoreContext';
import {OperationType, db, handleFirestoreError} from '../lib/firebase';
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
      const itemCount = cart.reduce((acc, i) => acc + i.quantity, 0);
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

  return (
    <div className="pt-24 pb-16 px-4 sm:px-8">
      <div className="max-w-[1120px] mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => onNavigate('/collections')}
            className="inline-flex items-center gap-2 text-xs text-[#171717]/75 hover:text-[#171717] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Continue Shopping
          </button>
          <div className="flex items-center gap-2 text-xs text-[#171717]/65">
            <Lock className="w-3.5 h-3.5 text-[#C5A15A]" />
            Secure Atelier Checkout
          </div>
        </div>

        {confirmedOrderNumber ? (
          <div className="bg-white rounded-[28px] border border-[#E8E8E5] p-10 sm:p-14 text-center max-w-lg mx-auto my-8">
            <CheckCircle2 className="w-12 h-12 text-[#C5A15A] mx-auto" />
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#171717]/55 mt-4">
              Order Confirmed
            </p>
            <h1 className="font-serif text-3xl text-[#171717] mt-2">
              Thank you for choosing Ashraf Jewellers
            </h1>
            <p className="font-mono tabular-nums text-sm bg-[#F5F5F3] rounded-full px-4 py-2 inline-block mt-4">
              Tracking ID: {confirmedOrderNumber}
            </p>
            <p className="text-xs text-[#171717]/65 mt-4 leading-relaxed">
              Your order and signed payment record have been saved to your account.
            </p>
            <div className="flex flex-wrap justify-center gap-3 mt-6">
              <button
                type="button"
                onClick={() => onNavigate('/account')}
                className="px-7 py-3 rounded-full bg-[#171717] text-white text-[11px] font-medium tracking-[0.16em] uppercase hover:bg-[#C5A15A] transition-colors cursor-pointer"
              >
                Track Order
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="px-7 py-3 rounded-full border border-[#E8E8E5] text-[11px] font-medium tracking-[0.16em] uppercase hover:border-[#171717] transition-colors cursor-pointer"
              >
                Home
              </button>
            </div>
          </div>
        ) : cart.length === 0 ? (
          <div className="bg-white rounded-[28px] border border-[#E8E8E5] p-12 text-center max-w-md mx-auto">
            <h1 className="font-serif text-3xl text-[#171717]">Your shopping bag is empty</h1>
            <p className="text-xs text-[#171717]/60 mt-2">
              Add a piece from our collections to proceed with checkout.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/collections')}
              className="mt-6 px-7 py-3 rounded-full bg-[#171717] text-white text-[11px] font-medium tracking-[0.16em] uppercase cursor-pointer"
            >
              Explore Collections
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => void handlePlaceOrder(e)}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            <div className="lg:col-span-7 space-y-6">
              {!user && (
                <div className="bg-white rounded-[24px] border border-[#E8E8E5] p-6 space-y-3">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium text-[#171717]">
                        Verified Google Sign-In Required
                      </p>
                      <p className="text-[11px] text-[#171717]/60 mt-0.5">
                        Sign in to protect your order receipt and enable real-time tracking.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void signInWithGoogle()}
                      className="px-5 py-2.5 rounded-full bg-[#171717] text-white text-[11px] font-medium tracking-[0.14em] uppercase hover:bg-[#C5A15A] transition-colors shrink-0 cursor-pointer"
                    >
                      Sign in with Google
                    </button>
                  </div>
                  {authError && (
                    <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
                      {authError}
                    </p>
                  )}
                </div>
              )}

              <div className="bg-white rounded-[24px] border border-[#E8E8E5] p-6 sm:p-8 space-y-4">
                <h2 className="text-xs font-medium uppercase tracking-[0.16em] text-[#171717]/75">
                  01. Insured Delivery Details
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full Name *"
                    className="h-10 px-4 rounded-xl border border-[#E8E8E5] text-xs focus:outline-none focus:border-[#171717]"
                  />
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Phone (e.g. 03001234567) *"
                    className="h-10 px-4 rounded-xl border border-[#E8E8E5] text-xs focus:outline-none focus:border-[#171717]"
                  />
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="Email Address *"
                    className="h-10 px-4 rounded-xl border border-[#E8E8E5] text-xs sm:col-span-2 focus:outline-none focus:border-[#171717]"
                  />
                  <input
                    type="text"
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="Street Address, House / Suite *"
                    className="h-10 px-4 rounded-xl border border-[#E8E8E5] text-xs sm:col-span-2 focus:outline-none focus:border-[#171717]"
                  />
                  <input
                    type="text"
                    required
                    value={shippingCity}
                    onChange={(e) => setShippingCity(e.target.value)}
                    placeholder="City *"
                    className="h-10 px-4 rounded-xl border border-[#E8E8E5] text-xs focus:outline-none focus:border-[#171717]"
                  />
                  <input
                    type="text"
                    value={shippingPostalCode}
                    onChange={(e) => setShippingPostalCode(e.target.value)}
                    placeholder="Postal Code"
                    className="h-10 px-4 rounded-xl border border-[#E8E8E5] text-xs focus:outline-none focus:border-[#171717]"
                  />
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ring size / engraving or delivery instructions (optional)"
                    className="h-10 px-4 rounded-xl border border-[#E8E8E5] text-xs sm:col-span-2 focus:outline-none focus:border-[#171717]"
                  />
                </div>
              </div>

              <div className="bg-white rounded-[24px] border border-[#E8E8E5] p-6 sm:p-8 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xs font-medium uppercase tracking-[0.16em] text-[#171717]/75">
                    02. Payment Method
                  </h2>
                  {user && (
                    <button
                      type="button"
                      onClick={() => onNavigate('/account')}
                      className="text-[11px] text-[#C5A15A] hover:underline cursor-pointer"
                    >
                      Manage saved methods
                    </button>
                  )}
                </div>

                {savedPayments.length > 0 && (
                  <div className="bg-[#F5F5F3]/75 rounded-2xl p-3 space-y-2">
                    <p className="text-[10px] uppercase tracking-[0.14em] text-[#171717]/60">
                      Quick-apply saved preference
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {savedPayments.map((pref) => (
                        <button
                          key={pref.id}
                          type="button"
                          onClick={() => applySavedPreference(pref)}
                          className="px-3 py-1.5 rounded-full bg-white border border-[#E8E8E5] text-[11px] hover:border-[#171717] transition-colors cursor-pointer"
                        >
                          {pref.label}
                          {pref.accountHint ? ` · ${pref.accountHint}` : ''}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2.5">
                  {availableMethods.map((m) => {
                    const active = selectedOption?.key === m.key;
                    const Icon =
                      m.id === 'cod'
                        ? Truck
                        : m.id === 'bank_transfer' || m.customMethod?.methodType === 'bank'
                          ? University
                          : m.id === 'card'
                            ? CreditCard
                            : Smartphone;
                    return (
                      <label
                        key={m.key}
                        className={`flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer transition-colors ${
                          active
                            ? 'border-[#171717] bg-[#F5F5F3]/60'
                            : 'border-[#E8E8E5] hover:border-[#171717]/40'
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={active}
                          onChange={() => setSelectedOptionKey(m.key)}
                          className="mt-1 accent-[#171717]"
                        />
                        <Icon className="w-4 h-4 mt-0.5 text-[#C5A15A] shrink-0" />
                        <div className="text-xs">
                          <p className="font-medium text-[#171717]">{m.label}</p>
                          <p className="text-[#171717]/60 mt-0.5">{m.subtitle}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>

                {(paymentMethod === 'jazzcash' || paymentMethod === 'easypaisa') && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <input
                      type="tel"
                      required
                      value={walletNumber}
                      onChange={(e) => setWalletNumber(e.target.value)}
                      placeholder="Wallet Mobile (03XXXXXXXXX) *"
                      className="h-10 px-4 rounded-xl border border-[#E8E8E5] text-xs focus:outline-none focus:border-[#171717]"
                    />
                    <input
                      type="text"
                      required
                      value={transferReference}
                      onChange={(e) => setTransferReference(e.target.value)}
                      placeholder="Transaction ID / TID *"
                      className="h-10 px-4 rounded-xl border border-[#E8E8E5] text-xs focus:outline-none focus:border-[#171717]"
                    />
                  </div>
                )}

                {paymentMethod === 'bank_transfer' && (
                  <div className="pt-2">
                    <input
                      type="text"
                      required
                      value={transferReference}
                      onChange={(e) => setTransferReference(e.target.value)}
                      placeholder="IBFT / Bank Transfer Reference Number *"
                      className="w-full h-10 px-4 rounded-xl border border-[#E8E8E5] text-xs focus:outline-none focus:border-[#171717]"
                    />
                  </div>
                )}

                {paymentMethod === 'custom' && selectedCustomMethod && (
                  <div className="pt-2 space-y-3">
                    {(selectedCustomMethod.accountDetails || selectedCustomMethod.instructions) && (
                      <div className="rounded-xl bg-[#F5F5F3] border border-[#E8E8E5] p-3.5 text-xs space-y-1">
                        {selectedCustomMethod.accountDetails && (
                          <p className="font-mono text-[#171717]">
                            {selectedCustomMethod.accountDetails}
                          </p>
                        )}
                        {selectedCustomMethod.instructions && (
                          <p className="text-[#171717]/65">{selectedCustomMethod.instructions}</p>
                        )}
                      </div>
                    )}
                    <input
                      type="text"
                      required={selectedCustomMethod.requiresReference}
                      value={transferReference}
                      onChange={(e) => setTransferReference(e.target.value)}
                      placeholder={
                        selectedCustomMethod.requiresReference
                          ? `${selectedCustomMethod.name} Transaction Reference *`
                          : `${selectedCustomMethod.name} Reference / Note (optional)`
                      }
                      className="w-full h-10 px-4 rounded-xl border border-[#E8E8E5] text-xs focus:outline-none focus:border-[#171717]"
                    />
                  </div>
                )}

                {paymentMethod === 'card' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <input
                      type="text"
                      required
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      placeholder="Cardholder Name *"
                      className="h-10 px-4 rounded-xl border border-[#E8E8E5] text-xs sm:col-span-2 focus:outline-none focus:border-[#171717]"
                    />
                    <input
                      type="text"
                      required
                      inputMode="numeric"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="Card Number *"
                      className="h-10 px-4 rounded-xl border border-[#E8E8E5] text-xs sm:col-span-2 font-mono focus:outline-none focus:border-[#171717]"
                    />
                    <input
                      type="text"
                      required
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="MM/YY *"
                      className="h-10 px-4 rounded-xl border border-[#E8E8E5] text-xs font-mono focus:outline-none focus:border-[#171717]"
                    />
                    <input
                      type="password"
                      required
                      maxLength={4}
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value)}
                      placeholder="CVC *"
                      className="h-10 px-4 rounded-xl border border-[#E8E8E5] text-xs font-mono focus:outline-none focus:border-[#171717]"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-white rounded-[24px] border border-[#E8E8E5] p-6 sm:p-8 space-y-5 sticky top-24">
                <h2 className="text-xs font-medium uppercase tracking-[0.16em] text-[#171717]/75">
                  Order Summary
                </h2>

                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {cart.map((item) => {
                    const unit = calculateProductPrice(item.product, settings).finalPrice ?? 0;
                    return (
                      <div key={item.product.id} className="flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={item.product.images[0]}
                            alt={item.product.name}
                            referrerPolicy="no-referrer"
                            className="w-11 h-11 rounded-lg object-cover bg-[#EAEAE6] shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-medium text-[#171717] truncate">
                              {item.product.name}
                            </p>
                            <p className="text-[#171717]/55 font-mono text-[11px]">
                              Qty {item.quantity} · {item.product.purity}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono tabular-nums shrink-0">
                          {formatCurrency(unit * item.quantity, settings.currency)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <dl className="space-y-2 text-xs pt-4 border-t border-[#E8E8E5]">
                  <div className="flex justify-between">
                    <dt className="text-[#171717]/60">Subtotal</dt>
                    <dd className="font-mono tabular-nums">
                      {formatCurrency(subtotal, settings.currency)}
                    </dd>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-[#C5A15A]">
                      <dt>Coupon ({appliedCoupon?.code})</dt>
                      <dd className="font-mono tabular-nums">
                        -{formatCurrency(discountAmount, settings.currency)}
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <dt className="text-[#171717]/60">Insured Delivery</dt>
                    <dd className="font-mono tabular-nums">
                      {shippingFee === 0
                        ? 'Complimentary'
                        : formatCurrency(shippingFee, settings.currency)}
                    </dd>
                  </div>
                  <div className="flex justify-between text-sm font-medium pt-3 border-t border-[#E8E8E5]">
                    <dt>Total Payable</dt>
                    <dd className="font-mono tabular-nums">
                      {formatCurrency(totalAmount, settings.currency)}
                    </dd>
                  </div>
                </dl>

                {errorMsg && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting || !user || cart.length === 0}
                  className="w-full h-11 rounded-full bg-[#171717] text-white text-[11px] font-medium tracking-[0.16em] uppercase hover:bg-[#C5A15A] disabled:opacity-45 transition-colors cursor-pointer"
                >
                  {submitting ? 'Verifying & Placing Order...' : 'Confirm & Place Order'}
                </button>

                <div className="flex items-center justify-center gap-2 text-[11px] text-[#171717]/55">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#C5A15A]" />
                  Server-verified payment signature &amp; insured transit
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

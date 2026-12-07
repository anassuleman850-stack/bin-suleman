import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  Check,
  CreditCard,
  Heart,
  LogOut,
  Package,
  Pencil,
  Plus,
  Search,
  Shield,
  ShieldCheck,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import {useStore} from '../context/StoreContext';
import {OperationType, db, handleFirestoreError} from '../lib/firebase';
import {calculateProductPrice, formatCurrency} from '../lib/pricing';
import type {
  CustomerSavedPayment,
  Order,
  OrderItem,
  OrderStatus,
  SavedPaymentMethodType,
} from '../types/jewellery';

interface AccountPageProps {
  onNavigate: (path: string) => void;
}

const TRACKING_STEPS: OrderStatus[] = ['placed', 'confirmed', 'crafting', 'dispatched', 'delivered'];

export function AccountPage({onNavigate}: AccountPageProps) {
  const {
    user,
    isAdmin,
    orders,
    wishlistIds,
    products,
    settings,
    customPaymentMethods,
    savedPayments,
    userPrivateInfo,
    authError,
    signInWithGoogle,
    logout,
    saveCustomerProfile,
  } = useStore();

  const [tab, setTab] = useState<'orders' | 'wishlist' | 'payments' | 'profile'>('orders');
  const [trackingQuery, setTrackingQuery] = useState('');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [orderItemsMap, setOrderItemsMap] = useState<Record<string, OrderItem[]>>({});

  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSavedMsg, setProfileSavedMsg] = useState(false);

  // Saved payment method preference state (non-sensitive only)
  const [editingPaymentId, setEditingPaymentId] = useState<string | null>(null);
  const [payLabel, setPayLabel] = useState('');
  const [payMethodType, setPayMethodType] = useState<SavedPaymentMethodType>('jazzcash');
  const [payAccountHint, setPayAccountHint] = useState('');
  const [payIsDefault, setPayIsDefault] = useState(true);
  const [savingPayment, setSavingPayment] = useState(false);
  const [paymentNotice, setPaymentNotice] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || '');
    }
    if (userPrivateInfo) {
      setPhone(userPrivateInfo.phone || '');
      setAddress(userPrivateInfo.address || '');
      setCity(userPrivateInfo.city || '');
      setPostalCode(userPrivateInfo.postalCode || '');
    }
  }, [user, userPrivateInfo]);

  const wishlistProducts = products.filter((p) => wishlistIds.includes(p.id));
  const filteredOrders = orders.filter((o) => {
    if (!trackingQuery.trim()) return true;
    return o.orderNumber.toLowerCase().includes(trackingQuery.trim().toLowerCase());
  });

  const handleToggleOrderItems = async (order: Order) => {
    if (expandedOrderId === order.id) {
      setExpandedOrderId(null);
      return;
    }
    setExpandedOrderId(order.id);
    if (!orderItemsMap[order.id]) {
      try {
        const snap = await getDocs(collection(db, 'orders', order.id, 'items'));
        setOrderItemsMap((prev) => ({
          ...prev,
          [order.id]: snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<OrderItem, 'id'>)})),
        }));
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, `orders/${order.id}/items`);
      }
    }
  };

  const handleCancelOrder = async (order: Order) => {
    if (!['placed', 'confirmed'].includes(order.orderStatus)) return;
    try {
      await updateDoc(doc(db, 'orders', order.id), {
        orderStatus: 'cancelled',
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    setProfileSavedMsg(false);
    try {
      await saveCustomerProfile({
        displayName: displayName || user.displayName || 'Guest',
        email: user.email || '',
        phone,
        address,
        city,
        postalCode,
      });
      setProfileSavedMsg(true);
      setTimeout(() => setProfileSavedMsg(false), 2500);
    } finally {
      setSavingProfile(false);
    }
  };

  const resetPaymentForm = () => {
    setEditingPaymentId(null);
    setPayLabel('');
    setPayMethodType('jazzcash');
    setPayAccountHint('');
    setPayIsDefault(savedPayments.length === 0);
  };

  const handleLoadSavedPaymentForEdit = (item: CustomerSavedPayment) => {
    setEditingPaymentId(item.id);
    setPayLabel(item.label);
    setPayMethodType(item.methodType);
    setPayAccountHint(item.accountHint);
    setPayIsDefault(item.isDefault);
  };

  const handleSavePaymentPreference = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const cleanLabel = payLabel.trim().slice(0, 64);
    if (!cleanLabel) return;
    const methodId = editingPaymentId || `pref-${Date.now().toString(36)}`;
    setSavingPayment(true);
    setPaymentNotice(null);
    try {
      const batch = writeBatch(db);
      if (payIsDefault) {
        for (const existing of savedPayments) {
          if (existing.id !== methodId && existing.isDefault) {
            batch.update(doc(db, 'users', user.uid, 'paymentMethods', existing.id), {
              isDefault: false,
              updatedAt: serverTimestamp(),
            });
          }
        }
      }
      batch.set(doc(db, 'users', user.uid, 'paymentMethods', methodId), {
        label: cleanLabel,
        methodType: payMethodType,
        accountHint: payAccountHint.trim().slice(0, 64),
        isDefault: payIsDefault,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      resetPaymentForm();
      setPaymentNotice(
        editingPaymentId ? 'Payment preference updated.' : 'Payment preference saved.'
      );
      setTimeout(() => setPaymentNotice(null), 2500);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/paymentMethods/${methodId}`);
    } finally {
      setSavingPayment(false);
    }
  };

  const handleSetDefaultPayment = async (target: CustomerSavedPayment) => {
    if (!user) return;
    try {
      const batch = writeBatch(db);
      for (const existing of savedPayments) {
        if (existing.id === target.id) {
          batch.update(doc(db, 'users', user.uid, 'paymentMethods', existing.id), {
            isDefault: true,
            updatedAt: serverTimestamp(),
          });
        } else if (existing.isDefault) {
          batch.update(doc(db, 'users', user.uid, 'paymentMethods', existing.id), {
            isDefault: false,
            updatedAt: serverTimestamp(),
          });
        }
      }
      await batch.commit();
      setPaymentNotice(`${target.label} set as default.`);
      setTimeout(() => setPaymentNotice(null), 2500);
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.UPDATE,
        `users/${user.uid}/paymentMethods/${target.id}`
      );
    }
  };

  const handleDeleteSavedPayment = async (methodId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'paymentMethods', methodId));
      if (editingPaymentId === methodId) resetPaymentForm();
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.DELETE,
        `users/${user.uid}/paymentMethods/${methodId}`
      );
    }
  };

  return (
    <div className="pt-24 pb-16 px-4 sm:px-8">
      <div className="max-w-[1040px] mx-auto space-y-6">
        <div className="bg-white rounded-[28px] border border-[#E4E0D8] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C6A15B]">
              CLIENT ATELIER
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#25231F] mt-1">
              {user ? user.displayName || 'Client Account' : 'Client Account & Tracking'}
            </h1>
            {user && <p className="text-xs text-[#25231F]/60 mt-1">{user.email}</p>}
          </div>

          {user && (
            <div className="flex flex-wrap items-center gap-2">
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => onNavigate('/admin')}
                  className="px-4 py-2.5 rounded-full bg-[#C6A15B] text-white text-[11px] font-medium tracking-[0.14em] uppercase flex items-center gap-1.5 hover:bg-[#25231F] transition-colors cursor-pointer"
                >
                  <Shield className="w-3.5 h-3.5" />
                  Owner Admin Console
                </button>
              )}
              <button
                type="button"
                onClick={() => void logout()}
                className="px-4 py-2.5 rounded-full border border-[#E4E0D8] text-xs text-[#25231F]/75 hover:border-[#25231F] flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          )}
        </div>

        {!user ? (
          <div className="bg-white rounded-[28px] border border-[#E4E0D8] p-10 text-center max-w-md mx-auto my-8">
            <h2 className="font-serif text-3xl text-[#25231F]">Sign in to your account</h2>
            <p className="text-xs text-[#25231F]/65 mt-3 leading-relaxed">
              Access your saved jewellery wishlist, shipping preferences, and live order crafting
              &amp; delivery tracking.
            </p>
            {authError && (
              <p className="mt-4 text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-3 text-left">
                {authError}
              </p>
            )}
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="mt-6 px-7 py-3 rounded-full bg-[#25231F] text-white text-[11px] font-medium tracking-[0.16em] uppercase hover:bg-[#C6A15B] transition-colors cursor-pointer"
            >
              Continue with Google
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  {id: 'orders', label: `Orders & Tracking (${orders.length})`, icon: Package},
                  {id: 'wishlist', label: `Wishlist (${wishlistProducts.length})`, icon: Heart},
                  {
                    id: 'payments',
                    label: `Payment Methods (${savedPayments.length})`,
                    icon: CreditCard,
                  },
                  {id: 'profile', label: 'Shipping Profile', icon: UserIcon},
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`px-4 py-2 rounded-full text-xs font-medium flex items-center gap-2 transition-colors cursor-pointer ${
                      tab === item.id
                        ? 'bg-[#25231F] text-white'
                        : 'bg-white border border-[#E4E0D8] text-[#25231F]/75 hover:border-[#25231F]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {item.label}
                  </button>
                );
              })}
            </div>

            {tab === 'orders' && (
              <div className="space-y-4">
                <div className="relative max-w-xs">
                  <Search className="w-3.5 h-3.5 text-[#25231F]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={trackingQuery}
                    onChange={(e) => setTrackingQuery(e.target.value)}
                    placeholder="Track by Order ID (e.g. AJ-)"
                    className="w-full h-10 pl-9 pr-4 rounded-full bg-white border border-[#E4E0D8] text-xs focus:outline-none focus:border-[#25231F]"
                  />
                </div>

                {filteredOrders.length === 0 ? (
                  <div className="bg-white rounded-[24px] border border-[#E4E0D8] p-10 text-center">
                    <p className="font-serif text-2xl text-[#25231F]">No orders yet</p>
                    <p className="text-xs text-[#25231F]/60 mt-1">
                      Explore our collections to place your first insured jewellery order.
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate('/collections')}
                      className="mt-5 px-6 py-2.5 rounded-full bg-[#25231F] text-white text-xs uppercase tracking-wider cursor-pointer"
                    >
                      Browse Collections
                    </button>
                  </div>
                ) : (
                  filteredOrders.map((order) => {
                    const stepIdx = TRACKING_STEPS.indexOf(order.orderStatus);
                    const isExpanded = expandedOrderId === order.id;
                    return (
                      <div
                        key={order.id}
                        className="bg-white rounded-[24px] border border-[#E4E0D8] p-6 space-y-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div>
                            <p className="font-mono text-sm font-medium text-[#25231F]">
                              {order.orderNumber}
                            </p>
                            <p className="text-xs text-[#25231F]/60 mt-0.5">{order.itemsSummary}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-mono tabular-nums text-sm font-medium text-[#25231F]">
                              {formatCurrency(order.totalAmount, settings.currency)}
                            </p>
                            <p className="text-[11px] uppercase tracking-[0.12em] text-[#C6A15B] mt-0.5">
                              {order.orderStatus} · {order.paymentMethod.replace('_', ' ')} (
                              {order.paymentStatus})
                            </p>
                          </div>
                        </div>

                        {order.orderStatus !== 'cancelled' && (
                          <div className="grid grid-cols-5 gap-2 pt-2">
                            {TRACKING_STEPS.map((st, idx) => {
                              const done = stepIdx >= idx;
                              return (
                                <div key={st} className="text-center">
                                  <div
                                    className={`h-1.5 rounded-full mb-1.5 ${
                                      done ? 'bg-[#C6A15B]' : 'bg-[#E4E0D8]'
                                    }`}
                                  />
                                  <span
                                    className={`text-[10px] uppercase tracking-[0.08em] ${
                                      done ? 'text-[#25231F] font-medium' : 'text-[#25231F]/40'
                                    }`}
                                  >
                                    {st}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E4E0D8]">
                          <button
                            type="button"
                            onClick={() => void handleToggleOrderItems(order)}
                            className="text-xs font-medium text-[#25231F] underline underline-offset-4 cursor-pointer"
                          >
                            {isExpanded ? 'Hide Receipt Details' : 'View Receipt & Items'}
                          </button>

                          {['placed', 'confirmed'].includes(order.orderStatus) && (
                            <button
                              type="button"
                              onClick={() => void handleCancelOrder(order)}
                              className="text-xs text-red-700 hover:underline cursor-pointer"
                            >
                              Cancel Order
                            </button>
                          )}
                        </div>

                        {isExpanded && (
                          <div className="bg-[#F8F6F1] rounded-2xl p-4 space-y-2.5 text-xs">
                            <p className="text-[#25231F]/70">
                              Ship to: {order.shippingAddress}, {order.shippingCity} · Ref:{' '}
                              <span className="font-mono">{order.paymentReference}</span>
                            </p>
                            {(orderItemsMap[order.id] || []).map((line) => (
                              <div key={line.id} className="flex justify-between items-center">
                                <span>
                                  {line.quantity}x {line.name} ({line.purity})
                                </span>
                                <span className="font-mono tabular-nums">
                                  {formatCurrency(line.lineTotal, settings.currency)}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {tab === 'wishlist' && (
              <div>
                {wishlistProducts.length === 0 ? (
                  <div className="bg-white rounded-[24px] border border-[#E4E0D8] p-10 text-center">
                    <p className="font-serif text-2xl text-[#25231F]">No saved pieces</p>
                    <p className="text-xs text-[#25231F]/60 mt-1">
                      Tap the heart icon on any piece to save it here.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {wishlistProducts.map((p) => {
                      const price = calculateProductPrice(p, settings).finalPrice;
                      return (
                        <div
                          key={p.id}
                          onClick={() => onNavigate(`/product/${p.slug}`)}
                          className="bg-white rounded-[24px] border border-[#E4E0D8] p-4 flex items-center gap-4 cursor-pointer hover:border-[#25231F] transition-colors"
                        >
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            referrerPolicy="no-referrer"
                            className="w-16 h-16 rounded-xl object-cover bg-[#EFECE5]"
                          />
                          <div className="min-w-0">
                            <p className="font-serif text-lg text-[#25231F] truncate">{p.name}</p>
                            <p className="font-mono tabular-nums text-xs text-[#C6A15B] mt-0.5">
                              {formatCurrency(price, settings.currency)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {tab === 'payments' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form
                  onSubmit={(e) => void handleSavePaymentPreference(e)}
                  className="lg:col-span-5 bg-white rounded-[24px] border border-[#E4E0D8] p-6 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-2xl text-[#25231F]">
                      {editingPaymentId ? 'Edit Payment Preference' : 'Add Payment Method'}
                    </h2>
                    {editingPaymentId && (
                      <button
                        type="button"
                        onClick={resetPaymentForm}
                        className="text-xs underline cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>

                  <p className="text-[11px] text-[#25231F]/60 leading-relaxed">
                    Save your preferred mobile wallet, bank alias, or settlement preference for
                    faster checkout. Card numbers and CVCs are never stored.
                  </p>

                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-[#25231F]/55 block mb-1">
                        Nickname / Label *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={64}
                        value={payLabel}
                        onChange={(e) => setPayLabel(e.target.value)}
                        placeholder="e.g. Personal JazzCash / Meezan IBFT"
                        className="w-full h-10 px-4 rounded-xl border border-[#E4E0D8] text-xs"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-[#25231F]/55 block mb-1">
                        Payment Method Type
                      </label>
                      <select
                        value={payMethodType}
                        onChange={(e) => setPayMethodType(e.target.value as SavedPaymentMethodType)}
                        className="w-full h-10 px-4 rounded-xl border border-[#E4E0D8] text-xs bg-white"
                      >
                        <option value="jazzcash">JazzCash Mobile Wallet</option>
                        <option value="easypaisa">Easypaisa Mobile Wallet</option>
                        <option value="bank_transfer">Bank Transfer (IBFT)</option>
                        <option value="cod">Cash on Delivery (COD)</option>
                        <option value="custom">Store Custom Payment Method</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-[#25231F]/55 block mb-1">
                        Wallet Mobile or Bank Reference Hint
                      </label>
                      <input
                        type="text"
                        maxLength={64}
                        value={payAccountHint}
                        onChange={(e) => setPayAccountHint(e.target.value)}
                        placeholder={
                          payMethodType === 'jazzcash' || payMethodType === 'easypaisa'
                            ? '03001234567'
                            : 'e.g. Meezan Account ending 4421'
                        }
                        className="w-full h-10 px-4 rounded-xl border border-[#E4E0D8] text-xs font-mono"
                      />
                    </div>

                    <label className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={payIsDefault}
                        onChange={(e) => setPayIsDefault(e.target.checked)}
                      />
                      Set as default checkout method
                    </label>
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={savingPayment}
                      className="px-6 py-2.5 rounded-full bg-[#25231F] text-white text-[11px] font-medium tracking-[0.14em] uppercase hover:bg-[#C6A15B] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {savingPayment
                        ? 'Saving...'
                        : editingPaymentId
                          ? 'Update Method'
                          : 'Save Payment Method'}
                    </button>
                    {paymentNotice && (
                      <span className="text-xs text-[#C6A15B]">{paymentNotice}</span>
                    )}
                  </div>
                </form>

                <div className="lg:col-span-7 space-y-5">
                  <div className="bg-white rounded-[24px] border border-[#E4E0D8] p-6 space-y-4">
                    <h2 className="font-serif text-2xl text-[#25231F]">Saved Payment Preferences</h2>
                    {savedPayments.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-[#E4E0D8] p-8 text-center text-xs text-[#25231F]/55">
                        No saved payment preferences yet. Add one on the left to pre-fill checkout.
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {savedPayments.map((item) => (
                          <div
                            key={item.id}
                            className="rounded-2xl border border-[#E4E0D8] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="space-y-1 text-xs min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-medium text-sm text-[#25231F]">
                                  {item.label}
                                </span>
                                <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#F8F6F1] text-[#25231F]/70">
                                  {item.methodType.replace('_', ' ')}
                                </span>
                                {item.isDefault && (
                                  <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#C6A15B]/15 text-[#8A6A2B] inline-flex items-center gap-1">
                                    <Check className="w-3 h-3" />
                                    Default
                                  </span>
                                )}
                              </div>
                              {item.accountHint && (
                                <p className="font-mono text-[#25231F]/65">{item.accountHint}</p>
                              )}
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {!item.isDefault && (
                                <button
                                  type="button"
                                  onClick={() => void handleSetDefaultPayment(item)}
                                  className="px-3 py-1.5 rounded-full border border-[#E4E0D8] text-[11px] hover:border-[#25231F] cursor-pointer"
                                >
                                  Make Default
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleLoadSavedPaymentForEdit(item)}
                                className="px-3 py-1.5 rounded-full border border-[#E4E0D8] text-[11px] inline-flex items-center gap-1 hover:border-[#25231F] cursor-pointer"
                              >
                                <Pencil className="w-3 h-3" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteSavedPayment(item.id)}
                                className="px-3 py-1.5 rounded-full border border-red-200 text-[11px] text-red-700 inline-flex items-center gap-1 hover:bg-red-50 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                Remove
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="bg-white rounded-[24px] border border-[#E4E0D8] p-6 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[#25231F]/75">
                      <ShieldCheck className="w-4 h-4 text-[#C6A15B]" />
                      Accepted Store Payment Methods
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      {settings.codEnabled && (
                        <div className="rounded-xl bg-[#F8F6F1] p-3">
                          <p className="font-medium text-[#25231F]">Cash on Delivery</p>
                          <p className="text-[#25231F]/55 mt-0.5">Insured courier handover</p>
                        </div>
                      )}
                      {settings.cardGatewayEnabled && (
                        <div className="rounded-xl bg-[#F8F6F1] p-3">
                          <p className="font-medium text-[#25231F]">Debit / Credit Cards</p>
                          <p className="text-[#25231F]/55 mt-0.5">Entered securely at checkout</p>
                        </div>
                      )}
                      {settings.bankTransferEnabled && (
                        <div className="rounded-xl bg-[#F8F6F1] p-3">
                          <p className="font-medium text-[#25231F]">Bank Transfer (IBFT)</p>
                          <p className="text-[#25231F]/55 mt-0.5 truncate">
                            {settings.bankAccountDetails}
                          </p>
                        </div>
                      )}
                      {settings.jazzCashEnabled && (
                        <div className="rounded-xl bg-[#F8F6F1] p-3">
                          <p className="font-medium text-[#25231F]">JazzCash Merchant</p>
                          <p className="text-[#25231F]/55 mt-0.5 truncate">
                            {settings.jazzCashAccount}
                          </p>
                        </div>
                      )}
                      {settings.easypaisaEnabled && (
                        <div className="rounded-xl bg-[#F8F6F1] p-3">
                          <p className="font-medium text-[#25231F]">Easypaisa Merchant</p>
                          <p className="text-[#25231F]/55 mt-0.5 truncate">
                            {settings.easypaisaAccount}
                          </p>
                        </div>
                      )}
                      {customPaymentMethods
                        .filter((m) => m.active)
                        .map((m) => (
                          <div key={m.id} className="rounded-xl bg-[#F8F6F1] p-3">
                            <p className="font-medium text-[#25231F]">{m.name}</p>
                            <p className="text-[#25231F]/55 mt-0.5 truncate">
                              {m.accountDetails || m.instructions || m.methodType}
                            </p>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'profile' && (
              <form
                onSubmit={(e) => void handleSaveProfile(e)}
                className="bg-white rounded-[24px] border border-[#E4E0D8] p-6 sm:p-8 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Full Name"
                    className="h-10 px-4 rounded-xl border border-[#E4E0D8] text-xs"
                  />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Mobile Number"
                    className="h-10 px-4 rounded-xl border border-[#E4E0D8] text-xs"
                  />
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Default Delivery Address"
                    className="h-10 px-4 rounded-xl border border-[#E4E0D8] text-xs sm:col-span-2"
                  />
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                    className="h-10 px-4 rounded-xl border border-[#E4E0D8] text-xs"
                  />
                  <input
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="Postal Code"
                    className="h-10 px-4 rounded-xl border border-[#E4E0D8] text-xs"
                  />
                </div>
                <div className="flex items-center gap-4">
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="px-6 py-2.5 rounded-full bg-[#25231F] text-white text-[11px] font-medium tracking-[0.14em] uppercase hover:bg-[#C6A15B] transition-colors cursor-pointer"
                  >
                    {savingProfile ? 'Saving...' : 'Save Shipping Profile'}
                  </button>
                  {profileSavedMsg && (
                    <span className="text-xs text-[#C6A15B]">Profile updated.</span>
                  )}
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

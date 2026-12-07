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
  ArrowUpRight,
  Check,
  CreditCard,
  Heart,
  LogOut,
  MapPin,
  MessageCircle,
  Package,
  Pencil,
  Plus,
  Search,
  Shield,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import {ProductCard} from '../components/product/ProductCard';
import {useStore} from '../context/StoreContext';
import {BUSINESS_PROFILE} from '../lib/businessProfile';
import {cx} from '../lib/cx';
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

  const [tab, setTab] = useState<'orders' | 'wishlist' | 'addresses' | 'payments' | 'profile'>('orders');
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

  const STATUS_LABEL: Record<OrderStatus, string> = {
    placed: 'Placed',
    confirmed: 'Confirmed',
    crafting: 'In the workshop',
    dispatched: 'Dispatched',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
  };

  const tabItems = [
    {id: 'orders' as const, label: 'Orders & tracking', icon: Package, count: orders.length},
    {id: 'wishlist' as const, label: 'Wishlist', icon: Heart, count: wishlistProducts.length},
    {id: 'addresses' as const, label: 'Delivery addresses', icon: MapPin, count: null},
    {
      id: 'payments' as const,
      label: 'Payment methods',
      icon: CreditCard,
      count: savedPayments.length,
    },
    {id: 'profile' as const, label: 'Profile', icon: UserIcon, count: null},
  ];

  return (
    <div className="container-editorial pb-20 pt-28 sm:pt-32">
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-hairline pb-6">
        <div>
          <p className="eyebrow text-antique">Client atelier</p>
          <h1 className="display-md mt-2">
            {user ? user.displayName || 'Your account' : 'Your account'}
          </h1>
          {user ? (
            <p className="mt-1.5 text-[11.5px] text-softgrey">{user.email}</p>
          ) : (
            <p className="mt-1.5 max-w-[46ch] text-[12px] leading-relaxed text-softgrey">
              Sign in to see saved pieces, order tracking and your delivery details.
            </p>
          )}
        </div>

        {user && (
          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && (
              <button
                type="button"
                onClick={() => onNavigate('/admin')}
                className="btn btn-outline btn-sm"
              >
                <Shield className="h-3.5 w-3.5" strokeWidth={1.5} />
                Owner console
              </button>
            )}
            <button type="button" onClick={() => void logout()} className="btn btn-outline btn-sm">
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
              Sign out
            </button>
          </div>
        )}
      </div>

      {!user ? (
        <div className="mx-auto mt-14 max-w-md border border-hairline bg-pure p-8 text-center">
          <UserIcon className="mx-auto h-6 w-6 text-antique" strokeWidth={1.3} />
          <h2 className="mt-4 font-serif text-2xl text-charcoal">Sign in to your account</h2>
          <p className="mx-auto mt-2 max-w-[36ch] text-[12px] leading-relaxed text-softgrey">
            Saved pieces, live order tracking, delivery addresses and payment preferences all live
            behind your Google account.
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
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[224px_minmax(0,1fr)] lg:gap-14">
          {/* Sidebar -------------------------------------------------- */}
          <aside>
            <nav aria-label="Account sections" className="lg:hidden">
              <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                {tabItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    aria-pressed={tab === item.id}
                    className="chip shrink-0"
                  >
                    {item.label}
                    {item.count !== null ? ` (${item.count})` : ''}
                  </button>
                ))}
              </div>
            </nav>

            <div className="hidden lg:block">
              <p className="text-[9px] tracking-[0.2em] uppercase text-softgrey">Account</p>
              <ul className="mt-3 divide-y divide-hairline border-y border-hairline">
                {tabItems.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setTab(item.id)}
                      aria-current={tab === item.id ? 'page' : undefined}
                      className={cx(
                        'flex w-full items-center justify-between gap-3 py-3 text-left text-[12px] transition-colors',
                        tab === item.id
                          ? 'text-antique'
                          : 'text-charcoal/70 hover:text-charcoal'
                      )}
                    >
                      <span className="flex items-center gap-2.5">
                        <item.icon className="h-3.5 w-3.5" strokeWidth={1.4} />
                        {item.label}
                      </span>
                      {item.count !== null && (
                        <span className="font-mono text-[10px] tabular-nums text-softgrey">
                          {item.count}
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>

              <div className="mt-6 border border-hairline bg-pure p-4">
                <p className="text-[9px] tracking-[0.18em] uppercase text-softgrey">At your service</p>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-charcoal/75">
                  Order questions, sizing or a private viewing — the atelier replies within one
                  working day.
                </p>
                <a
                  href={`https://wa.me/${BUSINESS_PROFILE.whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-line mt-3 text-charcoal"
                >
                  <MessageCircle className="h-3 w-3" strokeWidth={1.6} />
                  WhatsApp the atelier
                </a>
              </div>
            </div>
          </aside>

          {/* Panels --------------------------------------------------- */}
          <div className="min-w-0">
            {tab === 'orders' && (
              <section>
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-4">
                  <div>
                    <p className="eyebrow text-antique">Orders</p>
                    <h2 className="mt-1.5 font-serif text-2xl text-charcoal">Tracking</h2>
                  </div>
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-softgrey"
                      strokeWidth={1.5}
                    />
                    <input
                      type="search"
                      value={trackingQuery}
                      onChange={(e) => setTrackingQuery(e.target.value)}
                      placeholder="Find by order number"
                      aria-label="Find an order by number"
                      className="h-10 w-full border border-hairline bg-pure pl-9 pr-3 text-[11.5px] text-charcoal placeholder:text-charcoal/30 focus:border-antique focus:outline-none sm:w-64"
                    />
                  </div>
                </div>

                {filteredOrders.length === 0 ? (
                  <div className="mt-8 border border-hairline bg-pure p-10 text-center">
                    <p className="font-serif text-2xl text-charcoal">
                      {orders.length === 0 ? 'No orders yet' : 'No order matches that number'}
                    </p>
                    <p className="mx-auto mt-2 max-w-[38ch] text-[12px] leading-relaxed text-softgrey">
                      {orders.length === 0
                        ? 'Every order is weighed, hallmarked and insured before dispatch. Your first one will appear here.'
                        : 'Check the tracking ID from your confirmation, or ask the atelier to look it up.'}
                    </p>
                    {orders.length === 0 && (
                      <button
                        type="button"
                        onClick={() => onNavigate('/jewellery')}
                        className="btn btn-primary btn-sm mt-6"
                      >
                        Browse jewellery
                      </button>
                    )}
                  </div>
                ) : (
                  <ul className="mt-6 space-y-5">
                    {filteredOrders.map((order) => {
                      const stepIdx = TRACKING_STEPS.indexOf(order.orderStatus);
                      const isExpanded = expandedOrderId === order.id;
                      const cancelled = order.orderStatus === 'cancelled';

                      return (
                        <li key={order.id} className="border border-hairline bg-pure">
                          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-hairline px-5 py-4">
                            <div className="min-w-0">
                              <p className="font-mono text-[12.5px] tabular-nums tracking-[0.04em] text-charcoal">
                                {order.orderNumber}
                              </p>
                              <p className="mt-1 truncate text-[10px] tracking-[0.12em] uppercase text-softgrey">
                                {order.itemsSummary}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-mono text-[13px] tabular-nums text-charcoal">
                                {formatCurrency(order.totalAmount, settings.currency)}
                              </p>
                              <p
                                className={cx(
                                  'mt-1 text-[9.5px] tracking-[0.14em] uppercase',
                                  cancelled ? 'text-red-700' : 'text-antique'
                                )}
                              >
                                {STATUS_LABEL[order.orderStatus]} ·{' '}
                                {order.paymentMethod.replace('_', ' ')} ·{' '}
                                {order.paymentStatus.replace('_', ' ')}
                              </p>
                            </div>
                          </div>

                          {!cancelled && (
                            <ol className="px-5 py-4">
                              {TRACKING_STEPS.map((step, index) => {
                                const done = stepIdx >= index;
                                const current = stepIdx === index;
                                return (
                                  <li key={step} className="flex gap-3">
                                    <div className="flex flex-col items-center">
                                      <span
                                        aria-hidden="true"
                                        className={cx(
                                          'mt-1 h-2 w-2 rounded-full',
                                          done ? 'bg-antique' : 'bg-hairline'
                                        )}
                                      />
                                      {index < TRACKING_STEPS.length - 1 && (
                                        <span
                                          aria-hidden="true"
                                          className={cx(
                                            'w-px flex-1',
                                            stepIdx > index ? 'bg-antique/50' : 'bg-hairline'
                                          )}
                                        />
                                      )}
                                    </div>
                                    <div className={index < TRACKING_STEPS.length - 1 ? 'pb-3' : ''}>
                                      <p
                                        className={cx(
                                          'text-[11px]',
                                          done ? 'text-charcoal' : 'text-softgrey',
                                          current && 'font-medium'
                                        )}
                                      >
                                        {STATUS_LABEL[step]}
                                      </p>
                                    </div>
                                  </li>
                                );
                              })}
                            </ol>
                          )}

                          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline px-5 py-3">
                            <button
                              type="button"
                              onClick={() => void handleToggleOrderItems(order)}
                              aria-expanded={isExpanded}
                              className="text-[10px] tracking-[0.14em] uppercase text-charcoal underline underline-offset-4 transition-colors hover:text-antique"
                            >
                              {isExpanded ? 'Hide receipt' : 'View receipt & items'}
                            </button>

                            {['placed', 'confirmed'].includes(order.orderStatus) && (
                              <button
                                type="button"
                                onClick={() => void handleCancelOrder(order)}
                                className="text-[10px] tracking-[0.14em] uppercase text-red-700 transition-colors hover:text-red-900"
                              >
                                Cancel order
                              </button>
                            )}
                          </div>

                          {isExpanded && (
                            <div className="border-t border-hairline bg-ivory px-5 py-4">
                              <p className="text-[10.5px] leading-relaxed text-softgrey">
                                Ship to: {order.shippingAddress}, {order.shippingCity} · Payment ref{' '}
                                <span className="font-mono text-charcoal">
                                  {order.paymentReference}
                                </span>
                              </p>
                              <ul className="mt-3 divide-y divide-hairline">
                                {(orderItemsMap[order.id] || []).length === 0 ? (
                                  <li className="py-2 text-[11px] text-softgrey">Loading receipt…</li>
                                ) : (
                                  (orderItemsMap[order.id] || []).map((line) => (
                                    <li
                                      key={line.id}
                                      className="flex items-center justify-between gap-3 py-2 text-[11.5px]"
                                    >
                                      <span className="text-charcoal/80">
                                        {line.quantity}× {line.name} ({line.purity})
                                      </span>
                                      <span className="font-mono tabular-nums text-charcoal">
                                        {formatCurrency(line.lineTotal, settings.currency)}
                                      </span>
                                    </li>
                                  ))
                                )}
                              </ul>
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            )}

            {tab === 'wishlist' && (
              <section>
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-4">
                  <div>
                    <p className="eyebrow text-antique">Saved pieces</p>
                    <h2 className="mt-1.5 font-serif text-2xl text-charcoal">Wishlist</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('/wishlist')}
                    className="link-line text-charcoal"
                  >
                    Open wishlist page
                    <ArrowUpRight className="h-3 w-3" strokeWidth={1.6} />
                  </button>
                </div>

                {wishlistProducts.length === 0 ? (
                  <div className="mt-8 border border-hairline bg-pure p-10 text-center">
                    <p className="font-serif text-2xl text-charcoal">No saved pieces</p>
                    <p className="mx-auto mt-2 max-w-[36ch] text-[12px] leading-relaxed text-softgrey">
                      Tap the heart on any piece to keep it here while you decide.
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate('/jewellery')}
                      className="btn btn-primary btn-sm mt-6"
                    >
                      Browse jewellery
                    </button>
                  </div>
                ) : (
                  <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-5">
                    {wishlistProducts.map((product) => (
                      <ProductCard key={product.id} product={product} onNavigate={onNavigate} />
                    ))}
                  </div>
                )}
              </section>
            )}

            {tab === 'addresses' && (
              <section>
                <div className="border-b border-hairline pb-4">
                  <p className="eyebrow text-antique">Delivery</p>
                  <h2 className="mt-1.5 font-serif text-2xl text-charcoal">Address book</h2>
                  <p className="mt-1.5 max-w-[52ch] text-[11.5px] leading-relaxed text-softgrey">
                    These details pre-fill checkout. Every parcel is insured and requires a
                    signature, so a daytime address is best.
                  </p>
                </div>

                <form onSubmit={(e) => void handleSaveProfile(e)} className="mt-6 space-y-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="block sm:col-span-2">
                      <span className="mb-1.5 block text-[9px] tracking-[0.18em] uppercase text-softgrey">
                        Recipient
                      </span>
                      <input
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="Full name as on the CNIC"
                        className="field"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-[9px] tracking-[0.18em] uppercase text-softgrey">
                        Phone
                      </span>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="03001234567"
                        className="field"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-[9px] tracking-[0.18em] uppercase text-softgrey">
                        City
                      </span>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Lahore"
                        className="field"
                      />
                    </label>
                    <label className="block sm:col-span-2">
                      <span className="mb-1.5 block text-[9px] tracking-[0.18em] uppercase text-softgrey">
                        Street address
                      </span>
                      <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="House / street / area"
                        className="field"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-[9px] tracking-[0.18em] uppercase text-softgrey">
                        Postal code
                      </span>
                      <input
                        type="text"
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        placeholder="54000"
                        className="field"
                      />
                    </label>
                  </div>

                  <div className="flex items-center gap-4">
                    <button type="submit" disabled={savingProfile} className="btn btn-primary btn-sm">
                      {savingProfile ? 'Saving…' : 'Save delivery details'}
                    </button>
                    {profileSavedMsg && (
                      <span className="text-[11px] text-antique">Delivery details updated.</span>
                    )}
                  </div>
                </form>
              </section>
            )}

            {tab === 'payments' && (
              <section>
                <div className="border-b border-hairline pb-4">
                  <p className="eyebrow text-antique">Payments</p>
                  <h2 className="mt-1.5 font-serif text-2xl text-charcoal">Payment preferences</h2>
                  <p className="mt-1.5 max-w-[52ch] text-[11.5px] leading-relaxed text-softgrey">
                    Save a wallet number or bank alias to pre-fill checkout. Card numbers and CVCs
                    are never stored.
                  </p>
                </div>

                <div className="mt-6 grid gap-8 lg:grid-cols-12">
                  <form
                    onSubmit={(e) => void handleSavePaymentPreference(e)}
                    className="space-y-4 lg:col-span-6"
                  >
                    <div className="flex items-baseline justify-between">
                      <h3 className="text-[10.5px] font-medium tracking-[0.16em] uppercase text-charcoal">
                        {editingPaymentId ? 'Edit preference' : 'Add a preference'}
                      </h3>
                      {editingPaymentId && (
                        <button
                          type="button"
                          onClick={resetPaymentForm}
                          className="text-[10px] tracking-[0.12em] uppercase text-antique"
                        >
                          Cancel
                        </button>
                      )}
                    </div>

                    <label className="block">
                      <span className="mb-1.5 block text-[9px] tracking-[0.18em] uppercase text-softgrey">
                        Nickname
                      </span>
                      <input
                        type="text"
                        required
                        maxLength={64}
                        value={payLabel}
                        onChange={(e) => setPayLabel(e.target.value)}
                        placeholder="Personal JazzCash / Meezan IBFT"
                        className="field"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1.5 block text-[9px] tracking-[0.18em] uppercase text-softgrey">
                        Method
                      </span>
                      <select
                        value={payMethodType}
                        onChange={(e) => setPayMethodType(e.target.value as SavedPaymentMethodType)}
                        className="field"
                      >
                        <option value="jazzcash">JazzCash mobile wallet</option>
                        <option value="easypaisa">Easypaisa mobile wallet</option>
                        <option value="bank_transfer">Bank transfer (IBFT)</option>
                        <option value="cod">Cash on delivery</option>
                        <option value="custom">Store custom method</option>
                      </select>
                    </label>

                    <label className="block">
                      <span className="mb-1.5 block text-[9px] tracking-[0.18em] uppercase text-softgrey">
                        Wallet number or bank hint
                      </span>
                      <input
                        type="text"
                        maxLength={64}
                        value={payAccountHint}
                        onChange={(e) => setPayAccountHint(e.target.value)}
                        placeholder={
                          payMethodType === 'jazzcash' || payMethodType === 'easypaisa'
                            ? '03001234567'
                            : 'Meezan account ending 4421'
                        }
                        className="field font-mono"
                      />
                    </label>

                    <label className="flex items-center gap-2.5 text-[11.5px] text-charcoal/75">
                      <input
                        type="checkbox"
                        checked={payIsDefault}
                        onChange={(e) => setPayIsDefault(e.target.checked)}
                        className="h-3.5 w-3.5 accent-[#25231f]"
                      />
                      Set as default at checkout
                    </label>

                    <div className="flex items-center gap-3">
                      <button
                        type="submit"
                        disabled={savingPayment}
                        className="btn btn-primary btn-sm"
                      >
                        <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
                        {savingPayment
                          ? 'Saving…'
                          : editingPaymentId
                            ? 'Update preference'
                            : 'Save preference'}
                      </button>
                      {paymentNotice && (
                        <span className="text-[11px] text-antique">{paymentNotice}</span>
                      )}
                    </div>
                  </form>

                  <div className="space-y-6 lg:col-span-6">
                    <div>
                      <h3 className="text-[10.5px] font-medium tracking-[0.16em] uppercase text-charcoal">
                        Saved preferences
                      </h3>
                      {savedPayments.length === 0 ? (
                        <p className="mt-3 border border-dashed border-hairline p-6 text-center text-[11.5px] text-softgrey">
                          Nothing saved yet. Add a preference to pre-fill checkout.
                        </p>
                      ) : (
                        <ul className="mt-3 divide-y divide-hairline border-y border-hairline">
                          {savedPayments.map((item) => (
                            <li key={item.id} className="flex flex-wrap items-start justify-between gap-3 py-3.5">
                              <div className="min-w-0">
                                <p className="flex items-center gap-2 text-[12px] text-charcoal">
                                  {item.label}
                                  {item.isDefault && (
                                    <span className="inline-flex items-center gap-1 bg-pure px-1.5 py-0.5 text-[8.5px] tracking-[0.12em] uppercase text-antique">
                                      <Check className="h-2.5 w-2.5" strokeWidth={2} />
                                      Default
                                    </span>
                                  )}
                                </p>
                                <p className="mt-0.5 text-[10px] tracking-[0.1em] uppercase text-softgrey">
                                  {item.methodType.replace('_', ' ')}
                                  {item.accountHint ? ` · ${item.accountHint}` : ''}
                                </p>
                              </div>
                              <div className="flex items-center gap-3">
                                {!item.isDefault && (
                                  <button
                                    type="button"
                                    onClick={() => void handleSetDefaultPayment(item)}
                                    className="text-[9.5px] tracking-[0.12em] uppercase text-softgrey transition-colors hover:text-charcoal"
                                  >
                                    Set default
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleLoadSavedPaymentForEdit(item)}
                                  aria-label={`Edit ${item.label}`}
                                  className="text-softgrey transition-colors hover:text-charcoal"
                                >
                                  <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteSavedPayment(item.id)}
                                  aria-label={`Delete ${item.label}`}
                                  className="text-softgrey transition-colors hover:text-red-700"
                                >
                                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                                </button>
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="border border-hairline bg-pure p-4">
                      <p className="text-[9px] tracking-[0.18em] uppercase text-softgrey">
                        Accepted at the atelier
                      </p>
                      <div className="mt-2.5 space-y-2 text-[11px]">
                        {settings.bankTransferEnabled && (
                          <p className="text-charcoal/75">
                            <span className="text-charcoal">Bank transfer</span> ·{' '}
                            {settings.bankAccountDetails}
                          </p>
                        )}
                        {settings.jazzCashEnabled && (
                          <p className="text-charcoal/75">
                            <span className="text-charcoal">JazzCash</span> ·{' '}
                            {settings.jazzCashAccount}
                          </p>
                        )}
                        {settings.easypaisaEnabled && (
                          <p className="text-charcoal/75">
                            <span className="text-charcoal">Easypaisa</span> ·{' '}
                            {settings.easypaisaAccount}
                          </p>
                        )}
                        {customPaymentMethods
                          .filter((m) => m.active)
                          .map((method) => (
                            <p key={method.id} className="text-charcoal/75">
                              <span className="text-charcoal">{method.name}</span>
                              {method.accountDetails ? ` · ${method.accountDetails}` : ''}
                            </p>
                          ))}
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {tab === 'profile' && (
              <section>
                <div className="border-b border-hairline pb-4">
                  <p className="eyebrow text-antique">Profile</p>
                  <h2 className="mt-1.5 font-serif text-2xl text-charcoal">Your details</h2>
                </div>

                <form onSubmit={(e) => void handleSaveProfile(e)} className="mt-6 max-w-lg space-y-4">
                  <label className="block">
                    <span className="mb-1.5 block text-[9px] tracking-[0.18em] uppercase text-softgrey">
                      Display name
                    </span>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Your name"
                      className="field"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-[9px] tracking-[0.18em] uppercase text-softgrey">
                      Email
                    </span>
                    <input
                      type="email"
                      value={user.email || ''}
                      readOnly
                      aria-readonly="true"
                      className="field bg-pure text-charcoal/60"
                    />
                  </label>

                  <p className="text-[10.5px] leading-relaxed text-softgrey">
                    Signed in with Google. The email address is managed by your account and cannot
                    be changed here.
                  </p>

                  <div className="flex items-center gap-4">
                    <button type="submit" disabled={savingProfile} className="btn btn-primary btn-sm">
                      {savingProfile ? 'Saving…' : 'Save profile'}
                    </button>
                    {profileSavedMsg && <span className="text-[11px] text-antique">Profile updated.</span>}
                  </div>
                </form>

                <div className="mt-8 border border-hairline bg-pure p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[9px] tracking-[0.18em] uppercase text-softgrey">
                        Default delivery
                      </p>
                      <p className="mt-1.5 text-[12px] leading-relaxed text-charcoal">
                        {address || 'No address saved yet'}
                        {address && city ? `, ${city}` : ''}
                        {postalCode ? ` ${postalCode}` : ''}
                      </p>
                      {phone && (
                        <p className="mt-1 font-mono text-[11px] tabular-nums text-softgrey">{phone}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setTab('addresses')}
                      className="link-line text-charcoal"
                    >
                      Edit delivery details
                      <ArrowUpRight className="h-3 w-3" strokeWidth={1.6} />
                    </button>
                  </div>
                </div>
              </section>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

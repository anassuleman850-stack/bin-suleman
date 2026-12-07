import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  ArrowUpRight,
  Coins,
  CreditCard,
  Layers,
  Lock,
  LogOut,
  Minus,
  Package,
  Pencil,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import {cx} from '../lib/cx';
import {useStore} from '../context/StoreContext';
import {ADMIN_EMAIL, OperationType, db, handleFirestoreError} from '../lib/firebase';
import {calculateProductPrice, formatCurrency} from '../lib/pricing';
import type {
  AvailabilityStatus,
  CollectionItem,
  CollectionSlug,
  Coupon,
  CustomPaymentMethod,
  CustomPaymentType,
  GoldPurity,
  MakingChargeType,
  Order,
  OrderItem,
  OrderStatus,
  PaymentStatus,
  Product,
  ProductCategory,
  StoreSettings,
  UserPrivateInfo,
  UserPublic,
} from '../types/jewellery';

export type AdminTab =
  | 'rates'
  | 'products'
  | 'collections'
  | 'editorial'
  | 'orders'
  | 'customers'
  | 'payments';

const ADMIN_TABS = [
  {id: 'products', label: 'Products & stock', icon: Package},
  {id: 'rates', label: 'Gold rates & shipping', icon: Coins},
  {id: 'collections', label: 'Collections', icon: Layers},
  {id: 'editorial', label: 'Homepage & images', icon: Sparkles},
  {id: 'orders', label: 'Orders', icon: ShoppingBag},
  {id: 'customers', label: 'Customers', icon: Users},
  {id: 'payments', label: 'Payments & coupons', icon: CreditCard},
] as const;

const TAB_INTRO: Record<AdminTab, {title: string; note: string}> = {
  products: {
    title: 'Products & stock',
    note: 'Add a piece, adjust weight, making charges and stock, or import the demo catalogue into an existing store.',
  },
  rates: {
    title: 'Gold rates & shipping',
    note: 'The atelier rate drives every price on the storefront. Update it daily; changes publish immediately.',
  },
  collections: {
    title: 'Collections',
    note: 'Chapter names, subtitles, imagery and order of appearance on the homepage and collection index.',
  },
  editorial: {
    title: 'Homepage & images',
    note: 'Hero copy, editorial imagery and the two brand features that frame the homepage.',
  },
  orders: {
    title: 'Orders',
    note: 'Every order with its signed payment record. Status changes are logged for the client timeline.',
  },
  customers: {
    title: 'Customers',
    note: 'Verified clients, their contact details and order history. Treat this as private data.',
  },
  payments: {
    title: 'Payments & coupons',
    note: 'Store payment methods and coupon codes. Card numbers are never stored anywhere in this system.',
  },
};

interface AdminPageProps {
  initialTab?: AdminTab;
  editProductId?: string | null;
  editCollectionId?: string | null;
  onClearTargets: () => void;
  onNavigate: (path: string) => void;
}

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 960;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

export function AdminPage({
  initialTab = 'products',
  editProductId,
  editCollectionId,
  onClearTargets,
  onNavigate,
}: AdminPageProps) {
  const {
    user,
    isAdmin,
    settings,
    products,
    collections,
    customPaymentMethods,
    authError,
    signInWithGoogle,
    logout,
    importDemoCatalogue,
  } = useStore();
  const [tab, setTab] = useState<AdminTab>(initialTab);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [demoBusy, setDemoBusy] = useState(false);
  const [demoNotice, setDemoNotice] = useState<string | null>(null);

  useEffect(() => {
    if (initialTab) setTab(initialTab);
  }, [initialTab]);

  const handleImportDemoCatalogue = async () => {
    setDemoBusy(true);
    setDemoNotice(null);
    try {
      const result = await importDemoCatalogue();
      const total = result.products + result.collections;
      setDemoNotice(
        total === 0
          ? 'Demo catalogue already imported — nothing to add.'
          : `Added ${result.products} pieces and ${result.collections} chapters.`
      );
    } catch (error) {
      setDemoNotice(error instanceof Error ? error.message : 'Import failed.');
    } finally {
      setDemoBusy(false);
    }
  };

  const [draftSettings, setDraftSettings] = useState<StoreSettings>(settings);
  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  const [draftCollections, setDraftCollections] = useState<CollectionItem[]>(collections);
  useEffect(() => {
    setDraftCollections(collections);
  }, [collections]);

  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [orderItemsMap, setOrderItemsMap] = useState<Record<string, OrderItem[]>>({});
  const [customers, setCustomers] = useState<Array<UserPublic & {privateInfo?: UserPrivateInfo}>>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);

  // Product editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pSku, setPSku] = useState('AJ-NEW-101');
  const [pName, setPName] = useState('');
  const [pCol, setPCol] = useState<CollectionSlug>('gold');
  const [pCat, setPCat] = useState<ProductCategory>('necklaces');
  const [pPurity, setPPurity] = useState<GoldPurity>('22K');
  const [pWeight, setPWeight] = useState('15.0');
  const [pMakingType, setPMakingType] = useState<MakingChargeType>('per_gram');
  const [pMakingVal, setPMakingVal] = useState('2800');
  const [pStone, setPStone] = useState('0');
  const [pFixedOverride, setPFixedOverride] = useState('0');
  const [pPriceOnReq, setPPriceOnReq] = useState(false);
  const [pStock, setPStock] = useState('5');
  const [pAvail, setPAvail] = useState<AvailabilityStatus>('in_stock');
  const [pDesc, setPDesc] = useState('');
  const [pCraft, setPCraft] = useState('Hand-forged 22K atelier finish');
  const [pFinish, setPFinish] = useState('Brushed Champagne Gold');
  const [pHallmark, setPHallmark] = useState('22K 916 Certified');
  const [pFeatured, setPFeatured] = useState(false);
  const [pImages, setPImages] = useState<string[]>([settings.heroImage]);
  const [newImageUrl, setNewImageUrl] = useState('');

  // Coupon state
  const [editingCouponCode, setEditingCouponCode] = useState<string | null>(null);
  const [cCode, setCCode] = useState('');
  const [cType, setCType] = useState<'percentage' | 'fixed'>('percentage');
  const [cValue, setCValue] = useState('5');
  const [cMin, setCMin] = useState('50000');
  const [cActive, setCActive] = useState(true);

  // Custom payment method state
  const [editingMethodId, setEditingMethodId] = useState<string | null>(null);
  const [pmName, setPmName] = useState('');
  const [pmType, setPmType] = useState<CustomPaymentType>('wallet');
  const [pmAccountDetails, setPmAccountDetails] = useState('');
  const [pmInstructions, setPmInstructions] = useState('');
  const [pmRequiresRef, setPmRequiresRef] = useState(true);
  const [pmActive, setPmActive] = useState(true);

  const notify = (msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(null), 2800);
  };

  const loadProductForEdit = (p: Product) => {
    setEditingId(p.id);
    setPSku(p.sku);
    setPName(p.name);
    setPCol(p.collectionSlug);
    setPCat(p.category);
    setPPurity(p.purity);
    setPWeight(String(p.weightGrams));
    setPMakingType(p.makingChargeType);
    setPMakingVal(String(p.makingChargeValue));
    setPStone(String(p.stoneCharge));
    setPFixedOverride(String(p.fixedPriceOverride));
    setPPriceOnReq(p.priceOnRequest);
    setPStock(String(p.stockCount));
    setPAvail(p.availability);
    setPDesc(p.description);
    setPCraft(p.craftsmanship);
    setPFinish(p.finish);
    setPHallmark(p.hallmark);
    setPFeatured(p.isFeatured);
    setPImages(p.images);
  };

  // Respond to external "Edit" shortcut clicks from storefront pages
  useEffect(() => {
    if (editProductId) {
      const target = products.find((p) => p.id === editProductId);
      if (target) {
        setTab('products');
        loadProductForEdit(target);
      }
      onClearTargets();
    }
  }, [editProductId, onClearTargets, products]);

  useEffect(() => {
    if (editCollectionId) {
      setTab('collections');
      onClearTargets();
    }
  }, [editCollectionId, onClearTargets]);

  useEffect(() => {
    if (!isAdmin) return;
    if (tab === 'orders') {
      void (async () => {
        try {
          const snap = await getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc')));
          setAllOrders(snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<Order, 'id'>)})));
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, 'orders');
        }
      })();
    } else if (tab === 'customers') {
      void (async () => {
        try {
          const snap = await getDocs(collection(db, 'users'));
          const baseUsers = snap.docs.map((d) => d.data() as UserPublic);
          const hydrated = await Promise.all(
            baseUsers.map(async (u) => {
              try {
                const priv = await getDoc(doc(db, 'users', u.uid, 'private', 'info'));
                return priv.exists() ? {...u, privateInfo: priv.data() as UserPrivateInfo} : u;
              } catch {
                return u;
              }
            })
          );
          setCustomers(hydrated);
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, 'users');
        }
      })();
    } else if (tab === 'payments') {
      void (async () => {
        try {
          const snap = await getDocs(collection(db, 'coupons'));
          setCoupons(snap.docs.map((d) => d.data() as Coupon));
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, 'coupons');
        }
      })();
    }
  }, [isAdmin, tab]);

  const handleAdminGoogleLogin = async () => {
    setLoginError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Unable to sign in.');
    }
  };

  if (!user || !isAdmin) {
    return (
      <div className="admin-shell flex min-h-screen items-center justify-center bg-ivory px-5 py-16">
        <div className="w-full max-w-md border border-hairline bg-pure p-8 sm:p-10">
          <p className="text-[9px] tracking-[0.22em] uppercase text-antique">Owner access</p>
          <h1 className="mt-2 font-serif text-3xl leading-tight text-charcoal">
            The studio is private.
          </h1>
          <p className="mt-3 text-[12px] leading-relaxed text-softgrey">
            {user
              ? `Signed in as ${user.email}, which does not have owner permissions. Switch to ${ADMIN_EMAIL}.`
              : `Sign in with the verified store owner account (${ADMIN_EMAIL}) to manage pieces, rates, orders and editorial.`}
          </p>

          {(loginError || authError) && (
            <p className="mt-4 border border-red-200 bg-red-50 p-3 text-[11.5px] text-red-700">
              {loginError || authError}
            </p>
          )}

          <div className="mt-6 flex flex-col gap-2.5">
            {!user ? (
              <button
                type="button"
                onClick={() => void handleAdminGoogleLogin()}
                className="btn btn-primary btn-block"
              >
                Admin login with Google
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    await handleAdminGoogleLogin();
                  }}
                  className="btn btn-primary btn-block"
                >
                  Switch to owner account
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/')}
                  className="btn btn-outline btn-block"
                >
                  Return to storefront
                </button>
              </>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4">
            <p className="flex items-center gap-2 text-[10px] tracking-[0.12em] uppercase text-softgrey">
              <Lock className="h-3 w-3 text-antique" strokeWidth={1.6} />
              Google-verified · Firestore rules enforced
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="link-line text-charcoal"
            >
              Storefront
              <ArrowUpRight className="h-3 w-3" strokeWidth={1.6} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const {updatedAt: _omit, ...payload} = draftSettings;
      await setDoc(doc(db, 'settings', 'storeConfig'), {
        ...payload,
        rate24k: Number(draftSettings.rate24k),
        rate22k: Number(draftSettings.rate22k),
        rate21k: Number(draftSettings.rate21k),
        rate18k: Number(draftSettings.rate18k),
        defaultMakingPerGram: Number(draftSettings.defaultMakingPerGram),
        shippingThreshold: Number(draftSettings.shippingThreshold),
        standardShippingFee: Number(draftSettings.standardShippingFee),
        updatedAt: serverTimestamp(),
      });
      notify('Store configuration published.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'settings/storeConfig');
    }
  };

  const handleUploadProductImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      setPImages((prev) => [dataUrl, ...prev].slice(0, 6));
      notify('Product image added.');
    } catch {
      notify('Could not process selected image.');
    }
  };

  const handleUploadSettingImage = async (
    field: 'heroImage' | 'featureCraftImage' | 'featureLifestyleImage',
    file: File
  ) => {
    try {
      const dataUrl = await compressImageFile(file);
      setDraftSettings((prev) => ({...prev, [field]: dataUrl}));
      notify('Image ready. Click Save Editorial Content to publish.');
    } catch {
      notify('Could not process image.');
    }
  };

  const handleUploadCollectionImage = async (idx: number, file: File) => {
    try {
      const dataUrl = await compressImageFile(file);
      setDraftCollections((prev) => {
        const next = [...prev];
        next[idx] = {...next[idx], imageUrl: dataUrl};
        return next;
      });
      notify('Collection cover ready. Click Save Collection to publish.');
    } catch {
      notify('Could not process image.');
    }
  };

  const handleResetProductForm = () => {
    setEditingId(null);
    setPSku('AJ-NEW-101');
    setPName('');
    setPDesc('');
    setPWeight('15.0');
    setPStone('0');
    setPFixedOverride('0');
    setPPriceOnReq(false);
    setPFeatured(false);
    setPImages([settings.heroImage]);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const id =
      editingId ||
      `prod-${pName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 48)}-${Date.now().toString(36)}`;
    const slug = id.replace(/^prod-/, '').slice(0, 100);
    const payload = {
      sku: pSku.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 40) || 'AJ-001',
      name: pName.trim().slice(0, 120),
      slug,
      collectionSlug: pCol,
      category: pCat,
      description: pDesc.trim().slice(0, 1200) || 'Crafted by Ashraf Jewellers.',
      purity: pPurity,
      weightGrams: Math.max(0, Number(pWeight) || 0),
      makingChargeType: pMakingType,
      makingChargeValue: Math.max(0, Number(pMakingVal) || 0),
      stoneCharge: Math.max(0, Number(pStone) || 0),
      priceOnRequest: pPriceOnReq,
      fixedPriceOverride: Math.max(0, Number(pFixedOverride) || 0),
      stockCount: Math.max(0, Math.round(Number(pStock) || 0)),
      availability: pAvail,
      images: pImages.length > 0 ? pImages.slice(0, 6) : [settings.heroImage],
      craftsmanship: pCraft.trim().slice(0, 80) || 'Hand-crafted',
      finish: pFinish.trim().slice(0, 80) || '22K Polish',
      hallmark: pHallmark.trim().slice(0, 80) || '916 Certified',
      isFeatured: pFeatured,
      updatedAt: serverTimestamp(),
    };

    try {
      const existingProd = products.find((x) => x.id === id);
      if (editingId && existingProd?.createdAt) {
        await updateDoc(doc(db, 'products', id), payload);
      } else {
        await setDoc(doc(db, 'products', id), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }
      handleResetProductForm();
      notify(editingId ? 'Product changes saved.' : 'Product added to catalog.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `products/${id}`);
    }
  };

  const handleAdjustStock = async (p: Product, delta: number) => {
    const nextStock = Math.max(0, p.stockCount + delta);
    try {
      await updateDoc(doc(db, 'products', p.id), {
        stockCount: nextStock,
        availability: nextStock === 0 ? 'out_of_stock' : p.availability === 'out_of_stock' ? 'in_stock' : p.availability,
        updatedAt: serverTimestamp(),
      });
      notify(`Updated ${p.sku} stock to ${nextStock}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `products/${p.id}`);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'products', id));
      if (editingId === id) handleResetProductForm();
      notify('Product removed.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `products/${id}`);
    }
  };

  const handleSaveCollection = async (col: CollectionItem) => {
    try {
      const {id, updatedAt: _omit, ...rest} = col;
      await setDoc(doc(db, 'collections', id), {
        ...rest,
        updatedAt: serverTimestamp(),
      });
      notify(`Updated "${col.name}" collection.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `collections/${col.id}`);
    }
  };

  const handleToggleOrderItems = async (orderId: string) => {
    if (orderItemsMap[orderId]) {
      setOrderItemsMap((prev) => {
        const copy = {...prev};
        delete copy[orderId];
        return copy;
      });
      return;
    }
    try {
      const snap = await getDocs(collection(db, 'orders', orderId, 'items'));
      setOrderItemsMap((prev) => ({
        ...prev,
        [orderId]: snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<OrderItem, 'id'>)})),
      }));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, `orders/${orderId}/items`);
    }
  };

  const handleUpdateOrder = async (
    orderId: string,
    orderStatus: OrderStatus,
    paymentStatus: PaymentStatus
  ) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        orderStatus,
        paymentStatus,
        updatedAt: serverTimestamp(),
      });
      setAllOrders((prev) =>
        prev.map((o) => (o.id === orderId ? {...o, orderStatus, paymentStatus} : o))
      );
      notify('Order updated.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const handleSaveCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = (editingCouponCode || cCode).trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!code) return;
    try {
      const payload: Coupon = {
        code,
        discountType: cType,
        discountValue: Math.max(1, Number(cValue) || 1),
        minOrderAmount: Math.max(0, Number(cMin) || 0),
        active: cActive,
      };
      await setDoc(doc(db, 'coupons', code), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
      setCoupons((prev) => [...prev.filter((c) => c.code !== code), payload]);
      setEditingCouponCode(null);
      setCCode('');
      setCValue('5');
      setCMin('50000');
      setCActive(true);
      notify(`Coupon ${code} saved.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `coupons/${code}`);
    }
  };

  const handleResetPaymentMethodForm = () => {
    setEditingMethodId(null);
    setPmName('');
    setPmType('wallet');
    setPmAccountDetails('');
    setPmInstructions('');
    setPmRequiresRef(true);
    setPmActive(true);
  };

  const handleLoadPaymentMethodForEdit = (method: CustomPaymentMethod) => {
    setEditingMethodId(method.id);
    setPmName(method.name);
    setPmType(method.methodType);
    setPmAccountDetails(method.accountDetails);
    setPmInstructions(method.instructions);
    setPmRequiresRef(method.requiresReference);
    setPmActive(method.active);
  };

  const handleSaveCustomPaymentMethod = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = pmName.trim().slice(0, 64);
    if (!cleanName) return;
    const slug = cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48);
    const id = editingMethodId || `pm-${slug || 'method'}-${Date.now().toString(36)}`;
    try {
      await setDoc(doc(db, 'paymentMethods', id), {
        name: cleanName,
        methodType: pmType,
        accountDetails: pmAccountDetails.trim().slice(0, 240),
        instructions: pmInstructions.trim().slice(0, 240),
        requiresReference: pmRequiresRef,
        active: pmActive,
        updatedAt: serverTimestamp(),
      });
      handleResetPaymentMethodForm();
      notify(editingMethodId ? `Updated "${cleanName}" payment method.` : `Added "${cleanName}" payment method.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `paymentMethods/${id}`);
    }
  };

  const handleToggleCustomPaymentActive = async (method: CustomPaymentMethod) => {
    try {
      await updateDoc(doc(db, 'paymentMethods', method.id), {
        active: !method.active,
        updatedAt: serverTimestamp(),
      });
      notify(`${method.name} is now ${!method.active ? 'active' : 'paused'}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `paymentMethods/${method.id}`);
    }
  };

  const handleDeleteCustomPaymentMethod = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'paymentMethods', id));
      if (editingMethodId === id) handleResetPaymentMethodForm();
      notify('Custom payment method removed.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `paymentMethods/${id}`);
    }
  };

  return (
    <div className="admin-shell min-h-screen bg-ivory">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col border-r border-hairline bg-pure lg:flex">
        <div className="border-b border-hairline px-6 py-6">
          <p className="text-[9px] tracking-[0.22em] uppercase text-antique">Ashraf Jewellers</p>
          <p className="mt-1.5 font-serif text-xl leading-none text-charcoal">Studio</p>
          <p className="mt-2 text-[10px] text-softgrey">Owner console</p>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Admin sections">
          {ADMIN_TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              aria-current={tab === item.id ? 'page' : undefined}
              className={cx(
                'mb-0.5 flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-[12px] transition-colors',
                tab === item.id
                  ? 'bg-charcoal text-ivory'
                  : 'text-charcoal/70 hover:bg-ivory hover:text-charcoal'
              )}
            >
              <item.icon className="h-3.5 w-3.5" strokeWidth={1.5} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="border-t border-hairline px-4 py-4">
          <p className="truncate text-[10px] text-softgrey">{user.email}</p>
          <button
            type="button"
            onClick={async () => {
              await logout();
              onNavigate('/');
            }}
            className="mt-2 flex w-full items-center justify-between gap-2 border border-hairline px-3 py-2 text-[10px] tracking-[0.14em] uppercase text-charcoal transition-colors hover:bg-charcoal hover:text-ivory"
          >
            Sign out
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="mt-1.5 flex w-full items-center justify-between gap-2 px-3 py-2 text-[10px] tracking-[0.14em] uppercase text-softgrey transition-colors hover:text-charcoal"
          >
            View storefront
            <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
          </button>
        </div>
      </aside>

      <div className="lg:pl-[248px]">
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-hairline bg-ivory/95 backdrop-blur">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-8">
            <div>
              <p className="text-[9px] tracking-[0.2em] uppercase text-softgrey">
                Studio · {ADMIN_TABS.find((item) => item.id === tab)?.label}
              </p>
              <p className="mt-1 font-serif text-lg leading-none text-charcoal">Owner console</p>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="hidden items-center gap-2 border border-hairline px-3 py-1.5 font-mono text-[10px] tabular-nums text-charcoal sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-[#3F6B4A]" aria-hidden="true" />
                22K · {formatCurrency(settings.rate22k, settings.currency)}/g
              </span>
              {statusNotice && (
                <span className="hidden max-w-[240px] truncate text-[10px] text-antique md:inline">
                  {statusNotice}
                </span>
              )}
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  onNavigate('/');
                }}
                aria-label="Sign out"
                className="flex h-9 w-9 items-center justify-center border border-hairline text-charcoal transition-colors hover:bg-charcoal hover:text-ivory lg:hidden"
              >
                <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          {/* Mobile section nav */}
          <div className="no-scrollbar flex gap-2 overflow-x-auto border-t border-hairline px-4 py-2.5 sm:px-8 lg:hidden">
            {ADMIN_TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                aria-pressed={tab === item.id}
                className={cx(
                  'shrink-0 border px-3 py-1.5 text-[10px] tracking-[0.1em] uppercase transition-colors',
                  tab === item.id
                    ? 'border-charcoal bg-charcoal text-ivory'
                    : 'border-hairline text-charcoal/70'
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </header>

        <div className="space-y-6 px-4 py-6 pb-16 sm:px-8">
          {statusNotice && (
            <p className="border border-hairline bg-pure px-4 py-2.5 text-[11px] text-antique md:hidden">
              {statusNotice}
            </p>
          )}

          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-4">
            <div>
              <p className="text-[9px] tracking-[0.2em] uppercase text-antique">Studio</p>
              <h1 className="mt-1 font-serif text-2xl leading-tight text-charcoal">
                {TAB_INTRO[tab].title}
              </h1>
              <p className="mt-1.5 max-w-[68ch] text-[11.5px] leading-relaxed text-softgrey">
                {TAB_INTRO[tab].note}
              </p>
            </div>
            <p className="font-mono text-[10px] tabular-nums tracking-[0.1em] uppercase text-softgrey">
              {products.length} pieces · {collections.length} chapters
            </p>
          </div>
        {/* TAB: PRODUCTS & STOCK */}
        {tab === 'products' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={(e) => void handleSaveProduct(e)}
              className="lg:col-span-5 bg-white rounded-[24px] border border-[#E4E0D8] p-6 space-y-4 h-fit"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl text-[#25231F]">
                  {editingId ? 'Edit Jewellery Piece' : 'Add New Piece'}
                </h2>
                {editingId && (
                  <button
                    type="button"
                    onClick={handleResetProductForm}
                    className="text-xs underline cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-[#25231F]/55 block mb-1">
                    SKU
                  </label>
                  <input
                    type="text"
                    required
                    value={pSku}
                    onChange={(e) => setPSku(e.target.value.toUpperCase())}
                    className="w-full h-10 px-3 rounded-xl border border-[#E4E0D8] font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-[#25231F]/55 block mb-1">
                    Piece Name
                  </label>
                  <input
                    type="text"
                    required
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    placeholder="Noor Gold Necklace"
                    className="w-full h-10 px-3 rounded-xl border border-[#E4E0D8] text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-[#25231F]/55 block mb-1">
                    Collection
                  </label>
                  <select
                    value={pCol}
                    onChange={(e) => setPCol(e.target.value as CollectionSlug)}
                    className="w-full h-10 px-3 rounded-xl border border-[#E4E0D8] text-xs bg-white"
                  >
                    <option value="gold">Gold Collection</option>
                    <option value="bridal">Bridal Collection</option>
                    <option value="diamond">Diamond Collection</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-[#25231F]/55 block mb-1">
                    Category
                  </label>
                  <select
                    value={pCat}
                    onChange={(e) => setPCat(e.target.value as ProductCategory)}
                    className="w-full h-10 px-3 rounded-xl border border-[#E4E0D8] text-xs bg-white"
                  >
                    <option value="necklaces">Necklaces</option>
                    <option value="bridal-sets">Bridal Sets</option>
                    <option value="rings">Rings</option>
                    <option value="bangles">Bangles</option>
                    <option value="bracelets">Bracelets</option>
                    <option value="earrings">Earrings</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-[#25231F]/55 block mb-1">
                    Purity
                  </label>
                  <select
                    value={pPurity}
                    onChange={(e) => setPPurity(e.target.value as GoldPurity)}
                    className="w-full h-10 px-3 rounded-xl border border-[#E4E0D8] text-xs bg-white"
                  >
                    <option value="22K">22K</option>
                    <option value="24K">24K</option>
                    <option value="21K">21K</option>
                    <option value="18K">18K</option>
                    <option value="Diamond-18K">Diamond-18K</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-[#25231F]/55 block mb-1">
                    Weight (g)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={pWeight}
                    onChange={(e) => setPWeight(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-[#E4E0D8] font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-[#25231F]/55 block mb-1">
                    Making Charge Type
                  </label>
                  <select
                    value={pMakingType}
                    onChange={(e) => setPMakingType(e.target.value as MakingChargeType)}
                    className="w-full h-10 px-3 rounded-xl border border-[#E4E0D8] text-xs bg-white"
                  >
                    <option value="per_gram">Per Gram</option>
                    <option value="fixed">Fixed Total</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-[#25231F]/55 block mb-1">
                    Making Charge
                  </label>
                  <input
                    type="number"
                    value={pMakingVal}
                    onChange={(e) => setPMakingVal(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-[#E4E0D8] font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-[#25231F]/55 block mb-1">
                    Stone Charge
                  </label>
                  <input
                    type="number"
                    value={pStone}
                    onChange={(e) => setPStone(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-[#E4E0D8] font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-[#25231F]/55 block mb-1">
                    Stock Count
                  </label>
                  <input
                    type="number"
                    value={pStock}
                    onChange={(e) => setPStock(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-[#E4E0D8] font-mono text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-[#25231F]/55 block mb-1">
                    Availability
                  </label>
                  <select
                    value={pAvail}
                    onChange={(e) => setPAvail(e.target.value as AvailabilityStatus)}
                    className="w-full h-10 px-3 rounded-xl border border-[#E4E0D8] text-xs bg-white"
                  >
                    <option value="in_stock">In Stock</option>
                    <option value="made_to_order">Made to Order</option>
                    <option value="out_of_stock">Out of Stock</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-[#25231F]/55 block mb-1">
                    Fixed Price Override
                  </label>
                  <input
                    type="number"
                    value={pFixedOverride}
                    onChange={(e) => setPFixedOverride(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-[#E4E0D8] font-mono text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  value={pCraft}
                  onChange={(e) => setPCraft(e.target.value)}
                  placeholder="Craftsmanship"
                  className="h-9 px-2.5 rounded-xl border border-[#E4E0D8] text-xs"
                />
                <input
                  type="text"
                  value={pFinish}
                  onChange={(e) => setPFinish(e.target.value)}
                  placeholder="Finish"
                  className="h-9 px-2.5 rounded-xl border border-[#E4E0D8] text-xs"
                />
                <input
                  type="text"
                  value={pHallmark}
                  onChange={(e) => setPHallmark(e.target.value)}
                  placeholder="Hallmark"
                  className="h-9 px-2.5 rounded-xl border border-[#E4E0D8] text-xs"
                />
              </div>

              <textarea
                rows={3}
                value={pDesc}
                onChange={(e) => setPDesc(e.target.value)}
                placeholder="Piece craftsmanship description..."
                className="w-full p-3 rounded-xl border border-[#E4E0D8] text-xs"
              />

              <div className="flex flex-wrap items-center gap-4 text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pPriceOnReq}
                    onChange={(e) => setPPriceOnReq(e.target.checked)}
                  />
                  Price on Request
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pFeatured}
                    onChange={(e) => setPFeatured(e.target.checked)}
                  />
                  Featured Showcase
                </label>
              </div>

              {/* Product Image Manager */}
              <div className="space-y-2.5 pt-2 border-t border-[#E4E0D8]">
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#E4E0D8] text-xs cursor-pointer hover:border-[#25231F]">
                    <Upload className="w-3.5 h-3.5" />
                    Upload Photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => void handleUploadProductImage(e)}
                      className="hidden"
                    />
                  </label>
                  <div className="flex gap-1.5 flex-1">
                    <input
                      type="url"
                      value={newImageUrl}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      placeholder="Or paste image URL..."
                      className="flex-1 h-9 px-3 rounded-full border border-[#E4E0D8] text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newImageUrl.trim()) return;
                        setPImages((prev) => [newImageUrl.trim(), ...prev].slice(0, 6));
                        setNewImageUrl('');
                      }}
                      className="px-3 h-9 rounded-full bg-[#F8F6F1] text-xs hover:bg-[#25231F] hover:text-white cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>

                <div className="flex gap-2.5 overflow-x-auto pb-1">
                  {pImages.map((img, i) => (
                    <div key={`${img.slice(0, 24)}-${i}`} className="relative shrink-0 group">
                      <img loading="lazy" decoding="async"
                        src={img}
                        alt="Product preview"
                        className={`w-14 h-14 rounded-xl object-cover border ${
                          i === 0 ? 'border-[#C6A15B] ring-1 ring-[#C6A15B]' : 'border-[#E4E0D8]'
                        }`}
                      />
                      {pImages.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setPImages((prev) => prev.filter((_, idx) => idx !== i))}
                          aria-label="Remove image"
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#25231F] text-white flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-11 rounded-full bg-[#25231F] text-white text-[11px] font-medium tracking-[0.16em] uppercase hover:bg-[#C6A15B] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                {editingId ? 'Save Product Changes' : 'Add Product to Catalog'}
              </button>
            </form>

            {/* Product List with Quick Edit & Stock Controls */}
            <div className="lg:col-span-7 space-y-3">
              <div className="rounded-[20px] border border-dashed border-[#C6A15B]/70 bg-[#FBF8F1] p-4">
                <p className="text-[10px] uppercase tracking-wider text-[#25231F]/55">
                  Demo catalogue
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#25231F]/70">
                  Adds any of the 27 demo pieces and 7 chapter documents that are missing from the
                  live catalogue. Existing pieces are never overwritten.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => void handleImportDemoCatalogue()}
                    disabled={demoBusy}
                    className="h-9 px-4 rounded-full bg-[#25231F] text-white text-[10px] font-medium tracking-wider uppercase hover:bg-[#C6A15B] transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {demoBusy ? 'Importing…' : 'Import demo pieces'}
                  </button>
                  {demoNotice && (
                    <span className="text-[11px] text-[#25231F]/65">{demoNotice}</span>
                  )}
                </div>
              </div>

              {products.map((p) => {
                const val = calculateProductPrice(p, settings).finalPrice;
                return (
                  <div
                    key={p.id}
                    className={`bg-white rounded-[20px] border p-4 flex flex-wrap items-center justify-between gap-4 ${
                      editingId === p.id ? 'border-[#C6A15B]' : 'border-[#E4E0D8]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <img loading="lazy" decoding="async"
                        src={p.images[0]}
                        alt={p.name}
                        className="w-14 h-14 rounded-xl object-cover bg-[#EFECE5] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-serif text-lg text-[#25231F] truncate">{p.name}</p>
                        <p className="text-[11px] font-mono text-[#25231F]/60">
                          {p.sku} · {p.purity} · {p.weightGrams}g
                        </p>
                        <p className="text-xs font-mono text-[#C6A15B] mt-0.5">
                          {formatCurrency(val, settings.currency)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <div className="flex items-center gap-1.5 border border-[#E4E0D8] rounded-full px-2 py-1 text-xs">
                        <button
                          type="button"
                          onClick={() => void handleAdjustStock(p, -1)}
                          aria-label="Decrease stock"
                          className="w-5 h-5 flex items-center justify-center hover:text-[#C6A15B] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-mono tabular-nums text-[11px] px-1">
                          {p.stockCount}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleAdjustStock(p, 1)}
                          aria-label="Increase stock"
                          className="w-5 h-5 flex items-center justify-center hover:text-[#C6A15B] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => loadProductForEdit(p)}
                        className="px-3.5 py-1.5 rounded-full border border-[#E4E0D8] text-xs inline-flex items-center gap-1 hover:border-[#25231F] cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                        Edit
                      </button>

                      {confirmDeleteId === p.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmDeleteId(null);
                              void handleDeleteProduct(p.id);
                            }}
                            className="px-3 py-1.5 rounded-full bg-red-600 text-white text-[11px] font-medium cursor-pointer"
                          >
                            Confirm Remove
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-1.5 rounded-full border border-[#E4E0D8] text-[11px] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(p.id)}
                          aria-label={`Remove ${p.name}`}
                          className="px-3 py-1.5 rounded-full border border-[#E4E0D8] text-xs text-red-700 hover:bg-red-50 hover:border-red-200 inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB: GOLD RATES & SHIPPING */}
        {tab === 'rates' && (
          <form
            onSubmit={(e) => void handleSaveSettings(e)}
            className="bg-white rounded-[24px] border border-[#E4E0D8] p-6 sm:p-8 space-y-6 max-w-3xl"
          >
            <div>
              <h2 className="font-serif text-2xl text-[#25231F]">
                Admin Gold Rate Control ({draftSettings.currency}/gram)
              </h2>
              <p className="text-xs text-[#25231F]/60 mt-1">
                All dynamic gold jewellery prices update immediately when you publish new rates.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {(
                [
                  {key: 'rate24k', label: '24K / gram'},
                  {key: 'rate22k', label: '22K / gram'},
                  {key: 'rate21k', label: '21K / gram'},
                  {key: 'rate18k', label: '18K / gram'},
                ] as const
              ).map((r) => (
                <div key={r.key}>
                  <label className="text-[11px] uppercase tracking-wider text-[#25231F]/60 block mb-1.5">
                    {r.label}
                  </label>
                  <input
                    type="number"
                    required
                    value={draftSettings[r.key]}
                    onChange={(e) =>
                      setDraftSettings({...draftSettings, [r.key]: Number(e.target.value)})
                    }
                    className="w-full h-10 px-3 rounded-xl border border-[#E4E0D8] font-mono text-xs"
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[#25231F]/60 block mb-1.5">
                  Default Making / g
                </label>
                <input
                  type="number"
                  value={draftSettings.defaultMakingPerGram}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      defaultMakingPerGram: Number(e.target.value),
                    })
                  }
                  className="w-full h-10 px-3 rounded-xl border border-[#E4E0D8] font-mono text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[#25231F]/60 block mb-1.5">
                  Free Shipping Above
                </label>
                <input
                  type="number"
                  value={draftSettings.shippingThreshold}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      shippingThreshold: Number(e.target.value),
                    })
                  }
                  className="w-full h-10 px-3 rounded-xl border border-[#E4E0D8] font-mono text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[#25231F]/60 block mb-1.5">
                  Standard Courier Fee
                </label>
                <input
                  type="number"
                  value={draftSettings.standardShippingFee}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      standardShippingFee: Number(e.target.value),
                    })
                  }
                  className="w-full h-10 px-3 rounded-xl border border-[#E4E0D8] font-mono text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-[#25231F]/60 block mb-1.5">
                Rate Disclosure Note
              </label>
              <input
                type="text"
                value={draftSettings.rateSourceNote}
                onChange={(e) =>
                  setDraftSettings({...draftSettings, rateSourceNote: e.target.value})
                }
                className="w-full h-10 px-3 rounded-xl border border-[#E4E0D8] text-xs"
              />
            </div>

            <button
              type="submit"
              className="px-7 py-3 rounded-full bg-[#25231F] text-white text-[11px] font-medium tracking-[0.16em] uppercase hover:bg-[#C6A15B] transition-colors cursor-pointer"
            >
              Publish Gold Rates &amp; Settings
            </button>
          </form>
        )}

        {/* TAB: EDIT COLLECTIONS */}
        {tab === 'collections' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {draftCollections.map((col, idx) => (
              <div
                key={col.id}
                className="bg-white rounded-[24px] border border-[#E4E0D8] p-6 space-y-3.5"
              >
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#EFECE5]">
                  <img loading="lazy" decoding="async"
                    src={col.imageUrl}
                    alt={col.name}
                    className="w-full h-full object-cover"
                  />
                  <label className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-white/95 text-[11px] font-medium flex items-center gap-1.5 shadow-sm cursor-pointer hover:bg-[#25231F] hover:text-white transition-colors">
                    <Upload className="w-3 h-3" />
                    Change Photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleUploadCollectionImage(idx, f);
                      }}
                      className="hidden"
                    />
                  </label>
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-wider text-[#25231F]/55 block mb-1">
                    Collection Name
                  </label>
                  <input
                    type="text"
                    value={col.name}
                    onChange={(e) => {
                      const next = [...draftCollections];
                      next[idx] = {...col, name: e.target.value};
                      setDraftCollections(next);
                    }}
                    className="w-full h-9 px-3 rounded-xl border border-[#E4E0D8] text-xs font-medium"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-wider text-[#25231F]/55 block mb-1">
                    Subtitle
                  </label>
                  <input
                    type="text"
                    value={col.subtitle}
                    onChange={(e) => {
                      const next = [...draftCollections];
                      next[idx] = {...col, subtitle: e.target.value};
                      setDraftCollections(next);
                    }}
                    className="w-full h-9 px-3 rounded-xl border border-[#E4E0D8] text-xs"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-wider text-[#25231F]/55 block mb-1">
                    Starting Price Label
                  </label>
                  <input
                    type="text"
                    value={col.startingPriceLabel}
                    onChange={(e) => {
                      const next = [...draftCollections];
                      next[idx] = {...col, startingPriceLabel: e.target.value};
                      setDraftCollections(next);
                    }}
                    className="w-full h-9 px-3 rounded-xl border border-[#E4E0D8] text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-wider text-[#25231F]/55 block mb-1">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={col.description}
                    onChange={(e) => {
                      const next = [...draftCollections];
                      next[idx] = {...col, description: e.target.value};
                      setDraftCollections(next);
                    }}
                    className="w-full p-2.5 rounded-xl border border-[#E4E0D8] text-xs"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => void handleSaveCollection(col)}
                  className="w-full h-10 rounded-full bg-[#25231F] text-white text-[11px] font-medium tracking-wider uppercase hover:bg-[#C6A15B] transition-colors cursor-pointer"
                >
                  Save Collection Changes
                </button>
              </div>
            ))}
          </div>
        )}

        {/* TAB: EDIT HOMEPAGE & EDITORIAL IMAGES */}
        {tab === 'editorial' && (
          <form
            onSubmit={(e) => void handleSaveSettings(e)}
            className="bg-white rounded-[24px] border border-[#E4E0D8] p-6 sm:p-8 space-y-6"
          >
            <h2 className="font-serif text-2xl text-[#25231F]">
              Edit Homepage Copy &amp; Editorial Imagery
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-[10px] uppercase tracking-wider text-[#25231F]/55 block mb-1">
                  Hero Wordmark
                </label>
                <input
                  type="text"
                  value={draftSettings.heroWordmark}
                  onChange={(e) =>
                    setDraftSettings({...draftSettings, heroWordmark: e.target.value})
                  }
                  className="w-full h-10 px-3 rounded-xl border border-[#E4E0D8] text-xs"
                />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-[#25231F]/55 block mb-1">
                  Hero Tagline
                </label>
                <input
                  type="text"
                  value={draftSettings.heroTagline}
                  onChange={(e) =>
                    setDraftSettings({...draftSettings, heroTagline: e.target.value})
                  }
                  className="w-full h-10 px-3 rounded-xl border border-[#E4E0D8] text-xs"
                />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-[#25231F]/55 block mb-1">
                  Hero Subtitle
                </label>
                <input
                  type="text"
                  value={draftSettings.heroSubtitle}
                  onChange={(e) =>
                    setDraftSettings({...draftSettings, heroSubtitle: e.target.value})
                  }
                  className="w-full h-10 px-3 rounded-xl border border-[#E4E0D8] text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] uppercase tracking-wider text-[#25231F]/55 block mb-1">
                Features Editorial Quote
              </label>
              <textarea
                rows={2}
                value={draftSettings.featureQuote}
                onChange={(e) =>
                  setDraftSettings({...draftSettings, featureQuote: e.target.value})
                }
                className="w-full p-3 rounded-xl border border-[#E4E0D8] text-xs"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {(
                [
                  {key: 'heroImage', label: 'Hero Campaign Image'},
                  {key: 'featureCraftImage', label: 'Craftsmanship Close-Up'},
                  {key: 'featureLifestyleImage', label: 'Features Lifestyle Portrait'},
                ] as const
              ).map((imgField) => (
                <div key={imgField.key} className="space-y-2">
                  <label className="text-[10px] uppercase tracking-wider text-[#25231F]/55 block">
                    {imgField.label}
                  </label>
                  <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#EFECE5] border border-[#E4E0D8]">
                    <img loading="lazy" decoding="async"
                      src={draftSettings[imgField.key]}
                      alt={imgField.label}
                      className="w-full h-full object-cover"
                    />
                    <label className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-white/95 text-[11px] font-medium flex items-center gap-1.5 shadow-sm cursor-pointer hover:bg-[#25231F] hover:text-white transition-colors">
                      <Upload className="w-3 h-3" />
                      Replace
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void handleUploadSettingImage(imgField.key, f);
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="submit"
              className="px-7 py-3 rounded-full bg-[#25231F] text-white text-[11px] font-medium tracking-[0.16em] uppercase hover:bg-[#C6A15B] transition-colors cursor-pointer"
            >
              Publish Homepage Content
            </button>
          </form>
        )}

        {/* TAB: MANAGE ORDERS */}
        {tab === 'orders' && (
          <div className="space-y-4">
            {allOrders.length === 0 ? (
              <div className="bg-white rounded-[24px] border border-[#E4E0D8] p-10 text-center text-xs text-[#25231F]/60">
                No customer orders recorded yet.
              </div>
            ) : (
              allOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-[24px] border border-[#E4E0D8] p-6 space-y-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1 text-xs">
                      <p className="font-mono font-medium text-sm text-[#25231F]">
                        {order.orderNumber} · {order.customerName}
                      </p>
                      <p className="text-[#25231F]/65">
                        {order.customerPhone} · {order.shippingAddress}, {order.shippingCity}
                      </p>
                      <p className="text-[#25231F]/75">{order.itemsSummary}</p>
                      <p className="font-mono text-[#C6A15B]">
                        {formatCurrency(order.totalAmount, settings.currency)} ·{' '}
                        {order.paymentMethod.toUpperCase()} ({order.paymentReference})
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={order.orderStatus}
                        onChange={(e) =>
                          void handleUpdateOrder(
                            order.id,
                            e.target.value as OrderStatus,
                            order.paymentStatus
                          )
                        }
                        className="h-9 px-3 rounded-full border border-[#E4E0D8] text-xs bg-white"
                      >
                        <option value="placed">Placed</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="crafting">Crafting</option>
                        <option value="dispatched">Dispatched</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      <select
                        value={order.paymentStatus}
                        onChange={(e) =>
                          void handleUpdateOrder(
                            order.id,
                            order.orderStatus,
                            e.target.value as PaymentStatus
                          )
                        }
                        className="h-9 px-3 rounded-full border border-[#E4E0D8] text-xs bg-white"
                      >
                        <option value="pending">Payment Pending</option>
                        <option value="verified">Payment Verified</option>
                        <option value="failed">Payment Failed</option>
                        <option value="refunded">Refunded</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => void handleToggleOrderItems(order.id)}
                        className="h-9 px-3.5 rounded-full border border-[#E4E0D8] text-xs hover:border-[#25231F] cursor-pointer"
                      >
                        {orderItemsMap[order.id] ? 'Hide Items' : 'Items'}
                      </button>
                    </div>
                  </div>

                  {orderItemsMap[order.id] && (
                    <div className="bg-[#F8F6F1] rounded-2xl p-4 space-y-2 text-xs">
                      {orderItemsMap[order.id].map((line) => (
                        <div key={line.id} className="flex justify-between">
                          <span>
                            {line.quantity}x {line.name} ({line.sku}, {line.purity})
                          </span>
                          <span className="font-mono tabular-nums">
                            {formatCurrency(line.lineTotal, settings.currency)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB: CUSTOMERS */}
        {tab === 'customers' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {customers.map((c) => (
              <div
                key={c.uid}
                className="bg-white rounded-[20px] border border-[#E4E0D8] p-5 text-xs space-y-1.5"
              >
                <p className="font-medium text-sm text-[#25231F]">{c.displayName}</p>
                <p className="text-[#25231F]/65">{c.privateInfo?.email || 'Email protected'}</p>
                {c.privateInfo?.phone && (
                  <p className="font-mono text-[#25231F]/75">{c.privateInfo.phone}</p>
                )}
                {c.privateInfo?.address && (
                  <p className="text-[#25231F]/55">
                    {c.privateInfo.address}, {c.privateInfo.city}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* TAB: PAYMENTS & COUPONS */}
        {tab === 'payments' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={(e) => void handleSaveSettings(e)}
              className="lg:col-span-6 bg-white rounded-[24px] border border-[#E4E0D8] p-6 space-y-4"
            >
              <h2 className="font-serif text-2xl text-[#25231F]">Payment Gateways</h2>
              <div className="space-y-3 text-xs">
                <label className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={draftSettings.codEnabled}
                    onChange={(e) =>
                      setDraftSettings({...draftSettings, codEnabled: e.target.checked})
                    }
                  />
                  Cash on Delivery (COD)
                </label>
                <label className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={draftSettings.cardGatewayEnabled}
                    onChange={(e) =>
                      setDraftSettings({...draftSettings, cardGatewayEnabled: e.target.checked})
                    }
                  />
                  Debit / Credit Card Gateway
                </label>
                <label className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={draftSettings.bankTransferEnabled}
                    onChange={(e) =>
                      setDraftSettings({...draftSettings, bankTransferEnabled: e.target.checked})
                    }
                  />
                  Bank Transfer (IBFT)
                </label>
                <input
                  type="text"
                  value={draftSettings.bankAccountDetails}
                  onChange={(e) =>
                    setDraftSettings({...draftSettings, bankAccountDetails: e.target.value})
                  }
                  placeholder="Bank Account / IBAN Details"
                  className="w-full h-9 px-3 rounded-xl border border-[#E4E0D8]"
                />
                <label className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={draftSettings.jazzCashEnabled}
                    onChange={(e) =>
                      setDraftSettings({...draftSettings, jazzCashEnabled: e.target.checked})
                    }
                  />
                  JazzCash Merchant
                </label>
                <input
                  type="text"
                  value={draftSettings.jazzCashAccount}
                  onChange={(e) =>
                    setDraftSettings({...draftSettings, jazzCashAccount: e.target.value})
                  }
                  placeholder="JazzCash Account"
                  className="w-full h-9 px-3 rounded-xl border border-[#E4E0D8]"
                />
                <label className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={draftSettings.easypaisaEnabled}
                    onChange={(e) =>
                      setDraftSettings({...draftSettings, easypaisaEnabled: e.target.checked})
                    }
                  />
                  Easypaisa Merchant
                </label>
                <input
                  type="text"
                  value={draftSettings.easypaisaAccount}
                  onChange={(e) =>
                    setDraftSettings({...draftSettings, easypaisaAccount: e.target.value})
                  }
                  placeholder="Easypaisa Account"
                  className="w-full h-9 px-3 rounded-xl border border-[#E4E0D8]"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-[#25231F] text-white text-[11px] font-medium tracking-wider uppercase cursor-pointer"
              >
                Save Payment Configuration
              </button>
            </form>

            <div className="lg:col-span-6 bg-white rounded-[24px] border border-[#E4E0D8] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl text-[#25231F]">
                  {editingCouponCode ? `Edit Coupon ${editingCouponCode}` : 'Discount Coupons'}
                </h2>
                {editingCouponCode && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCouponCode(null);
                      setCCode('');
                    }}
                    className="text-xs underline cursor-pointer"
                  >
                    New Coupon
                  </button>
                )}
              </div>

              <form onSubmit={(e) => void handleSaveCoupon(e)} className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  disabled={Boolean(editingCouponCode)}
                  value={editingCouponCode || cCode}
                  onChange={(e) => setCCode(e.target.value.toUpperCase())}
                  placeholder="CODE (e.g. BRIDAL5)"
                  className="h-9 px-3 rounded-xl border border-[#E4E0D8] text-xs font-mono uppercase disabled:bg-[#F8F6F1]"
                />
                <select
                  value={cType}
                  onChange={(e) => setCType(e.target.value as 'percentage' | 'fixed')}
                  className="h-9 px-3 rounded-xl border border-[#E4E0D8] text-xs bg-white"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount</option>
                </select>
                <input
                  type="number"
                  value={cValue}
                  onChange={(e) => setCValue(e.target.value)}
                  placeholder="Value"
                  className="h-9 px-3 rounded-xl border border-[#E4E0D8] text-xs font-mono"
                />
                <input
                  type="number"
                  value={cMin}
                  onChange={(e) => setCMin(e.target.value)}
                  placeholder="Min Order"
                  className="h-9 px-3 rounded-xl border border-[#E4E0D8] text-xs font-mono"
                />
                <label className="col-span-2 flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={cActive}
                    onChange={(e) => setCActive(e.target.checked)}
                  />
                  Coupon Active
                </label>
                <button
                  type="submit"
                  className="col-span-2 h-9 rounded-full bg-[#25231F] text-white text-[11px] uppercase tracking-wider cursor-pointer"
                >
                  {editingCouponCode ? 'Save Coupon Changes' : 'Create Coupon'}
                </button>
              </form>

              <div className="space-y-2 pt-2">
                {coupons.map((c) => (
                  <div
                    key={c.code}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#F8F6F1] text-xs"
                  >
                    <div>
                      <span className="font-mono font-medium">{c.code}</span>
                      <span className="text-[#25231F]/60 ml-2">
                        {c.discountType === 'percentage'
                          ? `${c.discountValue}% off`
                          : `${formatCurrency(c.discountValue, settings.currency)} off`}{' '}
                        · {c.active ? 'Active' : 'Paused'}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCouponCode(c.code);
                          setCType(c.discountType);
                          setCValue(String(c.discountValue));
                          setCMin(String(c.minOrderAmount));
                          setCActive(c.active);
                        }}
                        className="underline cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteDoc(doc(db, 'coupons', c.code));
                          setCoupons((prev) => prev.filter((x) => x.code !== c.code));
                        }}
                        className="text-red-600 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Custom Store Payment Methods */}
            <div className="lg:col-span-12 bg-white rounded-[24px] border border-[#E4E0D8] p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-2xl text-[#25231F]">
                    {editingMethodId
                      ? 'Edit Custom Payment Method'
                      : 'Custom Store Payment Methods'}
                  </h2>
                  <p className="text-xs text-[#25231F]/60 mt-1">
                    Add additional wallets, Raast IDs, or bank rails (e.g., SadaPay, NayaPay, Meezan
                    Raast) shown to customers during checkout.
                  </p>
                </div>
                {editingMethodId && (
                  <button
                    type="button"
                    onClick={handleResetPaymentMethodForm}
                    className="px-4 py-2 rounded-full border border-[#E4E0D8] text-xs hover:border-[#25231F] cursor-pointer"
                  >
                    + Add New Payment Method
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form
                  onSubmit={(e) => void handleSaveCustomPaymentMethod(e)}
                  className="lg:col-span-5 bg-[#F8F6F1]/70 rounded-[20px] border border-[#E4E0D8] p-5 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-[#25231F]/55 block mb-1">
                        Method Name *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={64}
                        value={pmName}
                        onChange={(e) => setPmName(e.target.value)}
                        placeholder="e.g. SadaPay / Raast"
                        className="w-full h-9 px-3 rounded-xl border border-[#E4E0D8] bg-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-[#25231F]/55 block mb-1">
                        Channel Type
                      </label>
                      <select
                        value={pmType}
                        onChange={(e) => setPmType(e.target.value as CustomPaymentType)}
                        className="w-full h-9 px-3 rounded-xl border border-[#E4E0D8] bg-white text-xs"
                      >
                        <option value="wallet">Mobile Wallet</option>
                        <option value="bank">Bank / Raast</option>
                        <option value="cash">In-Boutique / Cash</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase tracking-wider text-[#25231F]/55 block mb-1">
                      Account / IBAN / Wallet Title
                    </label>
                    <input
                      type="text"
                      maxLength={240}
                      value={pmAccountDetails}
                      onChange={(e) => setPmAccountDetails(e.target.value)}
                      placeholder="e.g. Ashraf Jewellers · 0300-XXXXXXX or PK00MEZN..."
                      className="w-full h-9 px-3 rounded-xl border border-[#E4E0D8] bg-white text-xs"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] uppercase tracking-wider text-[#25231F]/55 block mb-1">
                      Customer Instructions
                    </label>
                    <textarea
                      rows={2}
                      maxLength={240}
                      value={pmInstructions}
                      onChange={(e) => setPmInstructions(e.target.value)}
                      placeholder="Transfer total amount and enter transaction ID at checkout."
                      className="w-full p-3 rounded-xl border border-[#E4E0D8] bg-white text-xs"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs pt-1">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={pmRequiresRef}
                        onChange={(e) => setPmRequiresRef(e.target.checked)}
                      />
                      Require Transaction Reference
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={pmActive}
                        onChange={(e) => setPmActive(e.target.checked)}
                      />
                      Active at Checkout
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full h-10 rounded-full bg-[#25231F] text-white text-[11px] font-medium tracking-[0.14em] uppercase hover:bg-[#C6A15B] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {editingMethodId ? 'Update Payment Method' : 'Add Payment Method'}
                  </button>
                </form>

                <div className="lg:col-span-7 space-y-2.5">
                  {customPaymentMethods.length === 0 ? (
                    <div className="rounded-[20px] border border-dashed border-[#E4E0D8] p-8 text-center text-xs text-[#25231F]/55">
                      No custom store payment methods added yet. Use the form on the left to add
                      SadaPay, NayaPay, Raast, or boutique settlement methods.
                    </div>
                  ) : (
                    customPaymentMethods.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-[18px] border border-[#E4E0D8] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1 text-xs min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-medium text-sm text-[#25231F]">{m.name}</span>
                            <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#F8F6F1] text-[#25231F]/70">
                              {m.methodType}
                            </span>
                            <span
                              className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full ${
                                m.active
                                  ? 'bg-[#C6A15B]/15 text-[#8A6A2B]'
                                  : 'bg-[#E4E0D8] text-[#25231F]/55'
                              }`}
                            >
                              {m.active ? 'Active' : 'Paused'}
                            </span>
                          </div>
                          {m.accountDetails && (
                            <p className="font-mono text-[#25231F]/75 truncate">
                              {m.accountDetails}
                            </p>
                          )}
                          {m.instructions && (
                            <p className="text-[#25231F]/55">{m.instructions}</p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => void handleToggleCustomPaymentActive(m)}
                            className="px-3 py-1.5 rounded-full border border-[#E4E0D8] text-[11px] hover:border-[#25231F] cursor-pointer"
                          >
                            {m.active ? 'Pause' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleLoadPaymentMethodForEdit(m)}
                            className="px-3 py-1.5 rounded-full border border-[#E4E0D8] text-[11px] inline-flex items-center gap-1 hover:border-[#25231F] cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteCustomPaymentMethod(m.id)}
                            className="px-3 py-1.5 rounded-full border border-red-200 text-[11px] text-red-700 inline-flex items-center gap-1 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            Remove
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}

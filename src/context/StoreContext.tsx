import React, {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {onAuthStateChanged, signInWithPopup, signOut, type User} from 'firebase/auth';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isAdminEmail,
} from '../lib/firebase';
import {
  DEFAULT_COLLECTIONS,
  DEFAULT_COUPONS,
  DEFAULT_PRODUCTS,
  DEFAULT_STORE_SETTINGS,
} from '../lib/seedData';
import type {
  CartItem,
  CollectionItem,
  CustomPaymentMethod,
  CustomerSavedPayment,
  Order,
  Product,
  StoreSettings,
  UserPrivateInfo,
} from '../types/jewellery';

interface StoreContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  settings: StoreSettings;
  collections: CollectionItem[];
  products: Product[];
  customPaymentMethods: CustomPaymentMethod[];
  savedPayments: CustomerSavedPayment[];
  isLoadingCatalog: boolean;
  cart: CartItem[];
  cartCount: number;
  wishlistIds: string[];
  orders: Order[];
  userPrivateInfo: UserPrivateInfo | null;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<User | null>;
  logout: () => Promise<void>;
  addToCart: (product: Product, quantity?: number) => void;
  updateCartQty: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => Promise<void>;
  seedInitialCatalogIfEmpty: () => Promise<void>;
  /** Admin-only: add any demo pieces/chapters missing from the live catalogue. */
  importDemoCatalogue: () => Promise<{products: number; collections: number}>;
  saveCustomerProfile: (info: Omit<UserPrivateInfo, 'uid' | 'updatedAt'> & {displayName: string}) => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = 'ashraf_jewellers_cart_v1';

export function StoreProvider({children}: {children: React.ReactNode}) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdminDoc, setIsAdminDoc] = useState(false);

  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [collections, setCollections] = useState<CollectionItem[]>(DEFAULT_COLLECTIONS);
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [customPaymentMethods, setCustomPaymentMethods] = useState<CustomPaymentMethod[]>([]);
  const [savedPayments, setSavedPayments] = useState<CustomerSavedPayment[]>([]);
  const [hasRemoteSettings, setHasRemoteSettings] = useState(false);
  const [hasRemoteProducts, setHasRemoteProducts] = useState(false);
  const [hasRemoteCollections, setHasRemoteCollections] = useState(false);
  const [isLoadingCatalog, setIsLoadingCatalog] = useState(true);

  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [userPrivateInfo, setUserPrivateInfo] = useState<UserPrivateInfo | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [cartEntries, setCartEntries] = useState<Array<{productId: string; quantity: number}>>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartEntries));
    } catch {
      // Ignore storage quota issues
    }
  }, [cartEntries]);

  // Listen to auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        setAuthError(null);
      }
      if (nextUser && nextUser.emailVerified) {
        try {
          const userRef = doc(db, 'users', nextUser.uid);
          const userSnap = await getDoc(userRef);
          if (!userSnap.exists()) {
            const safeDisplayName =
              (nextUser.displayName || nextUser.email?.split('@')[0] || 'Client')
                .trim()
                .slice(0, 100) || 'Client';
            await setDoc(userRef, {
              uid: nextUser.uid,
              displayName: safeDisplayName,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
          setIsAdminDoc(adminSnap.exists());
        } catch (err) {
          console.warn('Auth profile bootstrap warning:', err);
        }
      } else {
        setIsAdminDoc(false);
        setWishlistIds([]);
        setOrders([]);
        setSavedPayments([]);
        setUserPrivateInfo(null);
      }
    });
    return () => unsub();
  }, []);

  const isAdmin = Boolean(
    user && user.emailVerified && (isAdminEmail(user.email) || isAdminDoc)
  );

  // Subscribe to StoreSettings
  useEffect(() => {
    const ref = doc(db, 'settings', 'storeConfig');
    const unsub = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          setSettings(snap.data() as StoreSettings);
          setHasRemoteSettings(true);
        } else {
          setHasRemoteSettings(false);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'settings/storeConfig');
      }
    );
    return () => unsub();
  }, []);

  // Subscribe to Collections
  useEffect(() => {
    const q = query(collection(db, 'collections'), orderBy('displayOrder', 'asc'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        if (!snap.empty) {
          setCollections(
            snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<CollectionItem, 'id'>)}))
          );
          setHasRemoteCollections(true);
        } else {
          setHasRemoteCollections(false);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'collections');
      }
    );
    return () => unsub();
  }, []);

  // Subscribe to Products
  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'products'),
      (snap) => {
        if (!snap.empty) {
          setProducts(
            snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<Product, 'id'>)}))
          );
          setHasRemoteProducts(true);
        } else {
          setHasRemoteProducts(false);
        }
        setIsLoadingCatalog(false);
      },
      (error) => {
        setIsLoadingCatalog(false);
        handleFirestoreError(error, OperationType.LIST, 'products');
      }
    );
    return () => unsub();
  }, []);

  // Subscribe to Custom Store Payment Methods
  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'paymentMethods'),
      (snap) => {
        setCustomPaymentMethods(
          snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<CustomPaymentMethod, 'id'>)}))
        );
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'paymentMethods');
      }
    );
    return () => unsub();
  }, []);

  // Seed initial catalog into Firestore automatically when Admin logs in and DB is empty
  const seedInitialCatalogIfEmpty = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const batch = writeBatch(db);
      let writes = 0;

      if (!hasRemoteSettings) {
        batch.set(doc(db, 'settings', 'storeConfig'), {
          ...DEFAULT_STORE_SETTINGS,
          updatedAt: serverTimestamp(),
        });
        writes++;
      }

      // Collections are presentation chapters, so they are seeded independently
      // of the product catalogue — an existing catalogue still gets the new
      // editorial chapters (signature, heritage, everyday, bespoke).
      if (!hasRemoteCollections) {
        for (const col of DEFAULT_COLLECTIONS) {
          const {id, ...colData} = col;
          batch.set(doc(db, 'collections', id), {
            ...colData,
            updatedAt: serverTimestamp(),
          });
          writes++;
        }
      }

      if (!hasRemoteProducts) {
        for (const prod of DEFAULT_PRODUCTS) {
          const {id, ...prodData} = prod;
          batch.set(doc(db, 'products', id), {
            ...prodData,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          writes++;
        }
        for (const coupon of DEFAULT_COUPONS) {
          batch.set(doc(db, 'coupons', coupon.code), {
            ...coupon,
            updatedAt: serverTimestamp(),
          });
          writes++;
        }
      }

      if (writes > 0) {
        await batch.commit();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'seed_catalog');
    }
  }, [hasRemoteCollections, hasRemoteProducts, hasRemoteSettings, isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin && (!hasRemoteSettings || !hasRemoteProducts || !hasRemoteCollections)) {
      void seedInitialCatalogIfEmpty();
    }
  }, [authReady, hasRemoteCollections, isAdmin, hasRemoteProducts, hasRemoteSettings, seedInitialCatalogIfEmpty]);

  // One-click demo catalogue import for an existing store. Only writes the
  // documents that are missing, so a hand-built catalogue is never overwritten.
  const importDemoCatalogue = useCallback(async () => {
    if (!isAdmin) {
      throw new Error('Sign in as an administrator to import the demo catalogue.');
    }

    const existingProductIds = hasRemoteProducts
      ? new Set(products.map((product) => product.id))
      : new Set<string>();
    const existingCollectionIds = hasRemoteCollections
      ? new Set(collections.map((item) => item.id))
      : new Set<string>();

    const batch = writeBatch(db);
    let addedProducts = 0;
    let addedCollections = 0;

    for (const col of DEFAULT_COLLECTIONS) {
      if (existingCollectionIds.has(col.id)) continue;
      const {id, ...colData} = col;
      batch.set(doc(db, 'collections', id), {
        ...colData,
        updatedAt: serverTimestamp(),
      });
      addedCollections++;
    }

    for (const prod of DEFAULT_PRODUCTS) {
      if (existingProductIds.has(prod.id)) continue;
      const {id, ...prodData} = prod;
      batch.set(doc(db, 'products', id), {
        ...prodData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      addedProducts++;
    }

    if (addedProducts + addedCollections > 0) {
      await batch.commit();
    }

    return {products: addedProducts, collections: addedCollections};
  }, [collections, hasRemoteCollections, hasRemoteProducts, isAdmin, products]);

  // Subscribe to user-scoped PII, Wishlist, and Orders ONLY when authReady && verified
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) return;

    const infoRef = doc(db, 'users', user.uid, 'private', 'info');
    const unsubInfo = onSnapshot(
      infoRef,
      (snap) => {
        if (snap.exists()) {
          setUserPrivateInfo(snap.data() as UserPrivateInfo);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, `users/${user.uid}/private/info`);
      }
    );

    const wishRef = collection(db, 'users', user.uid, 'wishlist');
    const unsubWish = onSnapshot(
      wishRef,
      (snap) => {
        setWishlistIds(snap.docs.map((d) => d.id));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, `users/${user.uid}/wishlist`);
      }
    );

    const ordersQuery = query(collection(db, 'orders'), where('userId', '==', user.uid));
    const unsubOrders = onSnapshot(
      ordersQuery,
      (snap) => {
        const list = snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<Order, 'id'>)}));
        list.sort((a, b) => {
          const ta = a.createdAt?.toMillis?.() ?? 0;
          const tb = b.createdAt?.toMillis?.() ?? 0;
          return tb - ta;
        });
        setOrders(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      }
    );

    const savedPayRef = collection(db, 'users', user.uid, 'paymentMethods');
    const unsubSavedPay = onSnapshot(
      savedPayRef,
      (snap) => {
        setSavedPayments(
          snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<CustomerSavedPayment, 'id'>)}))
        );
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, `users/${user.uid}/paymentMethods`);
      }
    );

    return () => {
      unsubInfo();
      unsubWish();
      unsubOrders();
      unsubSavedPay();
    };
  }, [authReady, user]);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      return result.user;
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as {code?: unknown}).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return null;
      }
      if (code === 'auth/popup-blocked') {
        setAuthError(
          'Pop-up sign-in was blocked by your browser. Please allow pop-ups for this site and try again.'
        );
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError(
          'This preview domain is not yet authorized in Firebase Auth. Open the app from its authorized URL or add this hostname in Firebase Authentication settings.'
        );
      } else if (code === 'auth/network-request-failed') {
        setAuthError('Network error while connecting to Google Sign-In. Please check your connection.');
      } else {
        setAuthError(
          err instanceof Error ? err.message : 'Unable to sign in with Google right now.'
        );
      }
      return null;
    }
  }, []);

  const logout = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  const addToCart = useCallback((product: Product, quantity = 1) => {
    if (product.priceOnRequest || product.availability === 'out_of_stock') return;
    setCartEntries((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? {...item, quantity: Math.min(20, item.quantity + quantity)}
            : item
        );
      }
      return [...prev, {productId: product.id, quantity: Math.max(1, quantity)}];
    });
  }, []);

  const updateCartQty = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCartEntries((prev) => prev.filter((item) => item.productId !== productId));
      return;
    }
    setCartEntries((prev) =>
      prev.map((item) =>
        item.productId === productId ? {...item, quantity: Math.min(20, quantity)} : item
      )
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCartEntries((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCartEntries([]);
  }, []);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (!user || !user.emailVerified) {
        await signInWithGoogle();
        return;
      }
      const ref = doc(db, 'users', user.uid, 'wishlist', productId);
      const isSaved = wishlistIds.includes(productId);
      try {
        if (isSaved) {
          await deleteDoc(ref);
        } else {
          await setDoc(ref, {
            productId,
            addedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(
          error,
          isSaved ? OperationType.DELETE : OperationType.CREATE,
          `users/${user.uid}/wishlist/${productId}`
        );
      }
    },
    [signInWithGoogle, user, wishlistIds]
  );

  const saveCustomerProfile = useCallback(
    async (info: Omit<UserPrivateInfo, 'uid' | 'updatedAt'> & {displayName: string}) => {
      if (!user || !user.emailVerified) return;
      try {
        const batch = writeBatch(db);
        const pubRef = doc(db, 'users', user.uid);
        const pubSnap = await getDoc(pubRef);
        if (pubSnap.exists()) {
          batch.update(pubRef, {
            displayName: info.displayName.slice(0, 100),
            updatedAt: serverTimestamp(),
          });
        } else {
          batch.set(pubRef, {
            uid: user.uid,
            displayName: info.displayName.slice(0, 100),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        batch.set(doc(db, 'users', user.uid, 'private', 'info'), {
          uid: user.uid,
          email: info.email.slice(0, 160),
          phone: info.phone.slice(0, 32),
          address: info.address.slice(0, 300),
          city: info.city.slice(0, 80),
          postalCode: info.postalCode.slice(0, 24),
          updatedAt: serverTimestamp(),
        });

        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}/private/info`);
      }
    },
    [user]
  );

  const cart = useMemo<CartItem[]>(() => {
    return cartEntries
      .map((entry) => {
        const product = products.find((p) => p.id === entry.productId);
        return product ? {product, quantity: entry.quantity} : null;
      })
      .filter((x): x is CartItem => x !== null);
  }, [cartEntries, products]);

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const value: StoreContextValue = {
    user,
    authReady,
    isAdmin,
    settings,
    collections,
    products,
    customPaymentMethods,
    savedPayments,
    isLoadingCatalog,
    cart,
    cartCount,
    wishlistIds,
    orders,
    userPrivateInfo,
    authError,
    clearAuthError,
    signInWithGoogle,
    logout,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    toggleWishlist,
    seedInitialCatalogIfEmpty,
    importDemoCatalogue,
    saveCustomerProfile,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

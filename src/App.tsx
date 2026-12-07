import {AnimatePresence, MotionConfig, motion} from 'motion/react';
import {Suspense, lazy, useCallback, useState} from 'react';
import {CartDrawer} from './components/CartDrawer';
import {ErrorBoundary} from './components/ErrorBoundary';
import {Footer} from './components/Footer';
import {Navbar} from './components/Navbar';
import {StoreProvider, useStore} from './context/StoreContext';
import {useRouter} from './lib/router';
import {HomePage} from './pages/HomePage';
import type {AdminTab} from './pages/AdminPage';

/**
 * Route-level code splitting: the homepage ships with the shell, everything
 * else is fetched on first visit. Keeps the initial payload small on mobile
 * data.
 */
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({default: m.AboutPage})));
const AccountPage = lazy(() =>
  import('./pages/AccountPage').then((m) => ({default: m.AccountPage}))
);
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({default: m.AdminPage})));
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((m) => ({default: m.CheckoutPage}))
);
const CollectionsPage = lazy(() =>
  import('./pages/CollectionsPage').then((m) => ({default: m.CollectionsPage}))
);
const FeaturesPage = lazy(() =>
  import('./pages/FeaturesPage').then((m) => ({default: m.FeaturesPage}))
);
const JewelleryPage = lazy(() =>
  import('./pages/JewelleryPage').then((m) => ({default: m.JewelleryPage}))
);
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({default: m.ProductDetailPage}))
);
const WishlistPage = lazy(() =>
  import('./pages/WishlistPage').then((m) => ({default: m.WishlistPage}))
);

/** Quiet editorial placeholder while a route chunk loads. */
function RouteFallback() {
  return (
    <div className="container-editorial pb-20 pt-32" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading page</span>
      <div className="skeleton h-2.5 w-24" />
      <div className="skeleton mt-4 h-9 w-[70%] max-w-xl" />
      <div className="skeleton mt-3 h-3 w-[52%] max-w-md" />
      <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({length: 4}).map((_, index) => (
          <div key={index} className="skeleton aspect-[4/5] w-full" />
        ))}
      </div>
    </div>
  );
}
import type {Coupon, Product} from './types/jewellery';

function StorefrontApp() {
  const {addToCart, isAdmin} = useStore();
  const {route, navigate} = useRouter();

  const [cartOpen, setCartOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  const [adminInitialTab, setAdminInitialTab] = useState<AdminTab>('products');
  const [editProductId, setEditProductId] = useState<string | null>(null);
  const [editCollectionId, setEditCollectionId] = useState<string | null>(null);

  const handleEditProduct = useCallback(
    (productId: string) => {
      setAdminInitialTab('products');
      setEditProductId(productId);
      navigate('/admin');
    },
    [navigate]
  );

  const handleEditCollection = useCallback(
    (collectionId: string) => {
      setAdminInitialTab('collections');
      setEditCollectionId(collectionId);
      navigate('/admin');
    },
    [navigate]
  );

  const handleEditSection = useCallback(
    (tab: 'rates' | 'collections' | 'editorial') => {
      setAdminInitialTab(tab);
      navigate('/admin');
    },
    [navigate]
  );

  const handleClearAdminTargets = useCallback(() => {
    setEditProductId(null);
    setEditCollectionId(null);
  }, []);

  const handleBuyNow = useCallback(
    (product: Product) => {
      addToCart(product, 1);
      navigate('/checkout');
    },
    [addToCart, navigate]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-ivory text-charcoal">
        {route.page !== 'admin' && (
          <Navbar
            currentPage={route.page}
            currentSlug={route.slug}
            onNavigate={navigate}
            onOpenCart={() => setCartOpen(true)}
          />
        )}

        <main
          className={
            route.page === 'home' || route.page === 'admin' ? 'flex-1' : 'flex-1 pt-0 lg:pt-6'
          }
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={`${route.pathname}${route.search}`}
              initial={{opacity: 0, y: route.page === 'home' ? 0 : 10}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: route.page === 'home' ? 0 : -8}}
              transition={{duration: 0.32, ease: [0.22, 1, 0.36, 1]}}
            >
              <Suspense fallback={<RouteFallback />}>
              {route.page === 'home' && (
                <HomePage
                  onNavigate={navigate}
                  onEditProduct={handleEditProduct}
                  onEditCollection={handleEditCollection}
                  onEditSection={handleEditSection}
                />
              )}

              {route.page === 'collections' && (
                <CollectionsPage
                  collectionSlug={route.slug}
                  searchParams={route.search}
                  onNavigate={navigate}
                  onEditCollection={isAdmin ? handleEditCollection : undefined}
                />
              )}

              {route.page === 'jewellery' && (
                <JewelleryPage
                  category={route.slug}
                  searchParams={route.search}
                  onNavigate={navigate}
                />
              )}

              {route.page === 'product' && (
                <ProductDetailPage
                  slug={route.slug}
                  onNavigate={navigate}
                  onBuyNow={handleBuyNow}
                  onEditProduct={handleEditProduct}
                />
              )}

              {route.page === 'features' && (
                <FeaturesPage onNavigate={navigate} onEditSection={handleEditSection} />
              )}

              {(route.page === 'about' || route.page === 'contact') && (
                <AboutPage focusContact={route.page === 'contact'} onNavigate={navigate} />
              )}

              {route.page === 'wishlist' && <WishlistPage onNavigate={navigate} />}

              {route.page === 'account' && <AccountPage onNavigate={navigate} />}

              {route.page === 'checkout' && (
                <CheckoutPage
                  appliedCoupon={appliedCoupon}
                  onOrderSuccess={() => setAppliedCoupon(null)}
                  onNavigate={navigate}
                />
              )}

              {route.page === 'admin' && (
                <AdminPage
                  initialTab={adminInitialTab}
                  editProductId={editProductId}
                  editCollectionId={editCollectionId}
                  onClearTargets={handleClearAdminTargets}
                  onNavigate={navigate}
                />
              )}
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </main>

        {route.page !== 'admin' && <Footer onNavigate={navigate} />}

        <CartDrawer
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          appliedCoupon={appliedCoupon}
          onApplyCoupon={setAppliedCoupon}
          onProceedToCheckout={() => {
            setCartOpen(false);
            navigate('/checkout');
          }}
          onBrowse={() => navigate('/jewellery')}
        />
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <StorefrontApp />
      </StoreProvider>
    </ErrorBoundary>
  );
}

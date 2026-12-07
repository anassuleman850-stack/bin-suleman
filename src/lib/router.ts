import {useCallback, useEffect, useState} from 'react';

export interface RouteMatch {
  pathname: string;
  search: string;
  page:
    | 'home'
    | 'collections'
    | 'jewellery'
    | 'wishlist'
    | 'product'
    | 'features'
    | 'about'
    | 'contact'
    | 'account'
    | 'checkout'
    | 'admin';
  slug?: string;
}

// A single-file build (or a page opened straight from disk) has no origin to
// push paths against, so fall back to fragment routing in that case.
function hashRouting(): boolean {
  if (typeof window === 'undefined') return false;
  const protocol = window.location.protocol;
  return protocol === 'file:' || protocol === 'blob:' || protocol === 'null:';
}

function currentLocation(): {pathname: string; search: string} {
  if (typeof window === 'undefined') return {pathname: '/', search: ''};
  if (hashRouting()) {
    const raw = window.location.hash.replace(/^#/, '');
    const [pathname, search = ''] = raw.split('?');
    return {pathname: pathname || '/', search: search ? `?${search}` : ''};
  }
  return {pathname: window.location.pathname, search: window.location.search};
}

export function parseRoute(pathname: string, search = ''): RouteMatch {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return {pathname: '/', search, page: 'home'};
  if (clean === '/collections') return {pathname: clean, search, page: 'collections'};
  if (clean.startsWith('/collections/')) {
    return {
      pathname: clean,
      search,
      page: 'collections',
      slug: clean.slice('/collections/'.length),
    };
  }
  if (clean === '/jewellery') return {pathname: clean, search, page: 'jewellery'};
  if (clean.startsWith('/jewellery/')) {
    return {pathname: clean, search, page: 'jewellery', slug: clean.slice('/jewellery/'.length)};
  }
  if (clean === '/wishlist' || clean === '/saved') {
    return {pathname: clean, search, page: 'wishlist'};
  }
  if (clean === '/bespoke' || clean === '/custom-design') {
    return {pathname: clean, search, page: 'collections', slug: 'bespoke'};
  }
  if (clean.startsWith('/product/')) {
    return {pathname: clean, search, page: 'product', slug: clean.slice('/product/'.length)};
  }
  if (clean === '/features' || clean === '/services') {
    return {pathname: clean, search, page: 'features'};
  }
  if (clean === '/about') return {pathname: clean, search, page: 'about'};
  if (clean === '/contact') return {pathname: clean, search, page: 'contact'};
  if (clean === '/account') return {pathname: clean, search, page: 'account'};
  if (clean === '/checkout') return {pathname: clean, search, page: 'checkout'};
  if (clean === '/admin') return {pathname: clean, search, page: 'admin'};
  return {pathname: '/', search, page: 'home'};
}

export function navigateTo(path: string): void {
  const current = currentLocation();
  const currentFull = current.pathname + current.search;
  if (currentFull === path) {
    window.scrollTo({top: 0, behavior: 'smooth'});
    return;
  }
  if (hashRouting()) {
    window.location.hash = path;
    window.dispatchEvent(new PopStateEvent('popstate'));
    window.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior});
    return;
  }
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior});
}

export function useRouter() {
  const [route, setRoute] = useState<RouteMatch>(() => {
    const current = currentLocation();
    return parseRoute(current.pathname, current.search);
  });

  useEffect(() => {
    const onPopState = () => {
      const current = currentLocation();
      setRoute(parseRoute(current.pathname, current.search));
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onPopState);
    };
  }, []);

  const navigate = useCallback((path: string) => {
    navigateTo(path);
  }, []);

  return {route, navigate};
}

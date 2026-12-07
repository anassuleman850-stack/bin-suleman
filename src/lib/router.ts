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
  const currentFull = window.location.pathname + window.location.search;
  if (currentFull === path) {
    window.scrollTo({top: 0, behavior: 'smooth'});
    return;
  }
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior});
}

export function useRouter() {
  const [route, setRoute] = useState<RouteMatch>(() =>
    parseRoute(
      typeof window !== 'undefined' ? window.location.pathname : '/',
      typeof window !== 'undefined' ? window.location.search : ''
    )
  );

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRoute(window.location.pathname, window.location.search));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path: string) => {
    navigateTo(path);
  }, []);

  return {route, navigate};
}

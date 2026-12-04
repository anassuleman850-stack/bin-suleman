import {Menu, Search, ShoppingBag, User as UserIcon, X} from 'lucide-react';
import {useState} from 'react';
import {useStore} from '../context/StoreContext';

interface NavbarProps {
  currentPage: string;
  currentSlug?: string;
  onNavigate: (path: string) => void;
  onOpenCart: () => void;
}

export function Navbar({currentPage, currentSlug, onNavigate, onOpenCart}: NavbarProps) {
  const {cartCount, isAdmin} = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    {label: 'HOME', path: '/', isActive: () => currentPage === 'home'},
    {
      label: 'COLLECTIONS',
      path: '/collections',
      isActive: () => currentPage === 'collections' && !currentSlug,
    },
    {
      label: 'GOLD',
      path: '/collections/gold',
      isActive: () => currentPage === 'collections' && currentSlug === 'gold',
    },
    {
      label: 'BRIDAL',
      path: '/collections/bridal',
      isActive: () => currentPage === 'collections' && currentSlug === 'bridal',
    },
    {
      label: 'DIAMOND',
      path: '/collections/diamond',
      isActive: () => currentPage === 'collections' && currentSlug === 'diamond',
    },
    {label: 'SERVICES', path: '/services', isActive: () => currentPage === 'features'},
    {label: 'ABOUT US', path: '/about', isActive: () => currentPage === 'about'},
    {label: 'CONTACT', path: '/contact', isActive: () => currentPage === 'contact'},
  ];

  const handleLink = (path: string) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header className="fixed top-4 left-0 right-0 z-40 px-4 sm:px-8 pointer-events-none">
      <div className="max-w-[1360px] mx-auto flex items-center justify-between gap-3 pointer-events-auto">
        {/* Top-left floating rounded brand pill */}
        <button
          type="button"
          onClick={() => handleLink('/')}
          className="h-11 px-5 rounded-full bg-white/90 backdrop-blur-md border border-[#E8E8E5] shadow-[0_6px_24px_rgba(0,0,0,0.04)] flex items-center whitespace-nowrap shrink-0 hover:border-[#C5A15A]/60 transition-colors cursor-pointer"
        >
          <span className="text-base font-light tracking-[-0.03em] text-[#171717]">
            ashraf<span className="text-[#C5A15A]">.</span>
          </span>
        </button>

        {/* Top-right floating rounded navigation bar */}
        <div className="h-11 pl-4 xl:pl-6 pr-1.5 rounded-full bg-white/90 backdrop-blur-md border border-[#E8E8E5] shadow-[0_6px_24px_rgba(0,0,0,0.04)] flex items-center gap-4 xl:gap-6">
          <nav className="hidden lg:flex items-center gap-4 xl:gap-5" aria-label="Primary navigation">
            {navLinks.map((item) => {
              const active = item.isActive();
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleLink(item.path)}
                  className={`text-[10.5px] font-medium tracking-[0.14em] transition-colors whitespace-nowrap shrink-0 relative py-1 cursor-pointer after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1px] after:bg-[#C5A15A] after:transition-all after:duration-200 ${
                    active
                      ? 'text-[#171717] after:w-full'
                      : 'text-[#171717]/75 hover:text-[#171717] after:w-0 hover:after:w-full'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleLink('/admin')}
              className={`text-[10.5px] font-medium tracking-[0.14em] transition-colors whitespace-nowrap shrink-0 relative py-1 cursor-pointer after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1px] after:bg-[#C5A15A] after:transition-all after:duration-200 ${
                currentPage === 'admin'
                  ? 'text-[#171717] after:w-full'
                  : isAdmin
                    ? 'text-[#C5A15A] hover:text-[#171717] after:w-0 hover:after:w-full'
                    : 'text-[#171717]/65 hover:text-[#171717] after:w-0 hover:after:w-full'
              }`}
            >
              ADMIN
            </button>
          </nav>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => handleLink('/collections')}
              aria-label="Search collection"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#171717]/75 hover:text-[#171717] hover:bg-[#F5F5F3] transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={() => handleLink('/account')}
              aria-label="Customer account and orders"
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                currentPage === 'account'
                  ? 'bg-[#F5F5F3] text-[#171717]'
                  : 'text-[#171717]/75 hover:text-[#171717] hover:bg-[#F5F5F3]'
              }`}
            >
              <UserIcon className="w-3.5 h-3.5" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label="Open shopping bag"
              className="relative w-8 h-8 rounded-full bg-[#171717] text-white flex items-center justify-center hover:bg-[#C5A15A] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.6} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#C5A15A] text-white text-[9px] font-mono tabular-nums flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle menu"
              className="lg:hidden w-8 h-8 rounded-full flex items-center justify-center text-[#171717] hover:bg-[#F5F5F3] transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Compact mobile & tablet floating drawer */}
      {mobileOpen && (
        <div className="lg:hidden max-w-[1360px] mx-auto mt-2 p-4 rounded-[20px] bg-white/95 backdrop-blur-md border border-[#E8E8E5] shadow-lg pointer-events-auto grid grid-cols-2 sm:grid-cols-3 gap-2">
          {navLinks.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleLink(item.path)}
              className={`py-2 px-3 rounded-xl text-left text-xs font-medium tracking-[0.14em] ${
                item.isActive() ? 'bg-[#F5F5F3] text-[#171717]' : 'text-[#171717]/80'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleLink('/admin')}
            className="py-2 px-3 rounded-xl text-left text-xs font-medium tracking-[0.14em] text-[#C5A15A] hover:bg-[#F5F5F3]"
          >
            {isAdmin ? 'ADMIN DASHBOARD' : 'ADMIN LOGIN'}
          </button>
        </div>
      )}
    </header>
  );
}

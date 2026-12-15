import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, isBrandAdmin, logout } = useAuth();
  const { cartCount, favoritesCount } = useStore();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);

  const isWomen = location.pathname.startsWith('/women');
  const isMen = location.pathname.startsWith('/men');
  const isHome = location.pathname === '/';
  const isStudio = location.pathname.startsWith('/style-studio');

  const handleSearchSubmit = (e) => {
    e.preventDefault();

    const q = searchQuery.trim();

    setSearchOpen(false);

    if (q) {
      navigate(`/products?search=${encodeURIComponent(q)}`);
    } else {
      navigate('/products');
    }
  };

  const handleLogout = () => {
    logout();
    setAccountDropdownOpen(false);
    navigate('/signin');
  };

  const accountLinkClass =
    'group flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-left transition-all duration-200 hover:bg-[#F1EAE0]';

  const AccountIcon = ({ children }) => (
    <span className="w-9 h-9 rounded-lg bg-[#EDE5DA] flex items-center justify-center text-[#79634F] group-hover:text-[#49382D] group-hover:bg-[#E5D8C8] transition-all duration-200 shrink-0">
      <span className="material-symbols-outlined text-[19px]">
        {children}
      </span>
    </span>
  );

  return (
    <>
      <header className="fixed top-0 w-full z-50 bg-surface/90 backdrop-blur-xl border-b border-outline-variant/30 shadow-[0_1px_8px_rgba(44,38,35,0.04)]">

        <div className="h-16 max-w-[1440px] mx-auto px-5 md:px-margin flex items-center justify-between gap-4">

          <div className="flex items-center gap-3">

            <button
              type="button"
              className="lg:hidden p-1.5 text-on-surface-variant hover:text-primary"
              aria-label="Toggle Menu"
              onClick={() => setMobileMenuOpen((v) => !v)}
            >
              <span className="material-symbols-outlined text-[22px]">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>

            <Link to="/" className="flex items-center gap-2 focus:outline-none">
              <span className="font-headline-sm text-headline-sm tracking-[0.18em] uppercase text-primary font-medium">
                MIXORA
              </span>
            </Link>

          </div>

          <nav className="hidden lg:flex items-center gap-space-lg">

            <Link
              to="/"
              className={`font-label-lg text-label-lg uppercase tracking-wider transition-colors ${
                isHome
                  ? 'text-primary font-semibold underline underline-offset-8 decoration-secondary'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              Home
            </Link>

            <div
              className="inline-flex items-center p-0.5 rounded-full border border-outline-variant bg-surface-container-low"
              role="tablist"
            >

              <button
                type="button"
                role="tab"
                aria-selected={isWomen}
                onClick={() => navigate('/women')}
                className={`px-4 py-1 text-xs tracking-wider uppercase font-medium rounded-full transition-all duration-200 ${
                  isWomen
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                Women
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={isMen}
                onClick={() => navigate('/men')}
                className={`px-4 py-1 text-xs tracking-wider uppercase font-medium rounded-full transition-all duration-200 ${
                  isMen
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                Men
              </button>

            </div>

            <Link
              to="/style-studio"
              className={`font-label-lg text-label-lg uppercase tracking-wider transition-colors ${
                isStudio
                  ? 'text-primary font-semibold underline underline-offset-8 decoration-secondary'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              Style Studio
            </Link>

          </nav>

          <div className="flex items-center gap-3 sm:gap-space-md">

            <button
              type="button"
              aria-label="Search"
              onClick={() => setSearchOpen((v) => !v)}
              className="text-on-surface-variant hover:text-primary transition-colors flex items-center justify-center p-1"
            >
              <span className="material-symbols-outlined text-[22px]">
                search
              </span>
            </button>

            <Link
              to="/saved"
              aria-label="Wishlist"
              className="relative text-on-surface-variant hover:text-primary transition-colors flex items-center justify-center p-1"
            >
              <span className="material-symbols-outlined text-[22px]">
                favorite
              </span>

              {favoritesCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-secondary text-on-secondary font-label-sm text-[10px] leading-none rounded-full flex items-center justify-center font-medium shadow-sm">
                  {favoritesCount}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              aria-label="Shopping Bag"
              className="relative text-on-surface-variant hover:text-primary transition-colors flex items-center justify-center p-1"
            >
              <span className="material-symbols-outlined text-[22px]">
                shopping_bag
              </span>

              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-primary text-on-primary font-label-sm text-[10px] leading-none rounded-full flex items-center justify-center font-medium shadow-sm">
                  {cartCount}
                </span>
              )}
            </Link>

            <div className="relative">

              <button
                type="button"
                aria-label="Account Profile"
                aria-expanded={accountDropdownOpen}
                onClick={() => setAccountDropdownOpen((v) => !v)}
                className="w-9 h-9 rounded-full bg-[#B69A7D] text-white hover:bg-[#8D7056] transition-all duration-200 flex items-center justify-center shadow-sm ml-1"
              >
                {isAuthenticated && user?.name ? (
                  <span className="font-label-sm text-[11px] uppercase">
                    {user.name
                      .split(' ')
                      .map((p) => p[0])
                      .slice(0, 2)
                      .join('')}
                  </span>
                ) : (
                  <span className="material-symbols-outlined text-[18px]">
                    person
                  </span>
                )}
              </button>

              {accountDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setAccountDropdownOpen(false)}
                  />

                  <div className="absolute right-0 top-full mt-3 w-[280px] bg-[#FBF8F3] shadow-[0_12px_32px_rgba(75,56,45,0.14)] border border-[#E8DED2] rounded-2xl p-3 z-50 animate-[accountIn_0.22s_ease-out]">

                    {isAuthenticated ? (
                      <>
                        <div className="flex items-center gap-3 px-3 py-3 bg-[#F1EAE0] rounded-xl mb-2">

                          <div className="w-11 h-11 rounded-full bg-[#D8C2A8] text-[#49382D] flex items-center justify-center shrink-0">
                            <span className="material-symbols-outlined text-[22px]">
                              person
                            </span>
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="font-label-sm text-label-sm uppercase tracking-wider text-[#9A8068] mb-1">
                              {isBrandAdmin ? 'Brand Partner' : 'MIXORA Member'}
                            </p>

                            <p className="font-title-md text-title-md text-[#49382D] truncate">
                              {user.name}
                            </p>
                          </div>

                        </div>

                        {isBrandAdmin ? (
                          <Link
                            to="/brand/dashboard"
                            onClick={() => setAccountDropdownOpen(false)}
                            className={accountLinkClass}
                          >
                            <AccountIcon>dashboard</AccountIcon>
                            <span className="font-label-md text-label-md uppercase text-[#6F5A48] group-hover:text-[#49382D]">
                              Brand Portal
                            </span>
                          </Link>
                        ) : (
                          <>
                            <Link
                              to="/profile"
                              onClick={() => setAccountDropdownOpen(false)}
                              className={accountLinkClass}
                            >
                              <AccountIcon>person</AccountIcon>
                              <span className="font-label-md text-label-md uppercase text-[#6F5A48] group-hover:text-[#49382D]">
                                My Profile
                              </span>
                            </Link>

                            <Link
                              to="/orders"
                              onClick={() => setAccountDropdownOpen(false)}
                              className={accountLinkClass}
                            >
                              <AccountIcon>receipt_long</AccountIcon>
                              <span className="font-label-md text-label-md uppercase text-[#6F5A48] group-hover:text-[#49382D]">
                                My Orders
                              </span>
                            </Link>

                            <Link
                              to="/saved"
                              onClick={() => setAccountDropdownOpen(false)}
                              className={accountLinkClass}
                            >
                              <AccountIcon>favorite</AccountIcon>
                              <span className="font-label-md text-label-md uppercase text-[#6F5A48] group-hover:text-[#49382D]">
                                Saved Items
                              </span>
                            </Link>
                          </>
                        )}

                        <div className="my-2 border-t border-[#E5DACE]" />

                        <button
                          type="button"
                          onClick={handleLogout}
                          className="group w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-[#986B5E] hover:bg-[#F2E5DF] transition-all duration-200"
                        >
                          <span className="w-9 h-9 rounded-lg bg-[#F2E5DF] flex items-center justify-center text-[#986B5E] group-hover:bg-[#EAD7CF] transition-colors">
                            <span className="material-symbols-outlined text-[19px]">
                              logout
                            </span>
                          </span>

                          <span className="font-label-md text-label-md uppercase">
                            Sign Out
                          </span>
                        </button>
                      </>
                    ) : (
                      <>
                        <Link
                          to="/signin"
                          onClick={() => setAccountDropdownOpen(false)}
                          className={accountLinkClass}
                        >
                          <AccountIcon>login</AccountIcon>
                          <span className="font-label-md text-label-md uppercase text-[#6F5A48] group-hover:text-[#49382D]">
                            Sign In
                          </span>
                        </Link>

                        <Link
                          to="/signup"
                          onClick={() => setAccountDropdownOpen(false)}
                          className={accountLinkClass}
                        >
                          <AccountIcon>person_add</AccountIcon>
                          <span className="font-label-md text-label-md uppercase text-[#6F5A48] group-hover:text-[#49382D]">
                            Create Account
                          </span>
                        </Link>
                      </>
                    )}

                  </div>
                </>
              )}

            </div>

          </div>

        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-surface-container-lowest border-t border-outline-variant/30 px-5 py-4 flex flex-col gap-3">

            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="font-label-lg text-label-lg uppercase py-2 text-primary"
            >
              Home
            </Link>

            <Link
              to="/women"
              onClick={() => setMobileMenuOpen(false)}
              className="font-label-lg text-label-lg uppercase py-2 text-on-surface-variant"
            >
              Women&apos;s Collection
            </Link>

            <Link
              to="/men"
              onClick={() => setMobileMenuOpen(false)}
              className="font-label-lg text-label-lg uppercase py-2 text-on-surface-variant"
            >
              Men&apos;s Collection
            </Link>

            <Link
              to="/style-studio"
              onClick={() => setMobileMenuOpen(false)}
              className="font-label-lg text-label-lg uppercase py-2 text-on-surface-variant"
            >
              Style Studio
            </Link>

            <Link
              to="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="font-label-lg text-label-lg uppercase py-2 text-on-surface-variant"
            >
              Browse All Products
            </Link>

          </div>
        )}

        {/* Search Slide-Down Bar */}
        {searchOpen && (
          <div className="bg-surface-container-lowest border-t border-outline-variant/40 px-5 md:px-margin py-4 shadow-md">

            <form
              onSubmit={handleSearchSubmit}
              className="max-w-[1440px] mx-auto flex items-center gap-3"
            >

              <span className="material-symbols-outlined text-on-surface-variant">
                search
              </span>

              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search garments, footwear, bags, or accessories (e.g., Silk, Boots,...) "
                className="flex-1 bg-transparent font-body-md text-body-md text-on-surface placeholder:text-outline outline-none py-1.5"
              />

              <button
                type="submit"
                className="bg-primary text-on-primary px-5 py-2 rounded-full font-label-md text-label-md uppercase tracking-wider hover:bg-primary-container transition-colors duration-300"
              >
                Search
              </button>

              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1.5 text-on-surface-variant hover:text-primary"
                aria-label="Close Search"
              >
                <span className="material-symbols-outlined text-[20px]">
                  close
                </span>
              </button>

            </form>

          </div>
        )}

      </header>

      <style>
        {`
          @keyframes accountIn {
            from {
              opacity: 0;
              transform: translateY(-6px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}
      </style>
    </>
  );
}
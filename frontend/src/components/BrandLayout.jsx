import React from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ToastContainer from './Toast';

const NAV = [
  { to: '/brand/dashboard', label: 'Dashboard', icon: 'space_dashboard' },
  { to: '/brand/products', label: 'Products', icon: 'inventory_2' },
  { to: '/brand/orders', label: 'Orders', icon: 'local_shipping' },
  { to: '/brand/coupons', label: 'Coupons', icon: 'sell' },
];

export default function BrandLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/signin');
  };

  const linkCls = ({ isActive }) => `
    relative flex items-center gap-3
    px-4 py-3.5
    rounded-xl
    font-label-lg text-label-lg uppercase tracking-wider
    transition-all duration-200
    ${
      isActive
        ? 'bg-primary text-on-primary shadow-sm'
        : 'text-on-surface-variant hover:bg-surface-container hover:text-primary'
    }
  `;

  const secondaryLinkCls = `
    flex items-center gap-3
    px-4 py-3
    rounded-xl
    font-label-md text-label-md uppercase tracking-wider
    text-on-surface-variant
    hover:bg-surface-container hover:text-primary
    transition-all duration-200
  `;

  return (
    <div className="min-h-screen bg-surface-container-low lg:flex">

      {/* Sidebar */}
      <aside
        className="
          lg:w-64 lg:min-h-screen
          lg:sticky lg:top-0 lg:self-start
          bg-surface-container-lowest
          border-b lg:border-b-0 lg:border-r
          border-outline-variant/40
          flex lg:flex-col
          shadow-sm
        "
      >
        {/* Brand Logo */}
        <div className="hidden lg:block px-7 py-8 border-b border-outline-variant/40">
          <Link
            to="/"
            className="
              inline-block
              font-headline-md text-headline-md
              text-primary
              tracking-[0.12em]
              hover:opacity-75 transition-opacity
            "
          >
            MIXORA
          </Link>

          <p className="font-label-sm text-label-sm uppercase tracking-[0.2em] text-on-surface-variant mt-2">
            Brand Studio
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex lg:flex-col flex-1 overflow-x-auto no-scrollbar lg:py-6 px-3 gap-2">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={linkCls}
            >
              <span className="material-symbols-outlined text-[21px]">
                {item.icon}
              </span>

              <span className="whitespace-nowrap">
                {item.label}
              </span>
            </NavLink>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="hidden lg:block p-4 border-t border-outline-variant/40 space-y-3">

          {/* User Info */}
          <div className="px-3 py-3 mb-2 bg-surface-container-low rounded-xl">
            <p className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-1">
              Signed in as
            </p>

            <p className="font-body-md text-body-md text-primary truncate">
              {user?.name}
            </p>
          </div>

          {/* View Storefront */}
          <Link
            to="/"
            className={secondaryLinkCls}
          >
            <span className="material-symbols-outlined text-[20px]">
              storefront
            </span>

            View storefront
          </Link>

          {/* Sign Out */}
          <button
            type="button"
            onClick={handleLogout}
            className="
              w-full flex items-center gap-3
              px-4 py-3
              rounded-xl
              font-label-md text-label-md uppercase tracking-wider
              text-error
              hover:bg-error/10
              transition-all duration-200
            "
          >
            <span className="material-symbols-outlined text-[20px]">
              logout
            </span>

            Sign out
          </button>
        </div>

        {/* Mobile Logout */}
        <button
          type="button"
          onClick={handleLogout}
          aria-label="Sign out"
          className="
            lg:hidden px-4
            text-error
            hover:bg-error/10
            rounded-lg
            transition-colors
          "
        >
          <span className="material-symbols-outlined">
            logout
          </span>
        </button>
      </aside>

      {/* Main Content */}
      <main
        className="
          flex-1 min-w-0
          px-5 md:px-10
          py-8 md:py-12
          bg-surface-container-low
        "
      >
        <Outlet />
      </main>

      <ToastContainer />
    </div>
  );
}
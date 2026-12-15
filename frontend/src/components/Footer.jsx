import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

export default function Footer() {
  const [email, setEmail] = useState('');
  const { showToast } = useStore();

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    showToast('Thank you for subscribing to MIXORA Atelier lookbooks.', 'success');
    setEmail('');
  };

  return (
    <footer className="w-full bg-surface-container-low text-on-surface border-t border-outline-variant/30">
      <div className="max-w-[1440px] mx-auto px-5 md:px-margin py-space-xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-gutter pb-space-xl border-b border-outline-variant/40">

          <div className="lg:col-span-4 flex flex-col gap-space-md pr-0 lg:pr-space-lg">
            <span className="font-headline-md text-headline-md uppercase tracking-[0.14em] text-primary">
              MIXORA
            </span>

            <p className="font-body-md text-body-md text-on-surface-variant max-w-xs leading-relaxed">
              Your Complete Fashion &amp; Lifestyle Destination. Multiple independent brands, one curated shopping experience.
            </p>

            <div className="flex items-center gap-space-md pt-space-xs">
              <Link
                to="/women"
                aria-label="Women's Collection"
                className="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container-high hover:-translate-y-0.5 transition-all duration-300"
              >
                <span className="material-symbols-outlined text-[18px]">photo_camera</span>
              </Link>

              <Link
                to="/men"
                aria-label="Men's Collection"
                className="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container-high hover:-translate-y-0.5 transition-all duration-300"
              >
                <span className="material-symbols-outlined text-[18px]">public</span>
              </Link>

              <Link
                to="/style-studio"
                aria-label="Style Studio"
                className="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container-high hover:-translate-y-0.5 transition-all duration-300"
              >
                <span className="material-symbols-outlined text-[18px]">checkroom</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h4 className="font-label-lg text-label-lg uppercase tracking-wider text-primary mb-space-md">
              Collections
            </h4>

            <ul className="space-y-space-sm font-body-md text-body-md text-on-surface-variant">
              <li>
                <Link className="hover:text-primary transition-colors" to="/">
                  About Us
                </Link>
              </li>
              <li>
                <Link className="hover:text-primary transition-colors" to="/women">
                  Women
                </Link>
              </li>
              <li>
                <Link className="hover:text-primary transition-colors" to="/men">
                  Men
                </Link>
              </li>
              <li>
                <Link className="hover:text-primary transition-colors" to="/style-studio">
                  Style Studio
                </Link>
              </li>
              <li>
                <Link className="hover:text-primary transition-colors" to="/products">
                  All Products
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h4 className="font-label-lg text-label-lg uppercase tracking-wider text-primary mb-space-md">
              Account &amp; Partners
            </h4>

            <ul className="space-y-space-sm font-body-md text-body-md text-on-surface-variant">
              <li>
                <Link className="hover:text-primary transition-colors" to="/orders">
                  My Orders
                </Link>
              </li>
              <li>
                <Link className="hover:text-primary transition-colors" to="/saved">
                  Saved Items
                </Link>
              </li>
              <li>
                <Link className="hover:text-primary transition-colors" to="/profile">
                  My Profile
                </Link>
              </li>
              <li>
                <Link className="hover:text-primary transition-colors" to="/cart">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link className="hover:text-primary transition-colors" to="/signin">
                  Brand Partner Sign In
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-space-md">
            <span className="font-label-lg text-label-lg uppercase tracking-wider text-primary font-medium">
              Private Lookbook &amp; Newsletter
            </span>

            <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
              Receive curated seasonal lookbooks, private atelier invitations, and early access to new arrivals.
            </p>

            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-space-sm">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                required
                className="flex-1 bg-surface-container-lowest border border-outline-variant/70 focus:border-primary rounded-xl px-space-md py-space-sm font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant/70 outline-none transition-all duration-300"
              />

              <button
                type="submit"
                className="bg-primary text-on-primary hover:bg-primary-container rounded-xl px-space-lg py-space-sm font-label-md text-label-md uppercase tracking-wider transition-all duration-300 hover:-translate-y-0.5 whitespace-nowrap"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        <div className="pt-space-lg flex flex-col sm:flex-row items-center justify-between gap-space-md text-on-surface-variant font-body-sm text-body-sm">
          <span>© 2025 MIXORA. All rights reserved.</span>

          <div className="flex items-center gap-space-lg">
            <Link className="hover:text-primary transition-colors" to="/">
              Privacy Policy
            </Link>

            <Link className="hover:text-primary transition-colors" to="/">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
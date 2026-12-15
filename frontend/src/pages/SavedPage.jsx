import React, { useEffect } from 'react';

import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';

import { Container, PageHeader } from '../components/ui';

export default function SavedPage() {
  const { favorites, fetchFavorites } = useStore();

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  return (
    <Container className="py-10 md:py-14">

      <PageHeader
        eyebrow="My Account"
        title="Saved items"
        subtitle={
          favorites.length
            ? `${favorites.length} piece${favorites.length === 1 ? '' : 's'} in your wishlist.`
            : undefined
        }
      />

      {favorites.length === 0 ? (

        <div className="min-h-[320px] flex items-center justify-center bg-white border border-outline-variant/50 rounded-2xl px-6 py-12">

          <div className="max-w-md w-full text-center">

            <div className="w-16 h-16 mx-auto rounded-full bg-surface-container flex items-center justify-center">

              <span className="material-symbols-outlined text-3xl text-secondary">
                favorite
              </span>

            </div>

            <h2 className="text-xl font-medium text-primary mt-6">
              Nothing saved yet
            </h2>

            <p className="text-sm text-on-surface-variant leading-relaxed mt-2">
              Tap the heart on any product to keep it here for later.
            </p>

            <a
              href="/products"
              className="inline-flex items-center justify-center gap-2 mt-7 px-7 py-3 rounded-full bg-primary text-on-primary text-xs uppercase tracking-wider font-medium hover:bg-primary-container transition-colors duration-300"
            >
              Explore the collection

              <span className="material-symbols-outlined text-base">
                arrow_forward
              </span>
            </a>

          </div>

        </div>

      ) : (

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">

          {favorites.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}

        </div>

      )}

    </Container>
  );
}
import React from 'react';

import { Spinner, btnOutline } from '../../../components/ui';

import {
  formatPrice,
  getPrimaryImage
} from '../../../utils/format';

import { unitPrice } from '../helpers';

export default function ProductsPanel({
  items,
  selectedCategory,
  setSelectedCategoryId,
  products,
  loadingProducts,
  addProduct,
  page,
  totalPages,
  setPage
}) {
  return (
    <section className="min-w-0 xl:sticky xl:top-4 xl:h-[calc(100vh-2rem)] flex flex-col bg-white border border-outline-variant/60 rounded-xl p-3">

      {/* header */}

      <div className="flex items-center justify-between gap-2 mb-3 shrink-0">

        <h2 className="text-lg font-medium text-primary">
          Products
        </h2>

        <span className="text-[10px] text-on-surface-variant bg-[#f3f0eb] rounded-full px-2.5 py-1">
          {items.length} selected
        </span>

      </div>


      {/* selected category */}

      {selectedCategory && (
        <div className="flex items-center justify-between bg-surface-container-low rounded-lg px-3 py-2 mb-2 shrink-0">

          <span className="text-[10px] truncate">
            {selectedCategory.name}
          </span>

          <button
            type="button"
            onClick={() => setSelectedCategoryId('')}
            className="text-[10px] underline shrink-0 ml-2 hover:text-primary"
          >
            Clear
          </button>

        </div>
      )}


      {/* products scroll area */}

      <div className="flex-1 min-h-0 overflow-y-auto pr-1 custom-scrollbar">

        {products.length === 0 && loadingProducts ? (

          <div className="py-10">
            <Spinner label="Loading products" />
          </div>

        ) : products.length === 0 ? (

          <div className="py-10 text-center">

            <span className="material-symbols-outlined text-3xl text-outline">
              inventory_2
            </span>

            <p className="text-xs text-on-surface-variant mt-2">
              No products found.
            </p>

          </div>

        ) : (

          <div className="grid grid-cols-2 gap-2">

            {products.map((product) => {
              const inLook = items.some(
                (item) =>
                  item.product._id === product._id
              );

              return (
                <button
                  key={product._id}
                  type="button"
                  onClick={() => addProduct(product)}
                  disabled={inLook}
                  className="group relative aspect-[3/4] text-left rounded-lg overflow-hidden bg-[#f3f0eb] border border-outline-variant/50 hover:border-primary transition-all duration-300 disabled:cursor-not-allowed"
                >

                  {/* product image */}

                  <img
                    src={getPrimaryImage(product)}
                    alt={product.name}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                  />


                  {/* hover details */}

                  <div className="absolute inset-x-0 bottom-0 p-2 pt-10 bg-gradient-to-t from-black/80 via-black/45 to-transparent translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out">

                    <p className="text-[8px] uppercase tracking-wider text-white/75 truncate">
                      {product.brand?.name}
                    </p>

                    <p className="text-[10px] font-medium text-white line-clamp-2 mt-1">
                      {product.name}
                    </p>

                    <p className="text-[10px] font-semibold text-white mt-1">
                      {formatPrice(unitPrice(product))}
                    </p>

                  </div>


                  {/* add / selected icon */}

                  <span className={`absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center shadow-md transition-all duration-300 ${inLook ? 'bg-secondary text-on-secondary' : 'bg-white/95 text-primary'}`}>

                    <span className="material-symbols-outlined text-base">
                      {inLook ? 'check' : 'add'}
                    </span>

                  </span>

                </button>
              );
            })}

          </div>

        )}


        {/* show more */}

        {page < totalPages && (
          <button
            type="button"
            onClick={() =>
              setPage((current) => current + 1)
            }
            disabled={loadingProducts}
            className={`${btnOutline} w-full mt-3 text-xs rounded-full`}
          >
            {loadingProducts
              ? 'Loading...'
              : 'Show more'}
          </button>
        )}

      </div>

    </section>
  );
}
import React from 'react';

import { formatPrice } from '../../../utils/format';

import LookItem from './LookItem';

export default function LookBreakdown({
  items,
  updateItem,
  removeItem,
  subtotal,
  total,
  addAllToBag,
  saveLook,
  saving,
  shareLook
}) {
  return (
    <aside className="
      min-w-0
      bg-[#f8f5f0]
      border border-outline-variant/50
      rounded-xl
      p-3 sm:p-4
      xl:sticky xl:top-4
      xl:h-[calc(100vh-2rem)]
      flex flex-col
    ">

      {/* invoice header */}

      <div className="mb-3 shrink-0">

        <h2 className="text-xl font-medium text-primary">
          Look Breakdown
        </h2>

        <p className="text-xs text-on-surface-variant mt-1">
          Configure sizes and colors for your pieces.
        </p>

      </div>

      {/* selected items */}

      <div className="
        flex-1 min-h-0
        overflow-y-auto
        pr-1
        space-y-2
        custom-scrollbar
      ">

        {items.length === 0 ? (

          <div className="
            bg-white
            border border-outline-variant/40
            rounded-lg
            p-6 text-center
          ">

            <span className="material-symbols-outlined text-3xl text-outline">
              shopping_bag
            </span>

            <p className="text-sm text-primary mt-2">
              Your look is empty
            </p>

            <p className="text-xs text-on-surface-variant mt-1">
              Add products to see the breakdown.
            </p>

          </div>

        ) : (

          items.map((item) => (
            <LookItem
              key={item.key}
              item={item}
              onChange={updateItem}
              onRemove={removeItem}
            />
          ))

        )}

      </div>

      {/* invoice totals */}

      <div className="
        shrink-0 bg-white
        border border-outline-variant/40
        rounded-lg
        p-3 mt-3
      ">

        <div className="flex justify-between gap-2 text-xs mb-3">

          <span className="text-on-surface-variant">
            Pieces Subtotal
          </span>

          <span className="font-medium text-primary">
            {formatPrice(subtotal)}
          </span>

        </div>

        <div className="flex justify-between gap-2 text-xs mb-3">

          <span className="text-on-surface-variant">
            Delivery
          </span>

          <span className="text-primary">
            Included
          </span>

        </div>

        <div className="flex justify-between gap-2 text-xs mb-3">

          <span className="text-on-surface-variant">
            Selected Pieces
          </span>

          <span className="text-primary">
            {items.length}
          </span>

        </div>

        <div className="
          border-t border-outline-variant
          pt-3 mt-3
          flex items-center justify-between gap-2
        ">

          <span className="text-sm font-semibold text-primary">
            Total Investment
          </span>

          <span className="text-lg font-semibold text-primary">
            {formatPrice(total)}
          </span>

        </div>

      </div>

      {/* invoice actions */}

      <div className="shrink-0">

        <button
          type="button"
          onClick={addAllToBag}
          disabled={items.length === 0}
          className="
            w-full bg-[#171411] text-white
            py-3.5 px-3 mt-3
            text-xs uppercase tracking-[0.15em]
            flex items-center justify-center gap-2
            rounded-full
            hover:bg-primary transition-colors
            disabled:opacity-40
          "
        >

          <span className="material-symbols-outlined text-base">
            shopping_bag
          </span>

          Add All ({items.length}) to Bag

        </button>

        <div className="grid grid-cols-2 gap-2 mt-2">

          <button
            type="button"
            onClick={saveLook}
            disabled={
              saving ||
              items.length === 0
            }
            className="
              border border-outline-variant
              bg-white
              py-2.5
              text-[10px] uppercase tracking-wider
              text-primary
              rounded-full
              hover:border-primary
              transition-colors
              disabled:opacity-40
            "
          >

            <span className="material-symbols-outlined text-sm align-middle mr-1">
              bookmark
            </span>

            Save Look

          </button>

          <button
            type="button"
            onClick={shareLook}
            disabled={items.length === 0}
            className="
              border border-outline-variant
              bg-white
              py-2.5
              text-[10px] uppercase tracking-wider
              text-primary
              rounded-full
              hover:border-primary
              transition-colors
              disabled:opacity-40
            "
          >

            <span className="material-symbols-outlined text-sm align-middle mr-1">
              share
            </span>

            Share Edit

          </button>

        </div>

      </div>

    </aside>
  );
}
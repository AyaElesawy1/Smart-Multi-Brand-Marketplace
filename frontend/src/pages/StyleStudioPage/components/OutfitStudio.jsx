import React from 'react';

import {
  btnPrimary,
  btnOutline,
  inputCls
} from '../../../components/ui';

import BoardSlot from './BoardSlot';

export default function OutfitStudio({
  items,
  hasDress,
  groupedItems,
  activeIndex,
  changeBoardIndex,
  removeItem,
  name,
  setName,
  saveLook,
  saving,
  editingId,
  reset
}) {
  return (
    <section className="min-w-0">

      <div className="flex items-center justify-between gap-3 mb-3">

        <div>
          <h2 className="text-xl font-medium text-primary">
            Outfit Studio
          </h2>
        </div>

        <span className="text-xs text-on-surface-variant">
          {items.length} pieces
        </span>

      </div>

      {/* outfit canvas */}

      <div className="bg-[#f3f0eb] border border-outline-variant/60 rounded-xl p-3 sm:p-4">

        <div
          className={`
            transition-all duration-500 ease-in-out
            ${
              hasDress
                ? 'grid grid-cols-1 md:grid-cols-[1.05fr_0.95fr] gap-3'
                : 'block'
            }
          `}
        >

          {/* dresses & suits */}

          {hasDress && (
            <div className="
              min-h-[520px]
              md:min-h-[620px]
              transition-all duration-500
            ">

              <BoardSlot
                title="Dresses & Suits"
                items={groupedItems.dresses}
                activeIndex={activeIndex('dresses')}
                onPrevious={() =>
                  changeBoardIndex('dresses', -1)
                }
                onNext={() =>
                  changeBoardIndex('dresses', 1)
                }
                onRemove={removeItem}
                className="h-full min-h-[520px] md:min-h-[620px]"
              />

            </div>
          )}

          {/* other pieces */}

          <div
            className={`
              grid gap-3
              transition-all duration-500
              ${
                hasDress
                  ? 'grid-cols-2 grid-rows-3 min-h-[520px] md:min-h-[620px]'
                  : 'grid-cols-2 md:grid-cols-3 grid-rows-2 min-h-[430px]'
              }
            `}
          >

            <BoardSlot
              title="Tops & Shirts"
              items={groupedItems.tops}
              activeIndex={activeIndex('tops')}
              onPrevious={() =>
                changeBoardIndex('tops', -1)
              }
              onNext={() =>
                changeBoardIndex('tops', 1)
              }
              onRemove={removeItem}
              className="h-full"
            />

            <BoardSlot
              title="Pants & Skirts"
              items={groupedItems.lowerWear}
              activeIndex={activeIndex('lowerWear')}
              onPrevious={() =>
                changeBoardIndex('lowerWear', -1)
              }
              onNext={() =>
                changeBoardIndex('lowerWear', 1)
              }
              onRemove={removeItem}
              className="h-full"
            />

            <BoardSlot
              title="Shoes"
              items={groupedItems.shoes}
              activeIndex={activeIndex('shoes')}
              onPrevious={() =>
                changeBoardIndex('shoes', -1)
              }
              onNext={() =>
                changeBoardIndex('shoes', 1)
              }
              onRemove={removeItem}
              className="h-full"
            />

            <BoardSlot
              title="Bags"
              items={groupedItems.bags}
              activeIndex={activeIndex('bags')}
              onPrevious={() =>
                changeBoardIndex('bags', -1)
              }
              onNext={() =>
                changeBoardIndex('bags', 1)
              }
              onRemove={removeItem}
              className="h-full"
            />

            <BoardSlot
              title="Accessories"
              items={groupedItems.accessories}
              activeIndex={activeIndex('accessories')}
              onPrevious={() =>
                changeBoardIndex('accessories', -1)
              }
              onNext={() =>
                changeBoardIndex('accessories', 1)
              }
              onRemove={removeItem}
              className={`
                h-full
                ${hasDress ? 'col-span-2' : ''}
              `}
            />

          </div>

        </div>

      </div>

      {/* outfit name */}

      <div className="mt-5 max-w-[420px] mx-auto w-full">

        <input
          className={`${inputCls} w-full rounded-full text-center px-5`}
          placeholder="Name your look..."
          maxLength={60}
          value={name}
          onChange={(event) =>
            setName(event.target.value)
          }
        />

      </div>

      {/* studio actions */}

      <div className="grid grid-cols-2 gap-2 mt-3">

        <button
          type="button"
          onClick={saveLook}
          disabled={saving}
          className={`${btnPrimary} rounded-full`}
        >
          {saving
            ? 'Saving...'
            : editingId
              ? 'Update Look'
              : 'Save Look'}
        </button>

        <button
          type="button"
          onClick={reset}
          className={`${btnOutline} rounded-full`}
        >
          Clear Studio
        </button>

      </div>

    </section>
  );
}
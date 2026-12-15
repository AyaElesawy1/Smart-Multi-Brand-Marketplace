import React from 'react';

import { Link } from 'react-router-dom';

import { getPrimaryImage } from '../../../utils/format';


// #############
// board slot

export default function BoardSlot({
  title,
  items,
  activeIndex,
  onPrevious,
  onNext,
  onRemove,
  className = ''
}) {
  const current = items[activeIndex] || items[0];

  return (
    <div
      className={`
        group relative min-h-[130px]
        bg-white border border-outline-variant/50
        rounded-xl overflow-hidden
        transition-all duration-500
        ${className}
      `}
    >

      {current ? (
        <>

          {/* product image */}

          <Link
            to={`/products/${current.product._id}`}
            title={current.product.name}
            className="absolute inset-0 flex items-center justify-center"
          >
            <img
              src={getPrimaryImage(current.product)}
              alt={current.product.name}
              className="
                w-full h-full
                object-contain p-2
                transition-transform duration-500
                ease-out
                group-hover:scale-[1.04]
              "
            />
          </Link>

          {/* product name */}

          <div className="
            absolute bottom-0 inset-x-0
            bg-white/85 backdrop-blur-md
            border-t border-white/60
            px-2.5 py-2
            flex justify-between items-center gap-2
          ">

            <span className="
              text-[10px] sm:text-xs
              font-medium text-primary
              truncate leading-relaxed
            ">
              {current.product.name}
            </span>

            <button
              type="button"
              onClick={() => onRemove(current.key)}
              className="
                shrink-0
                w-6 h-6
                rounded-full
                flex items-center justify-center
                bg-white/80
                text-gray-500
                hover:bg-red-50 hover:text-red-600
                transition-all duration-200
              "
              aria-label="Remove item"
            >
              <span className="material-symbols-outlined text-sm">
                close
              </span>
            </button>

          </div>

          {/* navigation */}

          {items.length > 1 && (
            <div className="
              absolute inset-x-0 top-1/2
              -translate-y-1/2
              flex items-center justify-between
              px-2
              opacity-100 sm:opacity-0
              sm:group-hover:opacity-100
              transition-opacity duration-300
              pointer-events-none
            ">

              <button
                type="button"
                onClick={onPrevious}
                className="
                  pointer-events-auto
                  w-7 h-7
                  rounded-full
                  bg-white/95 backdrop-blur-sm
                  shadow-sm
                  border border-outline-variant/40
                  flex items-center justify-center
                  text-primary
                  hover:scale-110 hover:shadow-md
                  transition-all duration-200
                "
                aria-label="Previous item"
              >
                <span className="material-symbols-outlined text-lg">
                  chevron_left
                </span>
              </button>

              <span className="
                text-[10px]
                bg-white/90 backdrop-blur-sm
                rounded-full
                px-2.5 py-1
                shadow-sm
                text-primary
                border border-outline-variant/30
              ">
                {activeIndex + 1}/{items.length}
              </span>

              <button
                type="button"
                onClick={onNext}
                className="
                  pointer-events-auto
                  w-7 h-7
                  rounded-full
                  bg-white/95 backdrop-blur-sm
                  shadow-sm
                  border border-outline-variant/40
                  flex items-center justify-center
                  text-primary
                  hover:scale-110 hover:shadow-md
                  transition-all duration-200
                "
                aria-label="Next item"
              >
                <span className="material-symbols-outlined text-lg">
                  chevron_right
                </span>
              </button>

            </div>
          )}

        </>
      ) : (

        /* empty slot */

        <div className="
          absolute inset-0
          flex flex-col items-center justify-center
          text-center p-2
          text-on-surface-variant
        ">

          <span className="material-symbols-outlined text-2xl opacity-40">
            add_photo_alternate
          </span>

          <span className="text-xs mt-2">
            {title}
          </span>

          <span className="text-[10px] opacity-60">
            Add a piece
          </span>

        </div>

      )}

      {/* category badge */}

      <span className="
        absolute top-2 left-2
        text-[9px] uppercase
        tracking-[0.12em]
        font-medium
        bg-white/85 backdrop-blur-md
        text-primary
        border border-white/70
        rounded-full
        px-2.5 py-1
        shadow-sm
        pointer-events-none
      ">
        {title}
      </span>

    </div>
  );
}
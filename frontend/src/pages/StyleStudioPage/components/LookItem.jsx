import React from "react";

import { Link } from "react-router-dom";

import { formatPrice, getPrimaryImage } from "../../../utils/format";

import { avail, firstAvailable, unitPrice } from "../helpers";

// #############
// look item

export default function LookItem({ item, onChange, onRemove }) {
  const variants = item.product.variants || [];

  const colors = Array.from(
    new Set(variants.map((variant) => variant.color).filter(Boolean)),
  );
  const matchingVariants = variants.filter(
    (variant) => !item.color || variant.color === item.color,
  );
  const sizes = Array.from(
    new Set(matchingVariants.map((variant) => variant.size).filter(Boolean)),
  );
  const changeColor = (color) => {
    const options = variants.filter((variant) => variant.color === color);
    const next =
      options.find(
        (variant) => variant.size === item.size && avail(variant) > 0,
      ) || firstAvailable(options);

    onChange({
      ...item,
      color,
      size: next?.size ?? "",
    });
  };

  return (
    <div className="flex gap-3 p-3 bg-white border border-outline-variant/40">
      <Link
        to={`/products/${item.product._id}`}
        className="w-[72px] h-[92px] shrink-0 bg-surface-container overflow-hidden"
      >
        <img
          src={getPrimaryImage(item.product)}
          alt={item.product.name}
          className="w-full h-full object-cover"
        />
      </Link>
      
      <div className="flex-1 min-w-0">
        <div className="flex justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[9px] uppercase tracking-widest text-secondary">
              {item.product.brand?.name || "MIXORA"}
            </p>

            <Link
              to={`/products/${item.product._id}`}
              className="block text-xs font-medium text-primary line-clamp-2 mt-1"
            >
              {item.product.name}
            </Link>
          </div>

          <div className="text-right shrink-0">
            <p className="text-xs font-semibold text-primary">
              {formatPrice(unitPrice(item.product))}
            </p>

            <button
              type="button"
              onClick={() => onRemove(item.key)}
              className="text-outline hover:text-error mt-2"
              aria-label="Remove product"
            >
              <span className="material-symbols-outlined text-base">close</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mt-2">
          {colors.length > 0 && (
            <label className="flex flex-col gap-1">
              <span className="text-[9px] uppercase text-secondary">Color</span>

              <select
                value={item.color}
                onChange={(event) => changeColor(event.target.value)}
                className="text-[10px] border border-outline-variant bg-white px-1.5 py-1 max-w-[110px]"
              >
                {colors.map((color) => (
                  <option key={color} value={color}>
                    {color}
                  </option>
                ))}
              </select>
            </label>
          )}

          {sizes.length > 0 && (
            <label className="flex flex-col gap-1">
              <span className="text-[9px] uppercase text-secondary">Size</span>

              <select
                value={item.size}
                onChange={(event) =>
                  onChange({
                    ...item,
                    size: event.target.value,
                  })
                }
                className="text-[10px] border border-outline-variant bg-white px-1.5 py-1 max-w-[90px]"
              >
                {matchingVariants.map((variant) => (
                  <option
                    key={variant._id}
                    value={variant.size}
                    disabled={avail(variant) <= 0}
                  >
                    {variant.size}
                    {avail(variant) <= 0 ? " (Sold out)" : ""}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </div>
    </div>
  );
}

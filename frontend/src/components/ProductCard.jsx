import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import {
  formatPrice,
  getDiscountedPrice,
  getPrimaryImage,
  getColorHex,
  getTotalAvailableStock,
} from '../utils/format';

export default function ProductCard({
  product,
  preferredSize = '',
  layout = 'default',
}) {
  const navigate = useNavigate();
  const { addToCart, isFavorite, toggleFavorite } = useStore();
  const [adding, setAdding] = useState(false);

  const isLandscape = layout === 'landscape';

  const variants = product.variants || [];
  const inStock = (v) => (v.stock || 0) - (v.reservedStock || 0) > 0;

  const defaultVariant =
    (preferredSize &&
      (variants.find(
        (v) =>
          String(v.size).toLowerCase() === preferredSize.toLowerCase() &&
          inStock(v)
      ) ||
        variants.find(
          (v) => String(v.size).toLowerCase() === preferredSize.toLowerCase()
        ))) ||
    variants.find(inStock) ||
    variants[0];

  const [selectedVariantId, setSelectedVariantId] = useState(
    defaultVariant?._id || ''
  );

  const activeVariant =
    variants.find((v) => v._id === selectedVariantId) || defaultVariant;

  const uniqueSizes = Array.from(
    new Set(variants.map((v) => v.size).filter(Boolean))
  );

  const uniqueColors = Array.from(
    new Set(variants.map((v) => v.color).filter(Boolean))
  );

  const finalPrice = getDiscountedPrice(
    product.price,
    product.discountPercentage
  );

  const hasDiscount = (product.discountPercentage || 0) > 0;
  const totalStock = getTotalAvailableStock(product);
  const fav = isFavorite(product._id);
  const imgUrl = getPrimaryImage(product);

  const handleSizeSelect = (e, size) => {
    e.preventDefault();
    e.stopPropagation();

    const match =
      variants.find(
        (v) => v.size === size && v.color === activeVariant?.color
      ) || variants.find((v) => v.size === size);

    if (match) setSelectedVariantId(match._id);
  };

  const handleColorSelect = (e, color) => {
    e.preventDefault();
    e.stopPropagation();

    const match =
      variants.find(
        (v) => v.color === color && v.size === activeVariant?.size
      ) || variants.find((v) => v.color === color);

    if (match) setSelectedVariantId(match._id);
  };

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!activeVariant || totalStock <= 0) return;

    setAdding(true);

    try {
      const res = await addToCart(product._id, activeVariant._id, 1);

      if (res?.requiresAuth) {
        navigate('/signin');
      }
    } catch {
      // handled by StoreContext / error toast if needed
    } finally {
      setAdding(false);
    }
  };

  const handleToggleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    const res = await toggleFavorite(product._id);

    if (res?.requiresAuth) {
      navigate('/signin');
    }
  };

  return (
    <article className="group relative flex flex-col h-full bg-surface-container-lowest border border-outline-variant/50 p-2.5 sm:p-3 rounded-xl transition-all duration-300 hover:border-secondary/50 hover:shadow-sm">

      {/* Product Image */}
      <div
        className={`relative w-full overflow-hidden bg-surface-container ${
          isLandscape ? 'aspect-[5/4]' : 'aspect-[3/4]'
        }`}
      >
        <Link to={`/products/${product._id}`} className="block w-full h-full">
          {imgUrl ? (
            <img
              src={imgUrl}
              alt={product.name}
              loading="lazy"
              className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-outline">
              <span className="material-symbols-outlined text-[36px]">
                checkroom
              </span>
            </div>
          )}
        </Link>

        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 pointer-events-none">
          {product.isFeatured && (
            <span className="px-2 py-1 rounded-md bg-primary text-on-primary text-[9px] uppercase tracking-[0.12em] font-medium">
              Featured
            </span>
          )}

          {hasDiscount && (
            <span className="px-2 py-1 rounded-md bg-secondary text-on-secondary text-[9px] uppercase tracking-[0.12em] font-medium">
              -{product.discountPercentage}%
            </span>
          )}

          {totalStock <= 0 && (
            <span className="px-2 py-1 rounded-md bg-error-container text-on-error-container text-[9px] uppercase tracking-[0.12em] font-medium">
              Out of Stock
            </span>
          )}
        </div>

        {/* Wishlist */}
        <button
          type="button"
          onClick={handleToggleFavorite}
          aria-label={fav ? 'Remove from Wishlist' : 'Add to Wishlist'}
          className="absolute top-2.5 right-2.5 z-10 w-9 h-9 rounded-full bg-transparent flex items-center justify-center text-on-surface-variant hover:text-error transition-colors"
        >
          <span
            className={`material-symbols-outlined text-[20px] ${
              fav ? 'material-symbols-filled text-error' : ''
            }`}
          >
            favorite
          </span>
        </button>

        {/* Quick Size Selection */}
        {uniqueSizes.length > 0 && totalStock > 0 && (
          <div className="absolute inset-x-2 bottom-2 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-200 pointer-events-auto hidden sm:block">
            <div className="px-2 py-2 rounded-lg bg-surface-container-lowest/95 backdrop-blur-sm shadow-sm flex items-center justify-between gap-1">
              <span className="text-[9px] uppercase tracking-wider text-outline">
                Size
              </span>

              <div className="flex items-center gap-1 flex-wrap justify-end">
                {uniqueSizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={(e) => handleSizeSelect(e, sz)}
                    className={`text-[10px] min-w-[23px] px-1.5 py-1 rounded-md transition-colors ${
                      activeVariant?.size === sz
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface hover:bg-surface-container'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Product Information */}
      <div
        className={`flex flex-col flex-1 justify-between ${
          isLandscape
            ? 'pt-2 pb-0.5 gap-2'
            : 'pt-3 pb-1 gap-3'
        }`}
      >
        <div>
          {/* Brand */}
          <div>
            <span className="text-[10px] uppercase tracking-[0.13em] text-secondary truncate">
              {product.brand?.name || 'MIXORA'}
            </span>
          </div>

          {/* Product Name */}
          <Link to={`/products/${product._id}`}>
            <h3 className="font-title-md text-title-md text-primary font-medium mt-1 line-clamp-1 hover:text-secondary transition-colors">
              {product.name}
            </h3>
          </Link>

          {/* Price & Colors */}
          <div className="flex items-center justify-between mt-2 gap-2">
            <div className="flex items-baseline flex-wrap gap-x-2 gap-y-0.5">
              <span className="text-[14px] sm:text-[15px] font-semibold text-primary">
                {formatPrice(finalPrice)}
              </span>

              {hasDiscount && (
                <span className="text-[11px] text-outline line-through">
                  {formatPrice(product.price)}
                </span>
              )}
            </div>

            {uniqueColors.length > 0 && (
              <div className="flex items-center gap-1.5 shrink-0">
                {uniqueColors.slice(0, 3).map((color) => (
                  <button
                    key={color}
                    type="button"
                    title={color}
                    aria-label={`Select ${color} color`}
                    onClick={(e) => handleColorSelect(e, color)}
                    style={{ backgroundColor: getColorHex(color) }}
                    className={`w-3 h-3 rounded-full border border-outline-variant/60 transition-all ${
                      activeVariant?.color === color
                        ? 'ring-1 ring-primary ring-offset-1'
                        : 'hover:ring-1 hover:ring-outline'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Add to Bag */}
        <button
          type="button"
          disabled={adding || totalStock <= 0}
          onClick={handleAddToCart}
          className={`mt-auto w-full rounded-full px-3 border border-primary bg-primary text-on-primary hover:bg-transparent hover:text-primary disabled:bg-surface-dim disabled:border-surface-dim disabled:text-on-surface-variant font-label-md text-[10px] sm:text-[11px] uppercase tracking-[0.13em] transition-all duration-200 flex items-center justify-center gap-2 ${
            isLandscape ? 'py-2' : 'py-2.5'
          }`}
        >
          <span className="material-symbols-outlined text-[15px]">
            shopping_bag
          </span>

          <span>
            {totalStock <= 0
              ? 'Out of Stock'
              : adding
              ? 'Adding...'
              : 'Add to Bag'}
          </span>
        </button>
      </div>
    </article>
  );
}
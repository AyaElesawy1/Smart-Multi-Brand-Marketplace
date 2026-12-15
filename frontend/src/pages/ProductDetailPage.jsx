import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import { Container, Spinner, ErrorBox, Stars, QuantityStepper, btnPrimary, btnOutline, inputCls, labelCls } from '../components/ui';
import { errMsg } from '../utils/api';
import { formatPrice, formatDate, getDiscountedPrice, getColorHex } from '../utils/format';

const available = (v) => Math.max(0, (v?.stock || 0) - (v?.reservedStock || 0));

const categoryTrail = (category) => {
  const trail = [];
  let node = category;

  while (node && typeof node === 'object') {
    trail.unshift(node);
    node = node.parent;
  }

  return trail;
};

const categoryRequiresSize = (category) => {
  const trail = categoryTrail(category);

  const categoryNames = trail
    .flatMap((item) => [item.name, item.slug])
    .filter(Boolean)
    .map((value) => String(value).trim().toLowerCase());

  const noSizeCategories = ['bags', 'bag', 'accessories', 'accessory'];
  const sizeCategories = ['clothing', 'clothes', 'apparel', 'shoes', 'shoe', 'footwear'];

  if (categoryNames.some((name) => noSizeCategories.includes(name))) {
    return false;
  }

  return categoryNames.some((name) => sizeCategories.includes(name));
};

const isOneSize = (size) => {
  const normalized = String(size || '').trim().toLowerCase();

  return ['one size', 'onesize', 'one-size', 'os', 'free size', 'freesize'].includes(normalized);
};

const productHasSizes = (product) => {
  if (categoryRequiresSize(product?.category)) {
    return true;
  }

  const trail = categoryTrail(product?.category);

  const categoryNames = trail
    .flatMap((item) => [item.name, item.slug])
    .filter(Boolean)
    .map((value) => String(value).trim().toLowerCase());

  const noSizeCategories = ['bags', 'bag', 'accessories', 'accessory'];

  if (categoryNames.some((name) => noSizeCategories.includes(name))) {
    return false;
  }

  return (product?.variants || []).some(
    (variant) => variant.size && !isOneSize(variant.size)
  );
};

function ReviewsSection({ productId, onChanged }) {
  const { user, isCustomer } = useAuth();
  const { showToast } = useStore();

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get(`/reviews/product/${productId}`);
      setReviews(data.reviews || []);
    } catch {
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  const mine = useMemo(
    () => reviews.find((r) => user && String(r.user?._id) === String(user.id || user._id)),
    [reviews, user]
  );

  useEffect(() => {
    if (mine) {
      setRating(mine.rating);
      setComment(mine.comment || '');
    } else {
      setRating(5);
      setComment('');
    }
  }, [mine]);

  const average = reviews.length
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : 0;

  const counts = [5, 4, 3, 2, 1].map(
    (n) => reviews.filter((r) => r.rating === n).length
  );

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      if (mine) {
        await api.put(`/reviews/${mine._id}`, { rating, comment });
        showToast('Your review was updated.', 'success');
      } else {
        await api.post('/reviews', { productId, rating, comment });
        showToast('Thank you for your review.', 'success');
      }

      await load();
      onChanged?.();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!mine || !window.confirm('Delete your review?')) return;

    try {
      await api.delete(`/reviews/${mine._id}`);
      showToast('Review deleted.');
      await load();
      onChanged?.();
    } catch (err) {
      showToast(errMsg(err), 'error');
    }
  };

  return (
    <section className="mt-20" id="reviews">
      <h2 className="font-headline-md text-headline-md text-primary mb-8">
        Reviews
      </h2>

      {loading ? (
        <Spinner label="Loading reviews" />
      ) : (
        <div className="grid lg:grid-cols-[320px_1fr] gap-12">
          <div>
            <div className="flex items-end gap-3 mb-4">
              <span className="font-display-lg-mobile text-display-lg-mobile text-primary leading-none">
                {reviews.length ? average.toFixed(1) : '—'}
              </span>

              <div className="pb-1">
                <Stars value={average} size={18} />
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  {reviews.length} review{reviews.length === 1 ? '' : 's'}
                </p>
              </div>
            </div>

            <div className="space-y-1.5 mb-8">
              {[5, 4, 3, 2, 1].map((n, i) => (
                <div
                  key={n}
                  className="flex items-center gap-2 font-body-sm text-body-sm text-on-surface-variant"
                >
                  <span className="w-3">{n}</span>

                  <div className="flex-1 h-1.5 bg-surface-container-high rounded-full overflow-hidden">
                    <div
                      className="h-full bg-secondary rounded-full"
                      style={{
                        width: `${reviews.length ? (counts[i] / reviews.length) * 100 : 0}%`,
                      }}
                    />
                  </div>

                  <span className="w-6 text-right">{counts[i]}</span>
                </div>
              ))}
            </div>

            {isCustomer ? (
              <form onSubmit={submit} className="bg-surface-container-low p-5 space-y-4 rounded-2xl">
                <p className="font-label-md text-label-md uppercase tracking-wider text-primary">
                  {mine ? 'Edit your review' : 'Write a review'}
                </p>

                <ErrorBox message={error} />

                <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      aria-label={`${n} stars`}
                      className={`material-symbols-outlined text-[28px] ${
                        n <= rating
                          ? 'material-symbols-filled text-secondary'
                          : 'text-outline-variant'
                      }`}
                    >
                      star
                    </button>
                  ))}
                </div>

                <div>
                  <label className={labelCls} htmlFor="comment">
                    Your comment
                  </label>

                  <textarea
                    id="comment"
                    rows={4}
                    maxLength={1000}
                    className={`${inputCls} rounded-xl`}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Fit, fabric, quality..."
                  />
                </div>

                <div className="flex gap-3">
                  <button type="submit" disabled={saving} className={`${btnPrimary} rounded-xl`}>
                    {saving ? 'Saving...' : mine ? 'Update' : 'Submit'}
                  </button>

                  {mine && (
                    <button type="button" onClick={remove} className={`${btnOutline} rounded-xl`}>
                      Delete
                    </button>
                  )}
                </div>
              </form>
            ) : (
              <p className="font-body-md text-body-md text-on-surface-variant">
                <Link to="/signin" className="text-primary underline underline-offset-4">
                  Sign in
                </Link>{' '}
                with a customer account to write a review.
              </p>
            )}
          </div>

          <div className="divide-y divide-outline-variant/40">
            {reviews.length === 0 && (
              <p className="font-body-md text-body-md text-on-surface-variant py-4">
                No reviews yet. Be the first to share your thoughts.
              </p>
            )}

            {reviews.map((r) => (
              <article key={r._id} className="py-5 first:pt-0">
                <div className="flex items-center justify-between gap-3 mb-2">
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-label-lg text-label-lg">
                      {(r.user?.name || '?').charAt(0).toUpperCase()}
                    </span>

                    <div>
                      <p className="font-title-md text-title-md text-primary">
                        {r.user?.name || 'MIXORA member'}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <p className="font-body-sm text-body-sm text-outline">
                          {formatDate(r.createdAt)}
                        </p>
                        {r.verifiedPurchase && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700">
                            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                              verified
                            </span>
                            Verified Purchase
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <Stars value={r.rating} />
                </div>

                {r.comment && (
                  <p className="font-body-md text-body-md text-on-surface-variant">
                    {r.comment}
                  </p>
                )}
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const { isAuthenticated } = useAuth();
  const { addToCart, isFavorite, toggleFavorite, showToast } = useStore();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImage, setActiveImage] = useState(0);
  const [color, setColor] = useState('');
  const [size, setSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  const loadProduct = useCallback(async () => {
    try {
      const { data } = await api.get(`/products/${id}`);

      setProduct(data.product);
      setError('');

      return data.product;
    } catch (err) {
      setError(
        err?.response?.status === 404
          ? 'This product is no longer available.'
          : errMsg(err)
      );

      return null;
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    setLoading(true);
    setActiveImage(0);
    setQuantity(1);
    setSize('');

    loadProduct().then(async (p) => {
      if (!p) return;

      const variants = p.variants || [];
      const first = variants.find((v) => available(v) > 0) || variants[0];

      setColor(first?.color || '');
      setSize(first?.size || '');

      try {
        const { data } = await api.get(
          `/products?gender=${p.gender}&category=${p.category?._id}&limit=5`
        );

        setRelated(
          (data.products || [])
            .filter((x) => x._id !== p._id)
            .slice(0, 4)
        );
      } catch {
        setRelated([]);
      }
    });
  }, [id, loadProduct]);

  const variants = product?.variants || [];

  const hasSizes = useMemo(
    () => productHasSizes(product),
    [product]
  );

  const colors = useMemo(
    () => Array.from(new Set(variants.map((v) => v.color).filter(Boolean))),
    [variants]
  );

  const sizesForColor = useMemo(
    () => variants.filter((v) => !color || v.color === color),
    [variants, color]
  );

  const variant = useMemo(() => {
    if (hasSizes) {
      return variants.find(
        (v) => (!color || v.color === color) && (!size || v.size === size)
      );
    }

    const matchingColorVariants = variants.filter(
      (v) => !color || v.color === color
    );

    return (
      matchingColorVariants.find((v) => available(v) > 0) ||
      matchingColorVariants[0]
    );
  }, [variants, color, size, hasSizes]);

  const stock = available(variant);

  const changeColor = (c) => {
    setColor(c);

    const options = variants.filter((v) => v.color === c);

    const keep = options.find(
      (v) => v.size === size && available(v) > 0
    );

    const next =
      keep ||
      options.find((v) => available(v) > 0) ||
      options[0];

    setSize(next?.size || '');
    setQuantity(1);
  };

  const handleAdd = async () => {
    if (!variant) {
      return showToast(
        hasSizes ? 'Please choose a size.' : 'This product is currently unavailable.',
        'error'
      );
    }

    setAdding(true);

    try {
      const res = await addToCart(product._id, variant._id, quantity);

      if (res?.requiresAuth) {
        navigate('/signin', { state: { from: location.pathname } });
      }
    } catch (err) {
      showToast(errMsg(err), 'error');
    } finally {
      setAdding(false);
    }
  };

  if (loading) return <Spinner label="Loading product" />;

  if (error || !product) {
    return (
      <Container className="py-20 max-w-xl text-center">
        <ErrorBox message={error || 'Product not found.'} />
        <Link to="/products" className={`${btnPrimary} mt-6 rounded-xl`}>
          Browse all products
        </Link>
      </Container>
    );
  }

  const images = product.images?.length
    ? product.images
    : [{ url: '', alt: product.name }];

  const finalPrice = getDiscountedPrice(
    product.price,
    product.discountPercentage
  );

  const hasDiscount = (product.discountPercentage || 0) > 0;
  const trail = categoryTrail(product.category);
  const fav = isFavorite(product._id);

  return (
    <Container className="py-8 md:py-12">
      <nav
        className="flex flex-wrap items-center gap-1.5 font-body-sm text-body-sm text-on-surface-variant mb-8"
        aria-label="Breadcrumb"
      >
        <Link to="/" className="hover:text-primary">Home</Link>
        <span>/</span>

        <Link
          to={`/${product.gender}`}
          className="hover:text-primary capitalize"
        >
          {product.gender}
        </Link>

        {trail.map((c) => (
          <React.Fragment key={c._id}>
            <span>/</span>
            <Link
              to={`/products?gender=${product.gender}&category=${c._id}`}
              className="hover:text-primary"
            >
              {c.name}
            </Link>
          </React.Fragment>
        ))}
      </nav>

      <div className="grid lg:grid-cols-[1.1fr_1fr] gap-10 lg:gap-16">
        {/* Gallery */}
        <div className="flex flex-col-reverse md:flex-row gap-4">
          {images.length > 1 && (
            <div className="flex md:flex-col gap-3">
              {images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`w-16 h-20 bg-surface-container overflow-hidden border rounded-xl ${
                    i === activeImage
                      ? 'border-primary'
                      : 'border-transparent'
                  }`}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover rounded-xl" />
                </button>
              ))}
            </div>
          )}

          <div className="relative flex-1 aspect-[3/4] bg-surface-container overflow-hidden rounded-2xl">
            {images[activeImage]?.url ? (
              <img
                src={images[activeImage].url}
                alt={images[activeImage].alt || product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-outline">
                <span className="material-symbols-outlined text-[56px]">
                  checkroom
                </span>
              </div>
            )}

            {hasDiscount && (
              <span className="absolute top-4 left-4 px-3 py-1.5 bg-secondary text-on-secondary font-label-md text-label-md uppercase tracking-wider rounded-full">
                -{product.discountPercentage}%
              </span>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="lg:sticky lg:top-24 self-start">
          <Link
            to={`/products?brand=${product.brand?.slug}`}
            className="font-label-md text-label-md uppercase tracking-[0.2em] text-secondary hover:underline"
          >
            {product.brand?.name}
          </Link>

          <h1 className="font-headline-lg-mobile text-headline-lg-mobile md:font-headline-md md:text-headline-md text-primary mt-2 mb-3">
            {product.name}
          </h1>

          <a href="#reviews" className="inline-flex items-center gap-2 mb-5">
            <Stars value={product.averageRating || 0} />

            <span className="font-body-sm text-body-sm text-on-surface-variant">
              {product.ratingsCount
                ? `${product.averageRating?.toFixed(1)} (${product.ratingsCount})`
                : 'No reviews yet'}
            </span>
          </a>

          <div className="flex items-baseline gap-3 mb-6">
            <span className="font-headline-sm text-headline-sm text-primary">
              {formatPrice(finalPrice)}
            </span>

            {hasDiscount && (
              <span className="font-body-lg text-body-lg text-outline line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          {colors.length > 0 && (
            <div className="mb-6">
              <p className={labelCls}>
                Color:{' '}
                <span className="text-primary normal-case tracking-normal">
                  {color}
                </span>
              </p>

              <div className="flex flex-wrap gap-2.5">
                {colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    title={c}
                    onClick={() => changeColor(c)}
                    style={{ backgroundColor: getColorHex(c) }}
                    className={`w-8 h-8 rounded-full border border-outline-variant ${
                      c === color ? 'ring-2 ring-primary ring-offset-2' : ''
                    }`}
                    aria-label={c}
                  />
                ))}
              </div>
            </div>
          )}

          {hasSizes && (
            <div className="mb-6">
              <p className={labelCls}>Size</p>

              <div className="flex flex-wrap gap-2">
                {sizesForColor.map((v) => {
                  const out = available(v) <= 0;

                  return (
                    <button
                      key={v._id}
                      type="button"
                      disabled={out}
                      onClick={() => {
                        setSize(v.size);
                        setQuantity(1);
                      }}
                      className={`min-w-[3rem] px-3 py-2.5 border rounded-lg font-label-lg text-label-lg transition-colors ${
                        v.size === size
                          ? 'bg-primary text-on-primary border-primary'
                          : out
                            ? 'border-outline-variant text-outline line-through cursor-not-allowed'
                            : 'border-outline-variant hover:border-primary'
                      }`}
                    >
                      {v.size}
                    </button>
                  );
                })}
              </div>

              {variant && stock > 0 && stock <= 5 && (
                <p className="font-body-sm text-body-sm text-error mt-2">
                  Only {stock} left in this size.
                </p>
              )}
            </div>
          )}

          {!hasSizes && variant && stock > 0 && stock <= 5 && (
            <p className="font-body-sm text-body-sm text-error mb-6">
              Only {stock} left in stock.
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 mb-8">
            <QuantityStepper
              value={quantity}
              onChange={setQuantity}
              max={Math.max(1, stock)}
              disabled={stock <= 0}
            />

            <button
              type="button"
              onClick={handleAdd}
              disabled={adding || stock <= 0}
              className={`${btnPrimary} rounded-xl flex-1 min-w-[180px]`}
            >
              <span className="material-symbols-outlined text-[18px]">
                shopping_bag
              </span>

              {stock <= 0
                ? 'Out of Stock'
                : adding
                  ? 'Adding...'
                  : 'Add to Bag'}
            </button>

            <button
              type="button"
              aria-label={fav ? 'Remove from wishlist' : 'Add to wishlist'}
              onClick={async () => {
                const res = await toggleFavorite(product._id);

                if (res?.requiresAuth) {
                  navigate('/signin', {
                    state: { from: location.pathname },
                  });
                }
              }}
              className="w-12 h-12 rounded-xl border border-outline-variant flex items-center justify-center hover:border-primary"
            >
              <span
                className={`material-symbols-outlined ${
                  fav ? 'material-symbols-filled text-error' : ''
                }`}
              >
                favorite
              </span>
            </button>
          </div>

          {!isAuthenticated && (
            <p className="font-body-sm text-body-sm text-on-surface-variant -mt-4 mb-6">
              Sign in to add items to your bag.
            </p>
          )}

          <div className="border-t border-outline-variant/40">
            <details className="group border-b border-outline-variant/40 py-4" open>
              <summary className="flex items-center justify-between cursor-pointer font-label-lg text-label-lg uppercase tracking-wider text-primary list-none">
                Description
                <span className="material-symbols-outlined group-open:rotate-180 transition-transform">
                  expand_more
                </span>
              </summary>

              <p className="font-body-md text-body-md text-on-surface-variant mt-3">
                {product.description}
              </p>
            </details>

            <details className="group border-b border-outline-variant/40 py-4">
              <summary className="flex items-center justify-between cursor-pointer font-label-lg text-label-lg uppercase tracking-wider text-primary list-none">
                Product details
                <span className="material-symbols-outlined group-open:rotate-180 transition-transform">
                  expand_more
                </span>
              </summary>

              <dl className="mt-3 grid grid-cols-[110px_1fr] gap-y-2 font-body-md text-body-md">
                <dt className="text-outline">Brand</dt>
                <dd className="text-on-surface">{product.brand?.name}</dd>

                <dt className="text-outline">Department</dt>
                <dd className="text-on-surface capitalize">{product.gender}</dd>

                <dt className="text-outline">Category</dt>
                <dd className="text-on-surface">
                  {trail.map((c) => c.name).join(' / ')}
                </dd>

                {variant?.sku && (
                  <>
                    <dt className="text-outline">SKU</dt>
                    <dd className="text-on-surface">{variant.sku}</dd>
                  </>
                )}
              </dl>
            </details>

            <details className="group border-b border-outline-variant/40 py-4">
              <summary className="flex items-center justify-between cursor-pointer font-label-lg text-label-lg uppercase tracking-wider text-primary list-none">
                Shipping
                <span className="material-symbols-outlined group-open:rotate-180 transition-transform">
                  expand_more
                </span>
              </summary>

              <p className="font-body-md text-body-md text-on-surface-variant mt-3">
                Every brand on MIXORA prepares its own items, so an order that includes several brands is handed over
                brand by brand. You can follow each brand&apos;s progress from your order page.
              </p>
            </details>
          </div>
        </div>
      </div>

      <ReviewsSection productId={product._id} onChanged={loadProduct} />

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="font-headline-md text-headline-md text-primary mb-8">
            You may also like
          </h2>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </Container>
  );
}
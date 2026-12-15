import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../api/client';
import { useStore } from '../../context/StoreContext';
import {
  Spinner,
  ErrorBox,
  btnPrimary,
  btnOutline,
  inputCls,
  labelCls,
} from '../../components/ui';
import { errMsg } from '../../utils/api';

export default function BrandProductEditPage() {
  const { id } = useParams();
  const { showToast } = useStore();

  const [product, setProduct] = useState(null);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(null);
  const [variants, setVariants] = useState([]);
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);

  const hydrate = useCallback((p) => {
    setProduct(p);

    setForm({
      name: p.name || '',
      description: p.description || '',
      price: String(p.price ?? ''),
      discountPercentage: String(p.discountPercentage || 0),
      status: p.status || 'draft',
      category: p.category?._id || p.category || '',
    });

    setVariants(
      (p.variants || []).map((v) => ({
        ...v,
        stock: String(v.stock ?? 0),
      }))
    );
  }, []);

  const load = useCallback(async () => {
    try {
      setLoadError('');
      const { data } = await api.get(`/brand-portal/products/${id}`);

      hydrate(data.product);
      setCategories(data.availableCategories || []);
    } catch (err) {
      setLoadError(errMsg(err));
    }
  }, [id, hydrate]);

  useEffect(() => {
    load();
  }, [load]);

  const categoryOptions = useMemo(() => {
    const byId = new Map(categories.map((c) => [c._id, c]));

    const getCategoryLabel = (category) => {
      const parts = [];
      let current = category;

      while (current) {
        parts.unshift(current.name);
        current = current.parent
          ? byId.get(current.parent?._id || current.parent)
          : null;
      }

      return parts.join(' › ');
    };

    return categories
      .map((category) => ({
        id: category._id,
        label: getCategoryLabel(category),
      }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [categories]);

  const set = (key) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const setVariant = (index, key, value) => {
    setVariants((prev) =>
      prev.map((variant, i) =>
        i === index ? { ...variant, [key]: value } : variant
      )
    );
  };

  const addVariant = () => {
    setVariants((prev) => [
      ...prev,
      {
        size: '',
        color: prev[0]?.color || '',
        sku: '',
        stock: '0',
        reservedStock: 0,
      },
    ]);
  };

  const save = async (e) => {
    e.preventDefault();
    setError('');

    const price = Number(form.price);
    const discount = Number(form.discountPercentage || 0);

    if (!Number.isFinite(price) || price < 0) {
      setError('Price must be a valid non-negative number.');
      return;
    }

    if (!Number.isFinite(discount) || discount < 0 || discount > 100) {
      setError('Discount must be between 0 and 100.');
      return;
    }

    if (
      variants.some(
        (variant) =>
          variant.stock === '' ||
          !Number.isFinite(Number(variant.stock)) ||
          Number(variant.stock) < 0
      )
    ) {
      setError('Stock must be zero or more for every variant.');
      return;
    }

    setSaving(true);

    try {
      const { data } = await api.put(`/brand-portal/products/${id}`, {
        name: form.name,
        description: form.description,
        price,
        discountPercentage: discount,
        status: form.status,
        category: form.category,
        variants: variants.map((variant) => ({
          ...(variant._id ? { _id: variant._id } : {}),
          size: variant.size,
          color: variant.color,
          sku: variant.sku,
          stock: Number(variant.stock),
        })),
      });

      hydrate(data.product);
      showToast('Product updated.', 'success');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  if (loadError) {
    return <ErrorBox message={loadError} onRetry={load} />;
  }

  if (!form) return <Spinner />;

  const cardCls =
    'bg-surface-container-lowest border border-outline-variant/40 rounded-xl overflow-hidden shadow-sm';

  const sectionHeaderCls =
    'px-5 md:px-7 py-5 border-b border-outline-variant/40 bg-surface-container-low/40';

  const sectionBodyCls = 'p-5 md:p-7';

  return (
    <form onSubmit={save} className="max-w-5xl mx-auto">

      {/* Header */}
      <div className="mb-8">
        <Link
          to="/brand/products"
          className="inline-flex items-center gap-2 font-label-md text-label-md uppercase tracking-wider text-on-surface-variant hover:text-primary transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">
            arrow_back
          </span>
          Products
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-4 mt-5 pb-6 border-b border-outline-variant/40">
          <div>

            <h1 className="font-headline-md text-headline-md text-primary">
              Edit product
            </h1>

            <p className="font-body-sm text-body-sm text-on-surface-variant mt-2">
              Update product information, pricing and inventory.
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className={`${btnPrimary} rounded-lg`}
          >
            <span className="material-symbols-outlined text-[18px]">
              save
            </span>
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </div>

      <div className="space-y-6">
        <ErrorBox message={error} />

        {/* Product Information */}
        <section className={cardCls}>
          <div className={sectionHeaderCls}>
            <h2 className="font-headline-sm text-headline-sm text-primary">
              Product information
            </h2>

            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
              Basic details and product description.
            </p>
          </div>

          <div className={sectionBodyCls}>
            <div className="grid md:grid-cols-[180px_1fr] gap-7">
              <div>
                <div className="aspect-[3/4] bg-surface-container-low border border-outline-variant/40 rounded-xl overflow-hidden">
                  {product.images?.[0]?.url ? (
                    <img
                      src={product.images[0].url}
                      alt={product.name || 'Product'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-on-surface-variant">
                      <span className="material-symbols-outlined text-4xl">
                        image
                      </span>
                      <span className="font-label-sm text-label-sm mt-2">
                        No image
                      </span>
                    </div>
                  )}
                </div>

                <p className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mt-3 text-center">
                  Product preview
                </p>
              </div>

              <div className="space-y-5">
                <div>
                  <label className={labelCls}>Product name</label>
                  <input
                    type="text"
                    className={`${inputCls} rounded-lg`}
                    value={form.name}
                    onChange={set('name')}
                    required
                  />
                </div>

                <div>
                  <label className={labelCls}>Description</label>
                  <textarea
                    rows={6}
                    className={`${inputCls} rounded-lg resize-y`}
                    value={form.description}
                    onChange={set('description')}
                    required
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing & Organization */}
        <section className={cardCls}>
          <div className={sectionHeaderCls}>
            <h2 className="font-headline-sm text-headline-sm text-primary">
              Pricing &amp; organization
            </h2>

            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
              Manage product price, discount and visibility.
            </p>
          </div>

          <div className={sectionBodyCls}>
            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className={labelCls}>Price (EGP)</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  className={`${inputCls} rounded-lg`}
                  value={form.price}
                  onChange={set('price')}
                  required
                />
              </div>

              <div>
                <label className={labelCls}>Discount (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  className={`${inputCls} rounded-lg`}
                  value={form.discountPercentage}
                  onChange={set('discountPercentage')}
                />
              </div>

              <div>
                <label className={labelCls}>Product status</label>
                <select
                  className={`${inputCls} rounded-lg`}
                  value={form.status}
                  onChange={set('status')}
                >
                  <option value="active">Active (visible in store)</option>
                  <option value="draft">Draft (hidden)</option>
                  <option value="archived">Archived (hidden)</option>
                </select>
              </div>

              <div>
                <label className={labelCls}>Category</label>
                <select
                  className={`${inputCls} rounded-lg`}
                  value={form.category}
                  onChange={set('category')}
                  required
                >
                  <option value="" disabled>
                    Select category
                  </option>

                  {categoryOptions.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* Variants & Stock */}
        <section className={cardCls}>
          <div className={sectionHeaderCls}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-headline-sm text-headline-sm text-primary">
                  Variants &amp; stock
                </h2>

                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                  Manage sizes, colors and available quantities.
                </p>
              </div>

              <button
                type="button"
                onClick={addVariant}
                className={`${btnOutline} rounded-lg`}
              >
                <span className="material-symbols-outlined text-[18px]">
                  add
                </span>
                Add variant
              </button>
            </div>
          </div>

          <div className={sectionBodyCls}>
            <div className="overflow-x-auto border border-outline-variant/50 rounded-lg">
              <table className="w-full min-w-[650px] text-left font-body-md text-body-md">
                <thead className="bg-surface-container-low">
                  <tr className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
                    <th className="px-4 py-3 font-medium">Size</th>
                    <th className="px-4 py-3 font-medium">Color</th>
                    <th className="px-4 py-3 font-medium">SKU</th>
                    <th className="px-4 py-3 font-medium">Stock</th>
                    <th className="px-4 py-3 font-medium">Reserved</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-outline-variant/40">
                  {variants.map((variant, index) => (
                    <tr
                      key={variant._id || `new-${index}`}
                      className="hover:bg-surface-container-low/50 transition-colors"
                    >
                      <td className="px-3 py-3">
                        <input
                          type="text"
                          className={`${inputCls} rounded-lg`}
                          value={variant.size || ''}
                          onChange={(e) =>
                            setVariant(index, 'size', e.target.value)
                          }
                          placeholder="M"
                        />
                      </td>

                      <td className="px-3 py-3">
                        <input
                          type="text"
                          className={`${inputCls} rounded-lg`}
                          value={variant.color || ''}
                          onChange={(e) =>
                            setVariant(index, 'color', e.target.value)
                          }
                          placeholder="Black"
                        />
                      </td>

                      <td className="px-3 py-3">
                        <input
                          type="text"
                          className={`${inputCls} rounded-lg ${
                            variant._id ? 'opacity-60 cursor-not-allowed' : ''
                          }`}
                          value={variant.sku || ''}
                          disabled={Boolean(variant._id)}
                          onChange={(e) =>
                            setVariant(index, 'sku', e.target.value)
                          }
                          placeholder="Auto"
                        />
                      </td>

                      <td className="px-3 py-3 w-32">
                        <input
                          type="number"
                          min="0"
                          className={`${inputCls} rounded-lg`}
                          value={variant.stock}
                          onChange={(e) =>
                            setVariant(index, 'stock', e.target.value)
                          }
                        />
                      </td>

                      <td className="px-4 py-3">
                        <span className="font-label-md text-label-md text-on-surface-variant">
                          {variant.reservedStock || 0}
                        </span>
                      </td>
                    </tr>
                  ))}

                  {variants.length === 0 && (
                    <tr>
                      <td
                        colSpan="5"
                        className="px-4 py-10 text-center text-on-surface-variant"
                      >
                        <span className="material-symbols-outlined text-3xl block mb-2">
                          inventory_2
                        </span>
                        <p className="font-body-sm text-body-sm">
                          No variants added yet.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex items-start gap-2 mt-4 text-on-surface-variant">
              <span className="material-symbols-outlined text-[18px] mt-0.5">
                info
              </span>

              <p className="font-body-sm text-body-sm leading-relaxed">
                Stock cannot be set below the quantity already reserved by
                open orders. Existing variants cannot be deleted; set their
                stock to 0 instead.
              </p>
            </div>
          </div>
        </section>

        {/* Bottom Actions */}
        <div className="flex justify-end items-center gap-3 pt-2 pb-8">
          <Link
            to="/brand/products"
            className={`${btnOutline} rounded-lg`}
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving}
            className={`${btnPrimary} rounded-lg`}
          >
            <span className="material-symbols-outlined text-[18px]">
              save
            </span>
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </div>
    </form>
  );
}
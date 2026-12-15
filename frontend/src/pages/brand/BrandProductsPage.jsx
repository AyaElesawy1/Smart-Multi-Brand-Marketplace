import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import {
  PageHeader,
  Spinner,
  ErrorBox,
  StatusBadge,
  Pagination,
  inputCls,
} from '../../components/ui';
import { errMsg } from '../../utils/api';
import {
  formatPrice,
  getPrimaryImage,
  getTotalAvailableStock,
} from '../../utils/format';

const STATUSES = ['', 'active', 'draft', 'archived'];

export default function BrandProductsPage() {
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(search.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async () => {
    try {
      const params = { page, limit: 20 };

      if (debounced) params.search = debounced;
      if (status) params.status = status;

      const res = await api.get('/brand-portal/products', { params });

      setData(res.data);
      setError('');
    } catch (err) {
      setError(errMsg(err));
    }
  }, [page, debounced, status]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-7">

      {/* Header */}
      <PageHeader

        title="Products"
        subtitle={
          data
            ? `${data.totalProducts} product${data.totalProducts === 1 ? '' : 's'} in your catalog.`
            : undefined
        }
      />

      {/* Products Management */}
      <section className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl overflow-hidden shadow-sm">

        {/* Search & Filters */}
        <div className="p-5 md:p-6 border-b border-outline-variant/40">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-headline-sm text-headline-sm text-primary">
                Product catalog
              </h2>

              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                Search and manage your products.
              </p>
            </div>

            <div className="flex items-center gap-2 text-on-surface-variant">
              <span className="material-symbols-outlined text-[20px]">
                inventory_2
              </span>

              <span className="font-label-md text-label-md uppercase tracking-wider">
                {data ? `${data.totalProducts} products` : 'Catalog'}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 max-w-xl">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[20px] text-on-surface-variant pointer-events-none">
                search
              </span>

              <input
                type="search"
                className={`${inputCls} rounded-lg pl-11`}
                placeholder="Search by product name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="relative w-full sm:w-52">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[20px] text-on-surface-variant pointer-events-none">
                filter_list
              </span>

              <select
                className={`${inputCls} rounded-lg pl-11`}
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s
                      ? s[0].toUpperCase() + s.slice(1)
                      : 'All statuses'}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Products Table */}
        <div className="p-4 md:p-6">
          {error ? (
            <ErrorBox message={error} onRetry={load} />
          ) : !data ? (
            <div className="py-12">
              <Spinner />
            </div>
          ) : data.products.length === 0 ? (
            <div className="py-16 px-4 text-center border border-dashed border-outline-variant rounded-xl">
              <div className="w-14 h-14 mx-auto rounded-full bg-surface-container flex items-center justify-center mb-4">
                <span className="material-symbols-outlined text-2xl text-on-surface-variant">
                  inventory_2
                </span>
              </div>

              <h3 className="font-headline-sm text-headline-sm text-primary">
                No products found
              </h3>

              <p className="font-body-sm text-body-sm text-on-surface-variant mt-2">
                No products match your current search or filters.
              </p>

              {(search || status) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setDebounced('');
                    setStatus('');
                    setPage(1);
                  }}
                  className="mt-4 font-label-md text-label-md uppercase tracking-wider text-primary hover:text-secondary transition-colors"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto border border-outline-variant/40 rounded-lg">
                <table className="w-full min-w-[760px] text-left font-body-md text-body-md">
                  <thead className="bg-surface-container-low">
                    <tr className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
                      <th className="px-4 py-4 font-medium">Product</th>
                      <th className="px-4 py-4 font-medium">Category</th>
                      <th className="px-4 py-4 text-right font-medium">Price</th>
                      <th className="px-4 py-4 text-right font-medium">In stock</th>
                      <th className="px-4 py-4 font-medium">Status</th>
                      <th className="px-4 py-4 text-right font-medium">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-outline-variant/40">
                    {data.products.map((p) => (
                      <tr
                        key={p._id}
                        className="hover:bg-surface-container-low/50 transition-colors"
                      >
                        {/* Product */}
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3 min-w-[220px]">
                            <div className="w-12 aspect-[3/4] bg-surface-container-low rounded-lg shrink-0 overflow-hidden border border-outline-variant/30">
                              <img
                                src={getPrimaryImage(p)}
                                alt={p.name}
                                className="w-full h-full object-cover"
                                loading="lazy"
                              />
                            </div>

                            <span className="text-primary font-medium line-clamp-2">
                              {p.name}
                            </span>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="px-4 py-4 text-on-surface-variant">
                          {p.category?.name || '—'}
                        </td>

                        {/* Price */}
                        <td className="px-4 py-4 text-right whitespace-nowrap">
                          <span className="text-primary">
                            {formatPrice(p.price)}
                          </span>

                          {p.discountPercentage > 0 && (
                            <span className="block text-secondary font-body-sm text-body-sm mt-1">
                              -{p.discountPercentage}%
                            </span>
                          )}
                        </td>

                        {/* Stock */}
                        <td className="px-4 py-4 text-right">
                          <span className="font-medium text-primary">
                            {getTotalAvailableStock(p)}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="px-4 py-4">
                          <StatusBadge status={p.status} />
                        </td>

                        {/* Edit */}
                        <td className="px-4 py-4 text-right">
                          <Link
                            to={`/brand/products/${p._id}`}
                            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-outline-variant text-primary hover:bg-primary hover:text-on-primary hover:border-primary transition-all duration-200 font-label-md text-label-md uppercase tracking-wider"
                          >
                            <span className="material-symbols-outlined text-[17px]">
                              edit
                            </span>
                            Edit
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="mt-6">
                <Pagination
                  page={data.currentPage}
                  totalPages={data.totalPages}
                  onChange={setPage}
                />
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
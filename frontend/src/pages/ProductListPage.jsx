import React, { useEffect, useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/client';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';

const PRICE_BRACKETS = [
  { id: 'under-1000', label: 'Under EGP 1,000', min: 0, max: 999.99 },
  { id: '1000-2000', label: 'EGP 1,000 – 1,999', min: 1000, max: 1999.99 },
  { id: '2000-3000', label: 'EGP 2,000 – 2,999', min: 2000, max: 2999.99 },
  { id: 'above-3000', label: 'EGP 3,000 & Above', min: 3000, max: undefined },
];

export default function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories, brands } = useStore();

  const [products, setProducts] = useState([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [availableSizes, setAvailableSizes] = useState([]);

  const gender = searchParams.get('gender') || '';
  const categoryId = searchParams.get('category') || '';
  const brandParam = searchParams.get('brand') || '';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || 'featured';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const size = searchParams.get('size') || '';
  const rating = searchParams.get('rating') || '';
  const inStock = searchParams.get('inStock') === 'true';
  const page = parseInt(searchParams.get('page') || '1', 10);

  const [localSearch, setLocalSearch] = useState(search);

  useEffect(() => {
    setLocalSearch(search);
  }, [search]);

  const activeCategory = useMemo(
    () => categories.find((c) => c._id === categoryId),
    [categories, categoryId]
  );

  const activeBrand = useMemo(
    () =>
      brands.find(
        (b) => b.slug === brandParam.toLowerCase() || String(b._id) === brandParam
      ),
    [brands, brandParam]
  );

  const visibleCategories = useMemo(() => {
    const source = categories.filter((c) => !gender || c.gender === gender);

    const getParentId = (category) => {
      if (!category?.parent) return null;

      return typeof category.parent === 'object'
        ? String(category.parent._id || category.parent.id || '')
        : String(category.parent);
    };

    const byParent = new Map();

    source.forEach((category) => {
      const parentId = getParentId(category);

      if (!byParent.has(parentId)) byParent.set(parentId, []);

      byParent.get(parentId).push(category);
    });

    byParent.forEach((items) =>
      items.sort((a, b) => a.name.localeCompare(b.name))
    );

    const flattened = [];

    const visit = (parentId, depth) => {
      (byParent.get(parentId) || []).forEach((category) => {
        flattened.push({ ...category, _depth: depth });
        visit(String(category._id), depth + 1);
      });
    };

    visit(null, 0);

    return flattened;
  }, [categories, gender]);

  useEffect(() => {
    let active = true;

    const fetchProducts = async () => {
      setLoading(true);

      try {
        const params = new URLSearchParams();

        if (gender) params.set('gender', gender);
        if (categoryId) params.set('category', categoryId);
        if (categoryId) params.set('includeSubcategories', 'true');
        if (brandParam) params.set('brand', brandParam);
        if (search) params.set('search', search);
        if (sort) params.set('sort', sort);
        if (minPrice !== '') params.set('minPrice', minPrice);
        if (maxPrice !== '') params.set('maxPrice', maxPrice);
        if (size) params.set('size', size);
        if (rating) params.set('rating', rating);
        if (inStock) params.set('inStock', 'true');

        params.set('page', String(page));
        params.set('limit', '12');

        const { data } = await api.get(`/products?${params.toString()}`);

        if (!active) return;

        setProducts(data.products || []);
        setTotalProducts(data.totalProducts || 0);
        setTotalPages(data.totalPages || 1);
        setAvailableSizes(data.availableSizes || []);
      } catch (err) {
        console.error('Failed to fetch products:', err);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProducts();

    return () => {
      active = false;
    };
  }, [
    gender,
    categoryId,
    brandParam,
    search,
    sort,
    minPrice,
    maxPrice,
    size,
    rating,
    inStock,
    page,
  ]);

  useEffect(() => {
    if (loading || !size) return;

    if (
      !availableSizes.some(
        (availableSize) =>
          String(availableSize).toLowerCase() === size.toLowerCase()
      )
    ) {
      const next = new URLSearchParams(searchParams);
      next.delete('size');
      next.set('page', '1');
      setSearchParams(next, { replace: true });
    }
  }, [availableSizes, loading, size, searchParams, setSearchParams]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);

    if (value === '' || value === undefined || value === null || value === false) {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }

    if (key !== 'page') next.set('page', '1');

    setSearchParams(next);
  };

  const handlePriceBracket = (bracket) => {
    const isSelected =
      String(bracket.min) === minPrice &&
      String(bracket.max ?? '') === maxPrice;

    const next = new URLSearchParams(searchParams);

    if (isSelected) {
      next.delete('minPrice');
      next.delete('maxPrice');
    } else {
      next.set('minPrice', String(bracket.min));

      if (bracket.max !== undefined) {
        next.set('maxPrice', String(bracket.max));
      } else {
        next.delete('maxPrice');
      }
    }

    next.set('page', '1');
    setSearchParams(next);
  };

  const resetAllFilters = () => {
    const next = new URLSearchParams();

    if (gender) next.set('gender', gender);

    setSearchParams(next);
  };

  const handleSearchForm = (e) => {
    e.preventDefault();
    updateParam('search', localSearch.trim());
  };

  const pageTitle =
    activeCategory?.name ||
    (gender === 'women'
      ? "Women's Collection"
      : gender === 'men'
        ? "Men's Collection"
        : 'Curated Collection');

  const numericSizes = availableSizes.filter((sz) =>
    Number.isFinite(Number(sz))
  );

  const letterSizes = availableSizes.filter(
    (sz) => !Number.isFinite(Number(sz))
  );

  const renderSizeButtons = (list) =>
    list.map((sz) => (
      <button
        key={sz}
        type="button"
        onClick={() =>
          updateParam(
            'size',
            size.toLowerCase() === String(sz).toLowerCase() ? '' : sz
          )
        }
        className={`min-w-[2.5rem] px-2.5 py-1.5 text-xs font-medium transition-colors ${
          size.toLowerCase() === String(sz).toLowerCase()
            ? 'bg-primary text-on-primary shadow-sm'
            : 'bg-surface-container hover:bg-surface-variant text-on-surface'
        }`}
      >
        {sz}
      </button>
    ));

  const renderFilterPanel = () => (
    <div className="space-y-space-lg">
      {/* Department */}
      <fieldset className="space-y-2">
        <legend className="font-label-lg text-label-lg uppercase tracking-wider text-primary font-medium pb-2">
          Department
        </legend>

        <div className="flex flex-wrap gap-2">
          {[
            { label: 'All', val: '' },
            { label: 'Women', val: 'women' },
            { label: 'Men', val: 'men' },
          ].map((d) => (
            <button
              key={d.label}
              type="button"
              onClick={() => {
                const next = new URLSearchParams(searchParams);

                if (d.val) next.set('gender', d.val);
                else next.delete('gender');

                next.delete('category');
                next.set('page', '1');

                setSearchParams(next);
              }}
              className={`px-3 py-1.5 font-label-sm text-label-sm uppercase tracking-wider transition-colors ${
                gender === d.val
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container text-on-surface-variant hover:text-primary'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </fieldset>

      {/* Categories */}
      <fieldset className="space-y-2">
        <legend className="font-label-lg text-label-lg uppercase tracking-wider text-primary font-medium pb-2">
          Category
        </legend>

        <select
          value={categoryId}
          onChange={(e) => updateParam('category', e.target.value)}
          className="w-full bg-surface-container-lowest border border-outline-variant/60 px-3 py-2 font-body-sm text-body-sm text-on-surface outline-none focus:border-primary"
        >
          <option value="">All Categories</option>

          {visibleCategories.map((cat) => (
            <option
              key={cat._id}
              value={cat._id}
              disabled={cat.productCount === 0 && cat._id !== categoryId}
            >
              {`${'　'.repeat(cat._depth)}${cat._depth ? '↳ ' : ''}${cat.name}${
                typeof cat.productCount === 'number'
                  ? ` (${cat.productCount})`
                  : ''
              }`}
            </option>
          ))}
        </select>
      </fieldset>

      {/* Price Bracket */}
      <fieldset className="space-y-2">
        <legend className="font-label-lg text-label-lg uppercase tracking-wider text-primary font-medium pb-2">
          Price Bracket (EGP)
        </legend>

        <div className="space-y-2">
          {PRICE_BRACKETS.map((b) => {
            const checked =
              String(b.min) === minPrice &&
              String(b.max ?? '') === maxPrice;

            return (
              <label
                key={b.id}
                className="flex items-center gap-3 cursor-pointer group"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => handlePriceBracket(b)}
                  className="w-4 h-4 rounded text-primary focus:ring-0 accent-primary cursor-pointer"
                />

                <span className="font-body-md text-body-md text-on-surface-variant group-hover:text-primary">
                  {b.label}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* Size */}
      {availableSizes.length > 0 && (
        <fieldset className="space-y-3">
          <legend className="font-label-lg text-label-lg uppercase tracking-wider text-primary font-medium pb-2">
            Size
          </legend>

          {numericSizes.length > 0 && (
            <div>
              {letterSizes.length > 0 && (
                <p className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-1.5">
                  Shoes (EU)
                </p>
              )}

              <div className="flex flex-wrap gap-1.5">
                {renderSizeButtons(numericSizes)}
              </div>
            </div>
          )}

          {letterSizes.length > 0 && (
            <div>
              {numericSizes.length > 0 && (
                <p className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-1.5">
                  Clothing
                </p>
              )}

              <div className="flex flex-wrap gap-1.5">
                {renderSizeButtons(letterSizes)}
              </div>
            </div>
          )}
        </fieldset>
      )}

      {/* Availability */}
      <fieldset className="space-y-2">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => updateParam('inStock', e.target.checked)}
            className="w-4 h-4 rounded text-primary focus:ring-0 accent-primary cursor-pointer"
          />

          <span className="font-body-md text-body-md text-on-surface">
            In Stock Only
          </span>
        </label>
      </fieldset>
    </div>
  );

  return (
    <div className="relative w-full overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-5 md:px-margin py-space-md">
        {/* Breadcrumbs */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-space-xs font-body-sm text-body-sm text-on-surface-variant"
        >
          <Link to="/" className="hover:text-primary transition-colors">
            Home
          </Link>

          <span className="material-symbols-outlined text-[14px] text-outline">
            chevron_right
          </span>

          {gender && (
            <>
              <Link
                to={`/${gender}`}
                className="hover:text-primary transition-colors capitalize"
              >
                {gender}
              </Link>

              <span className="material-symbols-outlined text-[14px] text-outline">
                chevron_right
              </span>
            </>
          )}

          <span aria-current="page" className="text-primary font-medium">
            {pageTitle}
          </span>
        </nav>

        {/* Header Band */}
        <header className="mt-space-lg mb-space-lg flex flex-col md:flex-row md:items-end justify-between gap-space-lg">
          <div className="flex flex-col gap-space-xs max-w-xl">
            <div className="flex items-center gap-space-sm">
              <span className="font-label-sm text-label-sm uppercase tracking-[0.2em] text-secondary">
                MIXORA Marketplace
              </span>

              <span className="w-8 h-px bg-outline-variant" />

              <span className="font-label-sm text-label-sm uppercase tracking-[0.16em] text-on-surface-variant">
                {totalProducts} Curated Pieces
              </span>
            </div>

            <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary tracking-tight">
              {pageTitle}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <form
              onSubmit={handleSearchForm}
              className="flex items-center bg-surface-container-low border border-outline-variant/40 px-3 py-2"
            >
              <span className="material-symbols-outlined text-[18px] text-outline mr-2">
                search
              </span>

              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search pieces..."
                className="bg-transparent font-body-sm text-body-sm text-primary outline-none w-36 sm:w-48"
              />

              {localSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setLocalSearch('');
                    updateParam('search', '');
                  }}
                  className="text-outline hover:text-primary"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    close
                  </span>
                </button>
              )}
            </form>

            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className="lg:hidden inline-flex items-center gap-2 px-space-md py-2 bg-surface-container text-on-surface font-label-md text-label-md uppercase tracking-wider"
            >
              <span className="material-symbols-outlined text-[18px]">
                tune
              </span>

              <span>Filters</span>
            </button>

            {/* Sorting */}
            <div className="flex items-center bg-surface-container-low px-space-md py-2 border border-outline-variant/30">
              <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant mr-2">
                Sort:
              </span>

              <select
                value={sort}
                onChange={(e) => updateParam('sort', e.target.value)}
                className="bg-transparent font-body-md text-body-md text-primary focus:outline-none cursor-pointer"
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="discount-desc">Biggest Discount</option>
              </select>
            </div>
          </div>
        </header>

        {/* Active Filter Chips */}
        {(categoryId || brandParam || search || minPrice || maxPrice || size || inStock) && (
          <section className="mb-space-lg flex flex-wrap items-center gap-2 text-body-sm">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mr-1">
              Active:
            </span>

            {activeCategory && (
              <button
                type="button"
                onClick={() => updateParam('category', '')}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-surface-container-high text-primary rounded-full text-xs font-medium"
              >
                <span>Category: {activeCategory.name}</span>
                <span className="material-symbols-outlined text-[13px]">
                  close
                </span>
              </button>
            )}

            {brandParam && (
              <button
                type="button"
                onClick={() => updateParam('brand', '')}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-surface-container-high text-primary rounded-full text-xs font-medium"
              >
                <span>Brand: {activeBrand?.name || brandParam}</span>
                <span className="material-symbols-outlined text-[13px]">
                  close
                </span>
              </button>
            )}

            {inStock && (
              <button
                type="button"
                onClick={() => updateParam('inStock', '')}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-surface-container-high text-primary rounded-full text-xs font-medium"
              >
                <span>In stock only</span>
                <span className="material-symbols-outlined text-[13px]">
                  close
                </span>
              </button>
            )}

            {search && (
              <button
                type="button"
                onClick={() => updateParam('search', '')}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-surface-container-high text-primary rounded-full text-xs font-medium"
              >
                <span>Search: &ldquo;{search}&rdquo;</span>
                <span className="material-symbols-outlined text-[13px]">
                  close
                </span>
              </button>
            )}

            {size && (
              <button
                type="button"
                onClick={() => updateParam('size', '')}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-surface-container-high text-primary rounded-full text-xs font-medium"
              >
                <span>Size: {size}</span>
                <span className="material-symbols-outlined text-[13px]">
                  close
                </span>
              </button>
            )}

            {(minPrice || maxPrice) && (
              <button
                type="button"
                onClick={() => {
                  const next = new URLSearchParams(searchParams);
                  next.delete('minPrice');
                  next.delete('maxPrice');
                  setSearchParams(next);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-surface-container-high text-primary rounded-full text-xs font-medium"
              >
                <span>
                  Price: {minPrice || 0} – {maxPrice || '∞'} EGP
                </span>

                <span className="material-symbols-outlined text-[13px]">
                  close
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={resetAllFilters}
              className="ml-2 font-label-md text-label-md uppercase tracking-wider text-secondary hover:text-primary underline underline-offset-4"
            >
              Reset All
            </button>
          </section>
        )}

        {/* Mobile Filter Drawer */}
        {mobileFiltersOpen && (
          <div className="lg:hidden mb-space-lg bg-surface-container-low p-space-lg border border-outline-variant/40">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-title-lg text-title-lg text-primary">
                Refine Atelier
              </h2>

              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {renderFilterPanel()}
          </div>
        )}

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start pb-space-xl">
          <aside className="hidden lg:block lg:col-span-3 sticky top-24 bg-surface-container-low/80 p-space-lg">
            <div className="flex items-center gap-2 pb-space-md mb-space-md border-b border-outline-variant/30">
              <span className="material-symbols-outlined text-[20px] text-primary">
                filter_list
              </span>

              <h2 className="font-title-lg text-title-lg text-primary tracking-wide">
                Refine Atelier
              </h2>
            </div>

            {renderFilterPanel()}
          </aside>

          <div className="lg:col-span-9 flex flex-col gap-space-xl">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div
                    key={n}
                    className="aspect-[3/4] bg-surface-container animate-pulse"
                  />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="bg-surface-container-low p-space-xl text-center">
                <span className="material-symbols-outlined text-[40px] text-secondary mb-3">
                  inventory_2
                </span>

                <h3 className="font-headline-md text-headline-md text-primary mb-2">
                  No Matching Pieces
                </h3>

                <p className="font-body-md text-body-md text-on-surface-variant mb-6">
                  Try adjusting your filters or search criteria to explore more items.
                </p>

                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="bg-primary text-on-primary px-6 py-3 font-label-md text-label-md uppercase tracking-wider"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-gutter gap-y-space-lg">
                  {products.map((product) => (
                    <ProductCard
                      key={`${product._id}-${size}`}
                      product={product}
                      preferredSize={size}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 pt-space-md">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => updateParam('page', page - 1)}
                      className="px-4 py-2 bg-surface-container hover:bg-surface-container-high disabled:opacity-40 font-label-md text-label-md uppercase tracking-wider"
                    >
                      Previous
                    </button>

                    <span className="px-4 py-2 font-body-sm text-body-sm text-on-surface-variant">
                      Page {page} of {totalPages}
                    </span>

                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => updateParam('page', page + 1)}
                      className="px-4 py-2 bg-surface-container hover:bg-surface-container-high disabled:opacity-40 font-label-md text-label-md uppercase tracking-wider"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
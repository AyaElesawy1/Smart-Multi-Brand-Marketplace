import React, { useEffect, useState, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/client';
import { useStore } from '../context/StoreContext';
import { getPrimaryImage } from '../utils/format';
import ProductCard from '../components/ProductCard';

export default function CategoryPage() {
  const { gender, categorySlug, subSlug } = useParams();
  const { categories } = useStore();
  const [subImages, setSubImages] = useState({});
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const normalizedGender = gender === 'men' ? 'men' : 'women';

  const topCategory = useMemo(
    () =>
      categories.find(
        (c) =>
          c.gender === normalizedGender &&
          c.slug === categorySlug &&
          !c.parent
      ),
    [categories, normalizedGender, categorySlug]
  );

  const activeCategory = useMemo(() => {
    if (!topCategory) return null;
    if (!subSlug) return topCategory;
    return categories.find(
      (c) =>
        c.gender === normalizedGender &&
        c.slug === subSlug &&
        (c.parent?._id || c.parent) === topCategory._id
    );
  }, [categories, normalizedGender, topCategory, subSlug]);

  const childCategories = useMemo(() => {
    if (!activeCategory) return [];
    return categories.filter(
      (c) =>
        c.gender === normalizedGender &&
        c.parent &&
        (c.parent._id || c.parent) === activeCategory._id
    );
  }, [categories, normalizedGender, activeCategory]);

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      if (!activeCategory) return;
      setLoading(true);
      try {
        // includeSubcategories=true => a parent category (Bags, Shoes, Clothing...)
        // shows ALL products of its children instead of "no products found".
        const base = `gender=${normalizedGender}&includeSubcategories=true&sort=featured`;
        const prodRes = await api.get(
          `/products?${base}&category=${activeCategory._id}&limit=${childCategories.length > 0 ? 12 : 24}`
        );
        if (!active) return;
        setProducts(prodRes.data.products || []);

        if (childCategories.length > 0) {
          // Image priority: image saved on the category (Category.image),
          // otherwise the photo of the first product inside that category.
          const imgMap = {};
          const needsProductImage = childCategories.filter((child) => {
            if (child.image) {
              imgMap[child._id] = child.image;
              return false;
            }
            return child.productCount !== 0;
          });

          const repResponses = await Promise.all(
            needsProductImage.map((child) =>
              api.get(`/products?${base}&category=${child._id}&limit=1`)
            )
          );
          if (!active) return;
          needsProductImage.forEach((child, idx) => {
            const rep = repResponses[idx]?.data?.products?.[0];
            imgMap[child._id] = getPrimaryImage(rep);
          });
          setSubImages(imgMap);
        }
      } catch (err) {
        console.error('Failed to load category view:', err);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadData();
    return () => {
      active = false;
    };
  }, [activeCategory, childCategories, normalizedGender]);

  if (categories.length > 0 && !activeCategory) {
    return (
      <div className="max-w-[1440px] mx-auto px-5 md:px-margin py-20 text-center">
        <h1 className="font-headline-lg text-headline-lg text-primary mb-4">
          Category Not Found
        </h1>
        <Link
          to={`/${normalizedGender}`}
          className="inline-block bg-primary text-on-primary px-6 py-3 font-label-md text-label-md uppercase tracking-wider"
        >
          Back to {normalizedGender === 'women' ? "Women's" : "Men's"} Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1440px] mx-auto px-5 md:px-margin pt-space-lg pb-space-xl">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-space-sm mb-space-xl font-label-md text-label-md uppercase text-on-surface-variant"
      >
        <Link to="/" className="hover:text-on-surface transition-colors">
          Home
        </Link>
        <span className="text-outline">/</span>
        <Link to={`/${normalizedGender}`} className="hover:text-on-surface transition-colors">
          {normalizedGender === 'women' ? 'Women' : 'Men'}
        </Link>
        {subSlug && topCategory && (
          <>
            <span className="text-outline">/</span>
            <Link
              to={`/${normalizedGender}/${topCategory.slug}`}
              className="hover:text-on-surface transition-colors"
            >
              {topCategory.name}
            </Link>
          </>
        )}
        <span className="text-outline">/</span>
        <span aria-current="page" className="text-on-surface font-medium">
          {activeCategory?.name || categorySlug}
        </span>
      </nav>

      {/* Editorial Header */}
      <div className="flex flex-col items-center text-center max-w-2xl mx-auto mb-space-xl">
        
        <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface tracking-tight mb-space-md">
          {activeCategory?.name || categorySlug}
        </h1>

      </div>

      {/* Subcategories Grid */}
      {childCategories.length > 0 && (
        <section className="mb-space-xl">
          <div className="flex items-center justify-between mb-space-lg">
            <h2 className="font-headline-md text-headline-md text-primary">
              Select Subcategory
            </h2>
            {activeCategory && (
              <Link
                to={`/products?gender=${normalizedGender}&category=${activeCategory._id}`}
                className="font-label-md text-label-md uppercase tracking-wider text-secondary hover:text-primary inline-flex items-center gap-1"
              >
                <span>View All {activeCategory.name}</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </Link>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter">
            {childCategories.map((child) => {
              const hasGrandchildren = categories.some(
                (c) => (c.parent?._id || c.parent) === child._id
              );
              const isEmpty = child.productCount === 0;
              const targetUrl =
                !subSlug && hasGrandchildren
                  ? `/${normalizedGender}/${topCategory.slug}/${child.slug}`
                  : `/products?gender=${normalizedGender}&category=${child._id}`;

              const tileImage = (
                <div className="relative w-full aspect-[3/4] bg-surface-container overflow-hidden">
                  {subImages[child._id] ? (
                    <img
                      src={subImages[child._id]}
                      alt={child.name}
                      loading="lazy"
                      className={`w-full h-full object-cover transition-transform duration-500 ease-out ${
                        isEmpty ? 'grayscale opacity-60' : 'group-hover:scale-[1.03]'
                      }`}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-outline">
                      <span className="material-symbols-outlined text-[36px]">checkroom</span>
                    </div>
                  )}
                  {!isEmpty && (
                    <div className="absolute inset-0 bg-gradient-to-t from-primary/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  )}
                </div>
              );

              // Sub-category with no products yet: shown as a name only, not clickable.
              if (isEmpty) {
                return (
                  <div
                    key={child._id}
                    aria-disabled="true"
                    className="flex flex-col bg-surface-container-low overflow-hidden cursor-default select-none"
                  >
                    {tileImage}
                    <div className="flex items-center justify-between px-space-lg py-space-md bg-surface-container-lowest">
                      <h3 className="font-headline-sm text-headline-sm text-on-surface-variant">
                        {child.name}
                      </h3>
                      <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">
                        Coming soon
                      </span>
                    </div>
                  </div>
                );
              }

              return (
                <Link
                  key={child._id}
                  to={targetUrl}
                  className="group flex flex-col bg-surface-container-low shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden"
                >
                  {tileImage}
                  <div className="flex items-center justify-between px-space-lg py-space-md bg-surface-container-lowest">
                    <h3 className="font-headline-sm text-headline-sm text-on-surface">
                      {child.name}
                    </h3>
                    <span className="material-symbols-outlined text-[20px] text-on-surface-variant group-hover:text-on-surface group-hover:translate-x-1 transition-all duration-300">
                      arrow_forward
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Products Preview / Listing under Category */}
      <section>
        <div className="flex items-center justify-between mb-space-lg">
          <h2 className="font-headline-md text-headline-md text-primary">
            Curated {activeCategory?.name} Pieces
          </h2>
          
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="aspect-[3/4] bg-surface-container animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-surface-container-low p-space-xl text-center">
            <p className="font-body-md text-body-md text-on-surface-variant">
              No products found in this category yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';

import women_hero from '../images/women_hero.png';
import men_hero from '../images/men_hero.png';

// Women's category images
import w_velora from '../images/w_velora.png';
import w_soleva from '../images/w_soleva.png';
import w_bage from '../images/w_bage.png';
import w_aurelle from '../images/w_aurelle.png';

// Men's category images
import m_maven from '../images/m_maven.png';
import m_stepup from '../images/m_stepup.png';
import m_carryon from '../images/m_carryon.png';
import m_vantage from '../images/m_vantage.png';

const DEPT_CONFIG = {
  women: {
    headlineLine1: 'YOUR STYLE',
    headlineLine2: 'YOUR WORLD',
    subtitle:
      'Discover everything you love, all in one place. Curated garments, atelier footwear, luxury leather bags, and fine accessories.',
    heroImg: women_hero,
    categoryCards: [
      {
        slug: 'clothing',
        name: 'Clothing',
        brand: 'VELORA',
        image: w_velora,
      },
      {
        slug: 'shoes',
        name: 'Shoes',
        brand: 'SOLEVA',
        image: w_soleva,
      },
      {
        slug: 'bags',
        name: 'Bags',
        brand: 'BAGÉ',
        image: w_bage,
      },
      {
        slug: 'accessories',
        name: 'Accessories',
        brand: 'AURELLE',
        image: w_aurelle,
      },
    ],
    brandSlugs: ['velora', 'soleva', 'bage', 'aurelle'],
  },

  men: {
    headlineLine1: 'MODERN STYLE',
    headlineLine2: 'EVERYDAY CRAFT',
    subtitle:
      'Refined menswear tailoring, everyday essentials, artisanal footwear, structured bags, and timeless accessories from curated partner houses.',
    heroImg: men_hero,
    categoryCards: [
      {
        slug: 'clothing',
        name: 'Clothing',
        brand: 'MAVEN',
        image: m_maven,
      },
      {
        slug: 'shoes',
        name: 'Shoes',
        brand: 'STEPUP',
        image: m_stepup,
      },
      {
        slug: 'bags',
        name: 'Bags',
        brand: 'CARRYON',
        image: m_carryon,
      },
      {
        slug: 'accessories',
        name: 'Accessories',
        brand: 'VANTAGE',
        image: m_vantage,
      },
    ],
    brandSlugs: ['maven', 'stepup', 'carryon', 'vantage'],
  },
};

export default function DepartmentPage({ gender }) {
  const config = DEPT_CONFIG[gender] || DEPT_CONFIG.women;

  const { brands, categories } = useStore();

  const [featured, setFeatured] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadProducts = async () => {
      setLoading(true);

      try {
        const [featRes, newRes] = await Promise.all([
          api.get(`/products?gender=${gender}&sort=best-selling&limit=6`),
          api.get(`/products?gender=${gender}&sort=newest&limit=6`),
        ]);

        if (!active) return;

        setFeatured(featRes.data.products || []);
        setNewArrivals(newRes.data.products || []);
      } catch (err) {
        console.error('Failed to load department products:', err);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProducts();

    return () => {
      active = false;
    };
  }, [gender]);

  const deptBrands = brands.filter((b) =>
    config.brandSlugs.includes(b.slug)
  );

  // Get subcategories belonging to each main category.
  const getSubcategories = (topSlug) => {
    const parent = categories.find(
      (c) =>
        c.gender === gender &&
        c.slug === topSlug &&
        !c.parent
    );

    if (!parent) return [];

    return categories.filter(
      (c) =>
        c.gender === gender &&
        c.parent &&
        (c.parent._id || c.parent) === parent._id
    );
  };

  // Main category cards always use the local images.
  const categoryCards = config.categoryCards.map((card) => ({
    ...card,
    subcategories: getSubcategories(card.slug),
  }));

  // Style Studio keeps the previous database image priority.
  const styleStudioCards = config.categoryCards.map((card) => {
    const dbCategory = categories.find(
      (c) =>
        c.gender === gender &&
        c.slug === card.slug &&
        !c.parent
    );

    return {
      ...card,
      image: dbCategory?.image || card.image,
    };
  });

  return (
    <div className="flex flex-col w-full">

      {/* Hero Section */}
      <section className="relative w-full overflow-hidden bg-surface-container-low -mt-16 pt-16">
        <div className="relative w-full min-h-[540px] lg:min-h-[680px] flex items-center">

          <div
            className="absolute inset-0 w-full h-full bg-cover bg-center"
            style={{ backgroundImage: `url("${config.heroImg}")` }}
          />

          <div className="absolute inset-0 bg-gradient-to-r from-primary/80 via-primary/45 to-transparent" />

          <div className="relative max-w-[1440px] mx-auto px-5 md:px-margin w-full py-space-xl flex flex-col justify-center">
            <div className="max-w-2xl text-on-primary">

              <span className="font-label-md text-label-md uppercase tracking-[0.25em] text-secondary-fixed mb-space-sm inline-block">
                {config.season}
              </span>

              <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-primary tracking-tight mb-space-md">
                {config.headlineLine1}
                <br />
                <span className="italic font-normal">
                  {config.headlineLine2}
                </span>
              </h1>

              <p className="font-body-lg text-body-lg text-on-primary/90 max-w-lg mb-space-lg font-light leading-relaxed">
                {config.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-space-md">
                <a
                  href="#best-sellers"
                  className="bg-surface-container-lowest text-primary hover:bg-surface-container-high px-space-lg py-3 rounded-full font-label-md text-label-md uppercase tracking-wider transition-all duration-200 shadow-sm flex items-center gap-space-xs"
                >
                  <span>Shop New Season</span>
                  <span className="material-symbols-outlined text-[16px]">
                    arrow_forward
                  </span>
                </a>

                <a
                  href="#categories"
                  className="bg-transparent border border-on-primary/60 text-on-primary hover:bg-on-primary/10 px-space-lg py-3 rounded-full font-label-md text-label-md uppercase tracking-wider transition-all duration-200 backdrop-blur-sm"
                >
                  Explore Categories
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section
        className="w-full bg-surface py-16 lg:py-24"
        id="categories"
      >
        <div className="max-w-[1440px] mx-auto px-5 md:px-margin">

          {/* Category Cards Header */}
          <div className="mb-10 lg:mb-14">
            <h3 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary tracking-tight mt-2">
              Shop by Category
            </h3>
          </div>

          {/* Category Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7 items-stretch">

            {categoryCards.map((card) => (
              <article
                key={card.slug}
                className="group h-full"
              >
                {/* Outer Frame */}
                <div
                  className="h-full bg-secondary p-[2px] transition-colors duration-300 group-hover:bg-primary"
                  style={{
                    clipPath:
                      'polygon(12px 0, calc(100% - 12px) 0, 100% 12px, 100% calc(100% - 12px), calc(100% - 12px) 100%, 12px 100%, 0 calc(100% - 12px), 0 12px)',
                  }}
                >
                  {/* Inner Frame */}
                  <div
                    className="h-full bg-outline-variant p-[3px]"
                    style={{
                      clipPath:
                        'polygon(11px 0, calc(100% - 11px) 0, 100% 11px, 100% calc(100% - 11px), calc(100% - 11px) 100%, 11px 100%, 0 calc(100% - 11px), 0 11px)',
                    }}
                  >
                    {/* Card Content */}
                    <div className="h-full bg-surface-container-lowest flex flex-col">

                      {/* Image */}
                      <Link
                        to={`/${gender}/${card.slug}`}
                        className="block relative aspect-[4/3] overflow-hidden bg-surface-container"
                      >
                        <img
                          src={card.image}
                          alt={`${card.name} - ${card.brand}`}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.035]"
                        />
                      </Link>

                      {/* Card Details */}
                      <div className="flex flex-col flex-1 px-4 pt-5 pb-4 text-center">

                        {/* Brand */}
                        <span className="block h-5 font-label-sm text-label-sm uppercase tracking-[0.22em] text-secondary">
                          {card.brand}
                        </span>

                        {/* Category Name */}
                        <Link
                          to={`/${gender}/${card.slug}`}
                          className="inline-flex items-center justify-center mt-1 mb-3 group/title"
                        >
                          <h3 className="font-headline-sm text-headline-sm text-primary tracking-wide transition-colors duration-200 group-hover/title:text-secondary">
                            {card.name}
                          </h3>
                        </Link>

                        {/* Subcategories */}
                        <div className="h-[58px] flex flex-wrap content-start justify-center items-start gap-x-3 gap-y-2 overflow-hidden">

                          {card.subcategories.map((sub) => (
                            <Link
                              key={sub._id}
                              to={`/${gender}/${card.slug}/${sub.slug}`}
                              className="font-body-sm text-body-sm text-on-surface-variant border-b border-outline-variant/70 hover:text-secondary hover:border-secondary transition-colors duration-200"
                            >
                              {sub.name}
                            </Link>
                          ))}

                        </div>

                        {/* Explore Button */}
                        <Link
                          to={`/${gender}/${card.slug}`}
                          className="mt-auto w-full min-h-[42px] rounded-full flex items-center justify-center gap-2 border border-outline-variant text-primary hover:bg-primary hover:text-on-primary hover:border-primary transition-all duration-300"
                        >
                          <span className="font-label-sm text-label-sm uppercase tracking-[0.14em]">
                            Explore Collection
                          </span>

                          <span className="material-symbols-outlined text-[17px]">
                            arrow_forward
                          </span>
                        </Link>

                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))}

          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section
        className="w-full bg-surface-container-low py-space-xl"
        id="best-sellers"
      >
        <div className="max-w-[1200px] mx-auto px-5 md:px-8">

          <div className="flex items-end justify-between mb-space-lg">
            <div>
              <span className="font-label-sm text-label-sm uppercase tracking-[0.2em] text-secondary">
                Signature Icons
              </span>

              <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary tracking-tight mt-1">
                Best Sellers
              </h2>
            </div>

            <Link
              to={`/products?gender=${gender}`}
              className="inline-flex items-center gap-1 font-label-md text-label-md uppercase tracking-wider text-primary hover:text-secondary transition-colors"
            >
              <span>View All Curations</span>

              <span className="material-symbols-outlined text-[16px]">
                arrow_forward
              </span>
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="aspect-[4/3] bg-surface-container animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
              {featured.map((prod) => (
                <ProductCard
                  key={prod._id}
                  product={prod}
                  layout="landscape"
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="w-full max-w-[1200px] mx-auto px-5 md:px-8 py-space-xl">

        <div className="flex items-end justify-between mb-space-lg">
          <div>
            <span className="font-label-sm text-label-sm uppercase tracking-[0.2em] text-secondary">
              Seasonal Introductions
            </span>

            <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary tracking-tight mt-1">
              New Arrivals
            </h2>
          </div>

          <Link
            to={`/products?gender=${gender}&sort=newest`}
            className="inline-flex items-center gap-1 font-label-md text-label-md uppercase tracking-wider text-primary hover:text-secondary transition-colors"
          >
            <span>Discover Latest Drops</span>

            <span className="material-symbols-outlined text-[16px]">
              arrow_forward
            </span>
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
          {newArrivals.map((prod) => (
            <ProductCard
              key={prod._id}
              product={prod}
              layout="landscape"
            />
          ))}
        </div>
      </section>

      {/* Style Studio */}
      <section
        className="w-full py-7 lg:py-9 overflow-hidden"
        style={{ backgroundColor: '#75665B' }}
      >
        <div className="max-w-[1440px] mx-auto px-5 md:px-margin">

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-9 items-center">

            {/* Text Content */}
            <div className="lg:col-span-5 flex flex-col items-start">

              <h2 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-[#F8F3ED] tracking-tight leading-[1.05] mb-3">
                CREATE
                <br />
                <span className="italic font-normal">YOUR LOOK.</span>
              </h2>

              <p className="font-body-lg text-body-lg text-[#F1EAE3]/85 leading-relaxed max-w-md mb-4">
                Bring your style ideas to life. Combine pieces from different
                brands, experiment with your look, and see your complete
                outfit come together.
              </p>

              <Link
                to="/style-studio"
                className="bg-[#F8F3ED] text-[#5D5047] hover:bg-[#E7D8C8] px-6 py-2.5 rounded-full font-label-md text-label-md uppercase tracking-widest transition-colors duration-300 inline-flex items-center gap-3"
              >
                <span>Start Styling</span>

                <span className="material-symbols-outlined text-[18px]">
                  arrow_forward
                </span>
              </Link>

            </div>

            {/* Editorial Images */}
            <div className="lg:col-span-7 relative min-h-[280px] md:min-h-[360px]">

              {/* Main Image */}
              <div className="absolute top-0 right-0 w-[72%] h-[85%] overflow-hidden">
                <img
                  src={styleStudioCards[0]?.image}
                  alt="Clothing styling inspiration"
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                />
              </div>

              {/* Secondary Image */}
              <div className="absolute bottom-0 left-0 w-[43%] h-[53%] overflow-hidden border-[5px] border-[#75665B]">
                <img
                  src={styleStudioCards[1]?.image}
                  alt="Shoes styling inspiration"
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                />
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* Partner Brands */}
<section className="w-full max-w-[1440px] mx-auto px-5 md:px-margin py-12 lg:py-14">

  <div className="text-center max-w-2xl mx-auto mb-12">

    <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary mt-1">
      Partner Brands
    </h2>
  </div>

  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 lg:gap-4 max-w-[1050px] mx-auto">
    {deptBrands.map((brand) => (
      <div
        key={brand._id}
        className="w-full max-w-[230px] min-h-[90px] mx-auto bg-surface-container-low px-3 py-3 text-center flex flex-col items-center justify-center gap-1 border border-[#b7a18b]/60"
        style={{
          clipPath:
            'polygon(5px 0, calc(100% - 5px) 0, 100% 5px, 100% calc(100% - 5px), calc(100% - 5px) 100%, 5px 100%, 0 calc(100% - 5px), 0 5px)',
        }}
      >
        <span className="font-headline-sm text-headline-sm uppercase tracking-widest text-primary">
          {brand.name}
        </span>

        <span className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">
          {brand.description}
        </span>
      </div>
    ))}
  </div>
</section>

    </div>
  );
}
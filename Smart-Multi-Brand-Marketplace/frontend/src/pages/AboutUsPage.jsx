import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

import main_hero from '../images/main_hero.png';
import w_collections from '../images/w_collections.png';
import m_collections from '../images/m_collections.png';
import style_studio from '../images/style_studio.png';

const HERO_IMG = main_hero;
const WOMEN_CARD_IMG = w_collections;
const MEN_CARD_IMG = m_collections;

const HIGHLIGHTS = [
  {
    icon: 'storefront',
    title: 'All in One Place',
    desc: 'Discover clothing, shoes, bags, and accessories across one seamless shopping destination.',
    number: '01',
    iconClass: 'bg-secondary',
  },
  {
    icon: 'style',
    title: 'A World of Brands',
    desc: 'Explore eight specialized brands, each bringing its own identity and style.',
    number: '02',
    iconClass: 'bg-primary-container',
  },
  {
    icon: 'checkroom',
    title: 'Create Your Look',
    desc: 'Mix and match pieces in Style Studio to bring your outfit ideas together before shopping.',
    number: '03',
    iconClass: 'bg-tertiary-container',
  },
  {
    icon: 'tune',
    title: 'Find Your Perfect Match',
    desc: 'Discover products easily with intuitive search, filters, and sorting options.',
    number: '04',
    iconClass: 'bg-secondary',
  },
  {
    icon: 'shopping_bag',
    title: 'One Cart, More Freedom',
    desc: 'Shop across multiple brands and bring all your favorite finds together in one order.',
    number: '05',
    iconClass: 'bg-primary-container',
  },
  {
    icon: 'local_offer',
    title: 'Offers Worth Exploring',
    desc: 'Discover special deals and exclusive discounts across our collections.',
    number: '06',
    iconClass: 'bg-tertiary-container',
  },
];

const COLLECTIONS = [
  {
    id: 'women',
    path: '/women',
    title: 'Women',
    description: 'Clothing, Shoes, Bags & Accessories',
    image: WOMEN_CARD_IMG,
  },
  {
    id: 'men',
    path: '/men',
    title: 'Men',
    description: 'Modern Style. Everyday Essentials.',
    image: MEN_CARD_IMG,
  },
];

function MixoraFlowCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const draw = () => {
      const parent = canvas.parentElement;
      if (!parent) return;

      const width = parent.clientWidth;
      const height = parent.clientHeight;
      const ratio = window.devicePixelRatio || 1;

      canvas.width = width * ratio;
      canvas.height = height * ratio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext('2d');
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const themeColor = getComputedStyle(parent).color;

      ctx.save();

      const isMobile = width < 768;

      if (isMobile) {
        const centerX = width / 2;

        ctx.beginPath();
        ctx.moveTo(centerX, 0);

        ctx.bezierCurveTo(
          width * 0.95, height * 0.12,
          width * 0.95, height * 0.22,
          centerX, height * 0.30
        );

        ctx.bezierCurveTo(
          width * 0.05, height * 0.38,
          width * 0.05, height * 0.48,
          centerX, height * 0.56
        );

        ctx.bezierCurveTo(
          width * 0.95, height * 0.64,
          width * 0.95, height * 0.76,
          centerX, height * 0.82
        );

        ctx.bezierCurveTo(
          width * 0.05, height * 0.89,
          width * 0.15, height * 0.96,
          centerX, height
        );
      } else {
        const scaleX = width / 1200;
        const scaleY = height / 900;

        ctx.scale(scaleX, scaleY);

        ctx.beginPath();
        ctx.moveTo(180, 125);

        ctx.bezierCurveTo(370, -15, 830, -15, 1020, 125);
        ctx.bezierCurveTo(1190, 245, 1190, 340, 1020, 450);
        ctx.bezierCurveTo(830, 590, 370, 590, 180, 450);
        ctx.bezierCurveTo(40, 350, 40, 640, 180, 755);
        ctx.bezierCurveTo(370, 895, 830, 895, 1020, 755);
      }

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.strokeStyle = themeColor;
      ctx.globalAlpha = 0.2;
      ctx.lineWidth = isMobile ? 12 : 22;
      ctx.stroke();

      ctx.globalAlpha = 1;
      ctx.strokeStyle = themeColor;
      ctx.lineWidth = isMobile ? 3 : 4;
      ctx.stroke();

      ctx.globalAlpha = 0.45;
      ctx.lineWidth = isMobile ? 1 : 1.5;
      ctx.stroke();

      ctx.restore();
    };

    draw();

    const observer = new ResizeObserver(draw);
    observer.observe(canvas.parentElement);

    return () => observer.disconnect();
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-0"
      aria-hidden="true"
    />
  );
}

export default function AboutUsPage() {
  const positions = [
    'md:col-start-1 md:row-start-1 md:translate-y-2',
    'md:col-start-2 md:row-start-1 md:translate-y-12',
    'md:col-start-2 md:row-start-2 md:translate-y-16',
    'md:col-start-1 md:row-start-2 md:translate-y-24',
    'md:col-start-1 md:row-start-3 md:translate-y-16',
    'md:col-start-2 md:row-start-3 md:translate-y-24',
  ];

  return (
    <div className="flex flex-col w-full">

      <style>{`
        .mixora-feature-icon {
          transition: transform .4s ease, box-shadow .4s ease;
        }

        .mixora-feature:hover .mixora-feature-icon {
          transform: translateY(-7px) rotate(-5deg);
          box-shadow: 0 16px 30px rgba(40, 32, 26, .18);
        }

        .studio-image-frame {
          box-shadow:
            0 25px 65px rgba(73, 55, 44, .13),
            0 8px 22px rgba(73, 55, 44, .07);
          transition: transform .5s ease, box-shadow .5s ease;
        }

        .studio-image-frame:hover {
          transform: translateY(-5px);
          box-shadow:
            0 32px 75px rgba(73, 55, 44, .18),
            0 12px 28px rgba(73, 55, 44, .09);
        }

        .studio-image {
          transition: transform .8s ease;
        }

        .studio-image-frame:hover .studio-image {
          transform: scale(1.025);
        }

        @media (prefers-reduced-motion: reduce) {
          .studio-image-frame,
          .studio-image,
          .mixora-feature-icon {
            transition: none;
          }
        }
      `}</style>

      {/* Hero Section */}
      <section className="relative w-full min-h-[760px] lg:min-h-[860px] -mt-16 flex flex-col justify-end overflow-hidden bg-primary">

        <div
          className="absolute inset-0 w-full h-full bg-cover bg-center"
          style={{ backgroundImage: `url("${HERO_IMG}")` }}
        />

        <div className="absolute inset-0 bg-gradient-to-t from-primary/85 via-primary/40 to-primary/25" />

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-5 md:px-margin pt-32 pb-16 flex flex-col justify-between min-h-[760px] lg:min-h-[860px]">

          <div className="my-auto py-space-xl max-w-4xl">

            <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-primary mb-space-lg leading-[1.15]">
              Your Complete Fashion &amp; Lifestyle Destination.
            </h1>

            <p className="font-body-lg text-body-lg text-on-primary/85 max-w-xl leading-relaxed">
              Discover a complete shopping experience that brings independent fashion, footwear, bags, and accessories brands together in one destination.
            </p>

            <div className="flex flex-wrap gap-4 mt-8">

              <Link
                to="/women"
                className="bg-surface text-on-surface hover:bg-secondary-container px-8 py-3.5 rounded-full font-label-lg text-label-lg uppercase tracking-[0.12em] transition-colors inline-flex items-center gap-2"
              >
                <span>Shop Women</span>
                <span className="material-symbols-outlined text-[18px]">
                  arrow_forward
                </span>
              </Link>

              <Link
                to="/men"
                className="border border-on-primary/60 text-on-primary hover:bg-on-primary/10 px-8 py-3.5 rounded-full font-label-lg text-label-lg uppercase tracking-[0.12em] transition-colors"
              >
                Shop Men
              </Link>

            </div>
          </div>

          <div className="flex items-center gap-space-sm text-on-primary/75">
            <span className="material-symbols-outlined text-[20px] animate-bounce">
              south
            </span>

            <span className="font-label-sm text-label-sm uppercase tracking-[0.2em]">
              Scroll to Explore
            </span>
          </div>

        </div>
      </section>

      {/* About MIXORA / Our Story */}
      <section className="relative w-full bg-surface-container-low py-24 lg:py-32">

        <div className="max-w-[1440px] mx-auto px-5 md:px-margin">

          <div className="max-w-3xl mx-auto text-center">

            <div className="flex items-center justify-center gap-4 mb-7">
              <span className="w-12 h-px bg-secondary" />

              <span className="font-label-lg text-label-lg uppercase tracking-[0.2em] text-secondary">
                Our Story
              </span>

              <span className="w-12 h-px bg-secondary" />
            </div>

            <h2 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-primary leading-[1.15]">
              Fashion, Curated
              <span className="block italic text-secondary">
                Around You.
              </span>
            </h2>

            <p className="font-body-lg text-body-lg text-on-surface-variant leading-[1.95] mt-7 max-w-2xl mx-auto">
              MIXORA brings together distinctive fashion brands in one thoughtfully curated destination. From everyday essentials to statement pieces, discover clothing, shoes, bags, and accessories that make exploring your personal style effortless.
            </p>

            <div className="flex items-center justify-center gap-4 mt-9">
              <span className="w-10 h-px bg-secondary" />

              <span className="font-label-sm text-label-sm uppercase tracking-[0.18em] text-secondary">
                Multi-Brand Fashion Marketplace
              </span>

              <span className="w-10 h-px bg-secondary" />
            </div>

          </div>

        </div>
      </section>

      {/* What Makes MIXORA Different */}
      <section className="relative w-full bg-surface-container py-28 lg:py-36 overflow-hidden">

        <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-secondary/10 blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 rounded-full bg-secondary/10 blur-[100px] pointer-events-none" />

        <div className="relative max-w-[1400px] mx-auto px-5 md:px-margin">

          <div className="max-w-3xl mx-auto text-center mb-24 lg:mb-32">

            <div className="flex items-center justify-center gap-4 mb-7">
              <span className="w-12 h-px bg-secondary" />

              <span className="font-label-lg text-label-lg uppercase tracking-[0.2em] text-secondary">
                The MIXORA Experience
              </span>

              <span className="w-12 h-px bg-secondary" />
            </div>

            <h2 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-primary leading-[1.15]">
              Discover Your
              <span className="block italic text-secondary">
                Style Journey.
              </span>
            </h2>

            <p className="font-body-lg text-body-lg text-on-surface max-w-xl leading-[1.9] mt-7 mx-auto">
              Everything comes together to make your shopping experience easier, more personal, and more enjoyable.
            </p>

          </div>

          <div className="relative max-w-[1200px] mx-auto text-secondary">

            <MixoraFlowCanvas />

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-y-16 md:gap-y-24 md:gap-x-28">

              {HIGHLIGHTS.map((item, index) => (

                <div
                  key={item.number}
                  className={`
                    mixora-feature
                    relative flex items-start gap-5
                    md:flex-col md:items-center md:text-center
                    md:min-h-[250px]
                    ${positions[index]}
                  `}
                >

                  <div className="relative flex-shrink-0 md:mb-4">

                    <div
                      className={`
                        mixora-feature-icon
                        w-[72px] h-[72px]
                        md:w-[92px] md:h-[92px]
                        rounded-full
                        flex items-center justify-center
                        border-[5px] border-surface-container
                        ${item.iconClass}
                      `}
                      style={{
                        boxShadow: '0 10px 28px rgba(73, 55, 44, .13)',
                      }}
                    >
                      <span className="material-symbols-outlined text-[30px] md:text-[36px] text-on-primary">
                        {item.icon}
                      </span>
                    </div>

                  </div>

                  <div className="relative z-20 flex-1 md:max-w-[330px]">

                    <h3 className="font-headline-sm text-headline-sm text-on-surface mb-4">
                      {item.title}
                    </h3>

                    <p className="font-body-md text-body-md text-on-surface leading-[1.9]">
                      {item.desc}
                    </p>

                  </div>

                </div>

              ))}

            </div>
          </div>
        </div>
      </section>

      {/* MIXORA Style Studio */}
      <section className="relative w-full bg-surface-container-low py-24 lg:py-32 overflow-hidden">

        <div className="absolute -top-32 -right-24 w-[450px] h-[450px] rounded-full bg-secondary/10 blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-secondary/10 blur-[100px] pointer-events-none" />

        <div className="relative max-w-[1440px] mx-auto px-5 md:px-margin">

          <div className="text-center max-w-3xl mx-auto mb-16 lg:mb-20">

            <div className="flex items-center justify-center gap-4 mb-7">
              <span className="w-12 h-px bg-secondary" />

              <span className="font-label-lg text-label-lg uppercase tracking-[0.22em] text-secondary">
                Meet Your Creative Space
              </span>

              <span className="w-12 h-px bg-secondary" />
            </div>

            <h2 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-primary leading-[1.15]">
              MIXORA
              <span className="block italic text-secondary">
                Style Studio.
              </span>
            </h2>

            <p className="font-body-lg text-body-lg text-on-surface-variant leading-[1.9] mt-6 max-w-2xl mx-auto">
              Style beyond boundaries. Bring your favorite pieces together,
              experiment with combinations, and create a look that feels
              completely yours.
            </p>

          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-12 items-center">

            <div className="relative z-10 order-2 lg:order-1">

              <h3 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-primary leading-[1.2] max-w-xl">
                One Piece Can Inspire
                <span className="italic text-secondary"> a Whole Look.</span>
              </h3>

              <p className="font-body-lg text-body-lg text-on-surface-variant leading-[1.95] mt-7 max-w-xl">
                Start with a piece you love and build around it. Match a blouse
                with trousers, explore different shoes, and try more than one
                handbag to see which combination completes your outfit.
                Add accessories, switch things around, and make every detail count.
              </p>

              <div className="mt-9 flex flex-col gap-6">

                <div className="flex items-start gap-4">

                  <div className="w-11 h-11 rounded-full bg-secondary-container flex items-center justify-center flex-shrink-0">
                    <span className="material-symbols-outlined text-secondary text-[22px]">
                      checkroom
                    </span>
                  </div>

                  <div>
                    <h4 className="font-headline-sm text-headline-sm text-primary mb-1">
                      Build Your Combination
                    </h4>

                    <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                      Explore clothing, shoes, bags, and accessories, then
                      bring up to eight selected pieces into one look.
                    </p>
                  </div>

                </div>

                <div className="flex items-start gap-4">

                  <div className="w-11 h-11 rounded-full bg-secondary-container flex items-center justify-center flex-shrink-0">
                    <span className="material-symbols-outlined text-secondary text-[22px]">
                      groups
                    </span>
                  </div>

                  <div>
                    <h4 className="font-headline-sm text-headline-sm text-primary mb-1">
                      Coordinated Looks for Couples
                    </h4>

                    <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                      Switch between women’s and men’s collections without
                      losing your selections. Create two styles that
                      complement each other for a shared occasion.
                    </p>
                  </div>

                </div>

                <div className="flex items-start gap-4">

                  <div className="w-11 h-11 rounded-full bg-secondary-container flex items-center justify-center flex-shrink-0">
                    <span className="material-symbols-outlined text-secondary text-[22px]">
                      receipt_long
                    </span>
                  </div>

                  <div>
                    <h4 className="font-headline-sm text-headline-sm text-primary mb-1">
                      Every Detail, Clearly Priced
                    </h4>

                    <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                      Review your selected pieces, sizes, colors, and total
                      cost before adding your look to the shopping bag.
                    </p>
                  </div>

                </div>

              </div>

              <Link
                to="/style-studio"
                className="mt-10 inline-flex items-center gap-4 bg-primary hover:bg-primary-container text-on-primary px-8 py-4 rounded-full font-label-lg text-label-lg uppercase tracking-[0.13em] transition-all duration-300 group"
              >
                <span>Explore Style Studio</span>

                <span className="material-symbols-outlined text-[19px] transition-transform duration-300 group-hover:translate-x-2">
                  arrow_forward
                </span>
              </Link>

            </div>

            <div className="relative order-1 lg:order-2 min-w-0">

              <div className="absolute inset-5 sm:inset-8 rounded-[32px] bg-secondary-container/50 rotate-[3deg]" />

              <div className="absolute inset-5 sm:inset-8 rounded-[32px] border border-outline-variant -rotate-[3deg]" />

              <div className="
                studio-image-frame
                relative z-10
                overflow-hidden
                rounded-[28px]
                border border-outline-variant
                bg-surface-container
                p-2 sm:p-3
              ">
                <img
                  src={style_studio}
                  alt="MIXORA Style Studio - Create and explore your own fashion combinations"
                  loading="lazy"
                  className="
                    studio-image
                    block
                    w-full
                    h-auto
                    aspect-[4/5]
                    object-cover
                    object-center
                    rounded-[21px]
                  "
                />
              </div>

              <div className="
                absolute
                -bottom-5
                left-1/2
                -translate-x-1/2
                z-20
                whitespace-nowrap
                bg-surface
                border border-outline-variant
                rounded-full
                px-6 py-3
                shadow-[0_8px_25px_rgba(73,55,44,0.10)]
              ">
                <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-secondary">
                  A little inspiration for your next look
                </span>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* Explore Collections */}
      <section
        className="w-full bg-surface py-20 lg:py-28"
        id="collections-overview"
      >

        <div className="max-w-[1440px] mx-auto px-5 md:px-margin">

          <div className="flex flex-col items-center text-center gap-5 mb-14 lg:mb-16">

            <div className="flex items-center justify-center gap-4 w-full max-w-md">
              <span className="h-px flex-1 bg-secondary/50" />

              <span className="font-label-lg text-label-lg uppercase text-secondary tracking-[0.2em] whitespace-nowrap">
                The Collections
              </span>

              <span className="h-px flex-1 bg-secondary/50" />
            </div>

            <h2 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface leading-tight">
              Women & Men
            </h2>

            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl leading-relaxed">
              Four signature departments crafted with style and individuality.
            </p>

          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">

            {COLLECTIONS.map((collection) => (

              <Link
                key={collection.id}
                to={collection.path}
                className="
                  group relative block w-full
                  aspect-[4/5] lg:aspect-[1.08/1]
                  overflow-hidden bg-surface-container
                  focus:outline-none focus-visible:ring-2
                  focus-visible:ring-secondary focus-visible:ring-offset-4
                  [clip-path:polygon(4%_0,96%_0,100%_5%,100%_95%,96%_100%,4%_100%,0_95%,0_5%)]
                "
              >

                <img
                  src={collection.image}
                  alt={`${collection.title}'s Fashion Collection`}
                  loading="lazy"
                  className="
                    absolute inset-0 w-full h-full object-cover
                    transition-transform duration-[1000ms]
                    ease-out group-hover:scale-[1.07]
                  "
                />

                <div
                  className="
                    absolute inset-0
                    bg-gradient-to-t
                    from-black/85 via-black/20 to-black/10
                    transition-opacity duration-700
                    group-hover:from-black/90
                    group-hover:via-black/30
                  "
                />

                <div
                  className="
                    absolute inset-0 bg-white/0
                    group-hover:bg-white/[0.04]
                    transition-colors duration-700
                  "
                />

                <div
                  className="
                    absolute bottom-0 left-0 right-0
                    p-8 lg:p-12
                    flex flex-col items-start
                  "
                >

                  <span
                    className="
                      font-label-md text-label-md
                      uppercase tracking-[0.2em]
                      text-white/75 mb-3
                      transition-all duration-500
                      group-hover:text-white
                    "
                  >
                    The Collection
                  </span>

                  <h3
                    className="
                      font-display-lg-mobile md:font-display-lg
                      text-display-lg-mobile md:text-display-lg
                      text-white leading-none
                      mb-5
                      transition-transform duration-500
                      group-hover:-translate-y-1
                    "
                  >
                    {collection.title}
                  </h3>

                  <p className="font-body-md text-body-md text-white/85 mb-7 leading-relaxed">
                    {collection.description}
                  </p>

                  <div className="flex items-center gap-4">

                    <span className="font-label-lg text-label-lg text-white uppercase tracking-[0.1em]">
                      Explore Collection
                    </span>

                    <span
                      className="
                        w-11 h-11 rounded-full
                        border border-white/80
                        flex items-center justify-center
                        text-white
                        transition-all duration-500
                        group-hover:bg-white
                        group-hover:text-primary
                        group-hover:border-white
                        group-hover:translate-x-2
                      "
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        arrow_forward
                      </span>
                    </span>

                  </div>

                  <span
                    className="
                      block h-px w-20 bg-white/60 mt-5
                      transition-all duration-700
                      group-hover:w-36
                    "
                  />

                </div>

              </Link>

            ))}

          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="w-full bg-primary text-on-primary py-20 lg:py-28 relative overflow-hidden">

        <div className="max-w-3xl mx-auto px-5 md:px-margin text-center flex flex-col items-center gap-space-lg relative z-10">

          <span className="font-label-lg text-label-lg uppercase text-secondary-fixed tracking-[0.18em]">
            MIXORA
          </span>

          <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-primary leading-[1.2]">
            Everything You Need. All in One Place.
          </h2>

          <p className="font-body-lg text-body-lg text-on-primary/80 max-w-xl leading-relaxed">
            Discover brands, explore collections, and create your own shopping experience with MIXORA.
          </p>

          <div className="pt-space-sm flex flex-wrap justify-center gap-4">

            <Link
              to="/women"
              className="bg-surface text-on-surface hover:bg-secondary-container hover:text-on-secondary-fixed px-10 py-4 rounded-full font-label-lg text-label-lg uppercase tracking-[0.12em] transition-colors duration-300 inline-flex items-center gap-space-sm"
            >
              <span>Start Shopping</span>

              <span className="material-symbols-outlined text-[18px]">
                arrow_forward
              </span>
            </Link>

          </div>
        </div>
      </section>

    </div>
  );
}
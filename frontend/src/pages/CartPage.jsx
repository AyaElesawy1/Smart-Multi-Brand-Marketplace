import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { useStore } from '../context/StoreContext';

import { Container, PageHeader, QuantityStepper, btnPrimary } from "../components/ui";

import { errMsg } from '../utils/api';

import {formatPrice,getDiscountedPrice,getPrimaryImage} from '../utils/format';


export const cartLineInfo = (item) => {
  const product = item.product;

  const unit = product
    ? getDiscountedPrice(product.price, product.discountPercentage)
    : item.priceAtAddition;

  return {
    product,
    unit,
    total: Number((unit * item.quantity).toFixed(2)),
    unavailable: !product || product.status !== 'active'
  };
};


export default function CartPage() {
  const {
    cart,
    fetchCart,
    updateCartItem,
    removeCartItem,
    clearCart,
    showToast
  } = useStore();

  const [busyId, setBusyId] = useState('');

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const items = cart?.items || [];

  const lines = items.map((item) => ({
    item,
    ...cartLineInfo(item)
  }));

  const subtotal = lines.reduce(
    (sum, l) => sum + (l.unavailable ? 0 : l.total),
    0
  );

  const hasUnavailable = lines.some((l) => l.unavailable);

  const changeQty = async (item, quantity) => {
    setBusyId(item._id);

    try {
      await updateCartItem(item._id, quantity);
    } catch (err) {
      showToast(errMsg(err), 'error');
    } finally {
      setBusyId('');
    }
  };

  const remove = async (item) => {
    setBusyId(item._id);

    try {
      await removeCartItem(item._id);
    } catch (err) {
      showToast(errMsg(err), 'error');
    } finally {
      setBusyId('');
    }
  };


  // Empty Cart
  if (items.length === 0) {
    return (
      <Container className="py-10 md:py-14">

        <div className="min-h-[360px] flex items-center justify-center bg-white border border-outline-variant/50 rounded-2xl px-6 py-12">

          <div className="max-w-md w-full text-center">

            <div className="w-16 h-16 mx-auto rounded-full bg-surface-container flex items-center justify-center">

              <span className="material-symbols-outlined text-3xl text-secondary">
                shopping_bag
              </span>

            </div>

            <h1 className="text-xl font-medium text-primary mt-6">
              Your shopping bag is empty
            </h1>

            <p className="text-sm text-on-surface-variant leading-relaxed mt-2">
              Discover pieces from eight partner brands and add your favourites to the bag.
            </p>

            <Link
              to="/products"
              className="inline-flex items-center justify-center gap-2 mt-7 px-7 py-3 rounded-full bg-primary text-on-primary text-xs uppercase tracking-wider font-medium hover:bg-primary-container transition-colors duration-300"
            >
              Start shopping

              <span className="material-symbols-outlined text-base">
                arrow_forward
              </span>
            </Link>

          </div>

        </div>

      </Container>
    );
  }


  return (
    <Container className="py-10 md:py-14">

      <PageHeader
        eyebrow="Shopping Bag"
        title={`Your bag (${items.reduce((n, i) => n + i.quantity, 0)})`}
      >

        <button
          type="button"
          className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant hover:text-error transition-colors"
          onClick={async () => {
            if (window.confirm('Remove all items from your bag?')) {
              await clearCart();
            }
          }}
        >
          Clear bag
        </button>

      </PageHeader>


      <div className="grid lg:grid-cols-[1fr_380px] gap-8 lg:gap-10">

        {/* Cart Items */}
        <ul className="divide-y divide-outline-variant/40 border-y border-outline-variant/40">

          {lines.map(({ item, product, unit, total, unavailable }) => (

            <li
              key={item._id}
              className={`
                flex gap-4 md:gap-6 py-6
                transition-opacity duration-300
                ${busyId === item._id ? 'opacity-60' : ''}
              `}
            >

              <Link
                to={product ? `/products/${product._id}` : '#'}
                className="w-24 md:w-28 aspect-[3/4] bg-surface-container rounded-xl shrink-0 overflow-hidden"
              >

                {product && (
                  <img
                    src={getPrimaryImage(product)}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                )}

              </Link>


              <div className="flex-1 min-w-0 flex flex-col">

                <div className="flex justify-between gap-4">

                  <div className="min-w-0">

                    <p className="font-label-md text-label-md uppercase tracking-[0.14em] text-secondary">
                      {product?.brand?.name}
                    </p>

                    <Link
                      to={product ? `/products/${product._id}` : '#'}
                      className="font-title-md text-title-md text-primary hover:text-secondary line-clamp-2 transition-colors"
                    >
                      {product?.name || 'Unavailable product'}
                    </Link>

                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                      {[
                        item.selectedColor,
                        item.selectedSize && `Size ${item.selectedSize}`
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>

                  </div>

                  <p className="font-title-md text-title-md text-primary shrink-0">
                    {formatPrice(total)}
                  </p>

                </div>


                {unavailable && (
                  <p className="font-body-sm text-body-sm text-error mt-2">
                    This item is no longer available. Please remove it to continue.
                  </p>
                )}


                <div className="mt-auto pt-4 flex items-center justify-between gap-3">

                  <QuantityStepper
                    value={item.quantity}
                    disabled={busyId === item._id || unavailable}
                    onChange={(q) => changeQty(item, q)}
                  />

                  <div className="flex items-center gap-4">

                    <span className="font-body-sm text-body-sm text-outline hidden sm:inline">
                      {formatPrice(unit)} each
                    </span>

                    <button
                      type="button"
                      onClick={() => remove(item)}
                      className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant hover:text-error transition-colors"
                    >
                      Remove
                    </button>

                  </div>

                </div>

              </div>

            </li>

          ))}

        </ul>


        {/* Order Summary */}
        <aside className="bg-surface-container-low rounded-2xl p-6 self-start lg:sticky lg:top-24">

          <h2 className="font-headline-sm text-headline-sm text-primary mb-5">
            Order summary
          </h2>

          <dl className="space-y-3 font-body-md text-body-md">

            <div className="flex justify-between">
              <dt className="text-on-surface-variant">Subtotal</dt>
              <dd>{formatPrice(subtotal)}</dd>
            </div>

            <div className="flex justify-between">
              <dt className="text-on-surface-variant">Shipping</dt>
              <dd>Free</dd>
            </div>

            <div className="flex justify-between pt-3 border-t border-outline-variant/50 font-title-md text-title-md text-primary">
              <dt>Total</dt>
              <dd>{formatPrice(subtotal)}</dd>
            </div>

          </dl>


          <p className="font-body-sm text-body-sm text-on-surface-variant mt-3">
            Have a promo code? Apply it at checkout.
          </p>


          {hasUnavailable ? (

            <button
              type="button"
              disabled
              className={`${btnPrimary} w-full mt-6 rounded-full`}
            >
              Remove unavailable items
            </button>

          ) : (

            <Link
              to="/checkout"
              className={`${btnPrimary} w-full mt-6 rounded-full`}
            >
              Proceed to checkout
            </Link>

          )}


          <Link
            to="/products"
            className="flex items-center justify-center gap-2 mt-4 font-label-md text-label-md uppercase tracking-wider text-on-surface-variant hover:text-primary transition-colors"
          >
            Continue shopping
          </Link>

        </aside>

      </div>

    </Container>
  );
}
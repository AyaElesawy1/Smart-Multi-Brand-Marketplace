import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';

import api from '../api/client';
import { useAuth } from '../src/context/AuthContext';
import { useStore } from '../context/StoreContext';

import {Container,PageHeader,ErrorBox,btnPrimary,btnOutline,inputCls,labelCls} from '../src/components/ui';

import {errMsg,GOVERNORATES,isValidEgyptianPhone,sanitizePhoneInput} from '../utils/api';

import {formatPrice,getPrimaryImage} from '../utils/format';

import { cartLineInfo } from './CartPage';

const EMPTY_ADDRESS = {
  fullName: '',
  phone: '',
  street: '',
  city: '',
  governorate: 'Cairo',
  postalCode: ''
};

export default function CheckoutPage() {
  const navigate = useNavigate();

  const { user, refreshUser } = useAuth();
  const { cart, fetchCart, showToast } = useStore();

  const addresses = user?.addresses || [];
  const defaultAddress =
    addresses.find((a) => a.isDefault) || addresses[0];

  const [addressId, setAddressId] = useState(
    defaultAddress?._id || 'new'
  );

  const [form, setForm] = useState({
    ...EMPTY_ADDRESS,
    fullName: user?.name || '',
    phone: user?.phone || ''
  });

  const [saveAddress, setSaveAddress] = useState(true);

  // Cash on Delivery is the only available payment method.
  const payment = 'cash_on_delivery';

  const [couponInput, setCouponInput] = useState('');
  const [coupon, setCoupon] = useState(null);
  const [couponMsg, setCouponMsg] = useState('');
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  const [error, setError] = useState('');
  const [placing, setPlacing] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    fetchCart().finally(() => setReady(true));
  }, [fetchCart]);

  const items = cart?.items || [];

  const lines = items.map((item) => ({
    item,
    ...cartLineInfo(item)
  }));

  const subtotal = Number(
    lines.reduce(
      (sum, line) => sum + (line.unavailable ? 0 : line.total),
      0
    ).toFixed(2)
  );

  const discount = coupon
    ? Math.min(coupon.discount, subtotal)
    : 0;

  const total = Math.max(
    0,
    Number((subtotal - discount).toFixed(2))
  );

  if (ready && items.length === 0) {
    return <Navigate to="/cart" replace />;
  }

  const set = (key) => (e) => {
    setForm({
      ...form,
      [key]: e.target.value
    });
  };

  // Apply Coupon
  const applyCoupon = async () => {
    const code = couponInput.trim();

    if (!code) return;

    setCheckingCoupon(true);
    setCouponMsg('');

    try {
      const { data } = await api.post('/coupons/validate', {
        code
      });

      setCoupon({
        code: data.couponCode,
        discount: Number(data.discount),
        eligibleSubtotal: Number(data.eligibleSubtotal)
      });

      setCouponInput(data.couponCode);

      setCouponMsg(
        `Code ${data.couponCode} applied successfully. Discount applies to eligible brand items only.`
      );

    } catch (err) {
      setCoupon(null);

      setCouponMsg(
        errMsg(err, 'Invalid coupon code.')
      );

    } finally {
      setCheckingCoupon(false);
    }
  };

  // Remove Coupon
  const removeCoupon = () => {
    setCoupon(null);
    setCouponMsg('');
    setCouponInput('');
  };

  // Place Order
  const placeOrder = async (e) => {
    e.preventDefault();
    setError('');

    let shippingAddress;

    if (addressId !== 'new') {
      const address = addresses.find(
        (item) => item._id === addressId
      );

      shippingAddress = address && {
        fullName: address.fullName,
        phone: address.phone,
        street: address.street,
        city: address.city,
        governorate: address.governorate,
        postalCode: address.postalCode || ''
      };

    } else {
      shippingAddress = {
        ...form,
        postalCode: form.postalCode.trim()
      };
    }

    const required = [
      'fullName',
      'phone',
      'street',
      'city',
      'governorate'
    ];

    if (
      !shippingAddress ||
      required.some(
        (field) =>
          !String(shippingAddress[field] || '').trim()
      )
    ) {
      return setError(
        'Please complete your delivery address.'
      );
    }

    if (!isValidEgyptianPhone(shippingAddress.phone)) {
      return setError(
        'Enter a valid Egyptian mobile number (11 digits, starting with 010, 011, 012 or 015).'
      );
    }

    setPlacing(true);

    try {
      const { data } = await api.post('/orders', {
        shippingAddress,
        paymentMethod: payment,
        ...(coupon ? { couponCode: coupon.code } : {})
      });

      if (addressId === 'new' && saveAddress) {
        try {
          await api.post('/users/addresses', {
            ...shippingAddress,
            isDefault: addresses.length === 0
          });

          refreshUser();

        } catch {
          // The order is already placed.
          // Saving the address is optional.
        }
      }

      await fetchCart();

      showToast(
        'Your order has been placed.',
        'success'
      );

      navigate(
        `/orders/${data.order._id}`,
        {
          replace: true,
          state: { placed: true }
        }
      );

    } catch (err) {
      setError(
        errMsg(err, 'We could not place your order.')
      );

      fetchCart();

    } finally {
      setPlacing(false);
    }
  };

  return (
    <Container className="py-10 md:py-14">

      <PageHeader
        eyebrow="Checkout"
        title="Complete your order"
      >
        <Link
          to="/cart"
          className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant hover:text-primary transition-colors"
        >
          ← Back to bag
        </Link>
      </PageHeader>

      <form
        onSubmit={placeOrder}
        className="grid lg:grid-cols-[1fr_400px] gap-10"
      >

        <div className="space-y-10">

          <ErrorBox message={error} />

          {/* Delivery Address */}
          <section>

            <h2 className="font-headline-sm text-headline-sm text-primary mb-4">
              1. Delivery address
            </h2>

            <div className="space-y-3">

              {addresses.map((address) => (
                <label
                  key={address._id}
                  className={`
                    flex gap-3 p-4
                    border rounded-2xl
                    cursor-pointer
                    transition-all duration-200
                    ${
                      addressId === address._id
                        ? 'border-primary bg-surface-container-low'
                        : 'border-outline-variant hover:border-primary/50'
                    }
                  `}
                >

                  <input
                    type="radio"
                    name="address"
                    checked={addressId === address._id}
                    onChange={() => setAddressId(address._id)}
                    className="mt-1 accent-primary"
                  />

                  <span className="font-body-md text-body-md">

                    <span className="block font-medium text-primary">
                      {address.fullName}

                      {address.isDefault && (
                        <em className="ml-2 not-italic font-label-sm text-label-sm uppercase text-secondary">
                          Default
                        </em>
                      )}
                    </span>

                    {address.street}, {address.city},{' '}
                    {address.governorate}

                    {address.postalCode
                      ? ` ${address.postalCode}`
                      : ''}

                    <span className="block text-on-surface-variant">
                      {address.phone}
                    </span>

                  </span>

                </label>
              ))}

              <label
                className={`
                  flex gap-3 p-4
                  border rounded-2xl
                  cursor-pointer
                  transition-all duration-200
                  ${
                    addressId === 'new'
                      ? 'border-primary bg-surface-container-low'
                      : 'border-outline-variant hover:border-primary/50'
                  }
                `}
              >

                <input
                  type="radio"
                  name="address"
                  checked={addressId === 'new'}
                  onChange={() => setAddressId('new')}
                  className="mt-1 accent-primary"
                />

                <span className="font-body-md text-body-md font-medium text-primary">
                  Use a new address
                </span>

              </label>

            </div>

            {addressId === 'new' && (

              <div className="grid sm:grid-cols-2 gap-4 mt-5">

                <div>
                  <label className={labelCls}>
                    Full name
                  </label>

                  <input
                    className={`${inputCls} rounded-xl`}
                    value={form.fullName}
                    onChange={set('fullName')}
                    required
                  />
                </div>

                <div>
                  <label className={labelCls}>
                    Phone
                  </label>

                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={11}
                    pattern="01[0125][0-9]{8}"
                    title="Enter an 11-digit Egyptian mobile number starting with 010, 011, 012 or 015."
                    className={`${inputCls} rounded-xl`}
                    value={form.phone}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        phone: sanitizePhoneInput(e.target.value)
                      })
                    }
                    required
                  />
                </div>

                <div className="sm:col-span-2">

                  <label className={labelCls}>
                    Street address
                  </label>

                  <input
                    className={`${inputCls} rounded-xl`}
                    value={form.street}
                    onChange={set('street')}
                    required
                  />

                </div>

                <div>

                  <label className={labelCls}>
                    City
                  </label>

                  <input
                    className={`${inputCls} rounded-xl`}
                    value={form.city}
                    onChange={set('city')}
                    required
                  />

                </div>

                <div>

                  <label className={labelCls}>
                    Governorate
                  </label>

                  <select
                    className={`${inputCls} rounded-xl`}
                    value={form.governorate}
                    onChange={set('governorate')}
                  >
                    {GOVERNORATES.map((governorate) => (
                      <option key={governorate}>
                        {governorate}
                      </option>
                    ))}
                  </select>

                </div>

                <div>

                  <label className={labelCls}>
                    Postal code (optional)
                  </label>

                  <input
                    className={`${inputCls} rounded-xl`}
                    value={form.postalCode}
                    onChange={set('postalCode')}
                  />

                </div>

                <label className="flex items-center gap-2 font-body-md text-body-md self-end pb-2">

                  <input
                    type="checkbox"
                    checked={saveAddress}
                    onChange={(e) =>
                      setSaveAddress(e.target.checked)
                    }
                    className="accent-primary"
                  />

                  Save this address

                </label>

              </div>

            )}

          </section>

          {/* Payment Method */}
          <section>

            <h2 className="font-headline-sm text-headline-sm text-primary mb-4">
              2. Payment method
            </h2>

            <div className="space-y-3">

              <div className="flex items-center gap-4 p-5 border border-primary bg-surface-container-low rounded-2xl">

                <div className="w-11 h-11 rounded-full bg-white flex items-center justify-center shrink-0">

                  <span className="material-symbols-outlined text-primary text-2xl">
                    payments
                  </span>

                </div>

                <div className="flex-1">

                  <p className="font-body-md text-body-md font-medium text-primary">
                    Cash on Delivery
                  </p>

                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                    Pay when your order arrives.
                  </p>

                </div>

                <span className="material-symbols-outlined text-primary">
                  check_circle
                </span>

              </div>

            </div>

          </section>

        </div>

        {/* Order Summary */}
        <aside className="bg-surface-container-low p-6 rounded-2xl self-start lg:sticky lg:top-24">

          <h2 className="font-headline-sm text-headline-sm text-primary mb-5">
            Order summary
          </h2>

          <ul className="divide-y divide-outline-variant/40 mb-5 max-h-72 overflow-y-auto no-scrollbar">

            {lines.map(({ item, product, total: lineTotal }) => (

              <li
                key={item._id}
                className="flex gap-3 py-3"
              >

                <div className="w-14 aspect-[3/4] bg-surface-container shrink-0 overflow-hidden rounded-lg">

                  {product && (
                    <img
                      src={getPrimaryImage(product)}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  )}

                </div>

                <div className="flex-1 min-w-0 font-body-sm text-body-sm">

                  <p className="text-primary line-clamp-1 font-medium">
                    {product?.name}
                  </p>

                  <p className="text-on-surface-variant">
                    {[
                      item.selectedColor,
                      item.selectedSize
                    ].filter(Boolean).join(' · ')}
                    {' × '}
                    {item.quantity}
                  </p>

                </div>

                <span className="font-body-md text-body-md">
                  {formatPrice(lineTotal)}
                </span>

              </li>

            ))}

          </ul>

          {/* Coupon */}
          <div className="mb-5">

            <label
              className={labelCls}
              htmlFor="coupon"
            >
              Promo code
            </label>

            {coupon ? (

              <div className="flex items-center justify-between bg-secondary-container text-on-secondary-container px-3 py-2.5 rounded-xl">

                <span className="font-label-lg text-label-lg uppercase">
                  {coupon.code}
                </span>

                <button
                  type="button"
                  onClick={removeCoupon}
                  className="underline font-body-sm text-body-sm"
                >
                  Remove
                </button>

              </div>

            ) : (

              <div className="flex gap-2">

                <input
                  id="coupon"
                  className={`${inputCls} rounded-xl min-w-0`}
                  value={couponInput}
                  onChange={(e) =>
                    setCouponInput(e.target.value)
                  }
                  placeholder="Enter code"
                />

                <button
                  type="button"
                  onClick={applyCoupon}
                  disabled={
                    checkingCoupon || !couponInput.trim()
                  }
                  className={`${btnOutline} rounded-full shrink-0`}
                >
                  {checkingCoupon ? '...' : 'Apply'}
                </button>

              </div>

            )}

            {couponMsg && (

              <p
                className={`font-body-sm text-body-sm mt-2 ${
                  coupon
                    ? 'text-secondary'
                    : 'text-error'
                }`}
              >
                {couponMsg}
              </p>

            )}

          </div>

          {/* Price Details */}
          <dl className="space-y-3 font-body-md text-body-md">

            <div className="flex justify-between">

              <dt className="text-on-surface-variant">
                Subtotal
              </dt>

              <dd>{formatPrice(subtotal)}</dd>

            </div>

            {discount > 0 && (

              <div className="flex justify-between text-secondary">

                <dt>Discount</dt>

                <dd>-{formatPrice(discount)}</dd>

              </div>

            )}

            <div className="flex justify-between">

              <dt className="text-on-surface-variant">
                Shipping
              </dt>

              <dd>Free</dd>

            </div>

            <div className="flex justify-between pt-3 border-t border-outline-variant/50 font-title-md text-title-md text-primary">

              <dt>Total</dt>

              <dd>{formatPrice(total)}</dd>

            </div>

          </dl>

          <button
            type="submit"
            disabled={placing}
            className={`${btnPrimary} w-full mt-6 rounded-full`}
          >
            {placing
              ? 'Placing order...'
              : 'Place order'}
          </button>

          <p className="text-center text-xs text-on-surface-variant mt-3">
            Secure checkout · Pay on delivery
          </p>

        </aside>

      </form>

    </Container>
  );
}
import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import api from '../api/client';
import { useStore } from '../context/StoreContext';
import { Container, Spinner, ErrorBox, StatusBadge, btnOutline, btnPrimary } from "../components/ui";
import { errMsg, PAYMENT_LABELS } from '../utils/api';
import { formatDate, formatPrice } from '../utils/format';

const STEPS = [
  { key: 'pending', label: 'Order Placed' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
];

export default function OrderDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const { showToast } = useStore();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [confirmingDelivery, setConfirmingDelivery] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get(`/orders/${id}`);

      setOrder(data.order);
      setError('');
    } catch (err) {
      setError(
        err?.response?.status === 404
          ? 'Order not found.'
          : errMsg(err)
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  // Cancel order
  const cancel = async () => {
    if (
      !window.confirm(
        'Cancel this order? Reserved items will be released.'
      )
    ) {
      return;
    }

    setCancelling(true);

    try {
      await api.patch(`/orders/${id}/cancel`);

      showToast('Order cancelled.');
      await load();
    } catch (err) {
      showToast(errMsg(err), 'error');
    } finally {
      setCancelling(false);
    }
  };

  // Confirm delivery
  const confirmDelivery = async () => {
    if (
      !window.confirm(
        'Confirm that you have received all items in this order?'
      )
    ) {
      return;
    }

    setConfirmingDelivery(true);

    try {
      await api.patch(`/orders/${id}/confirm-delivery`);

      showToast('Delivery confirmed successfully.');
      await load();
    } catch (err) {
      showToast(errMsg(err), 'error');
    } finally {
      setConfirmingDelivery(false);
    }
  };

  if (loading) return <Spinner />;

  if (error || !order) {
    return (
      <Container className="py-16 max-w-xl text-center">
        <ErrorBox message={error} />

        <Link to="/orders" className={`${btnPrimary} mt-6`}>
          Back to my orders
        </Link>
      </Container>
    );
  }

  // Order status
  const cancelled = order.orderStatus === 'cancelled';
  const delivered = order.orderStatus === 'delivered';

  // Ignore cancelled brands when checking delivery readiness
  const activeVendorOrders = Array.isArray(order.vendorOrders)
    ? order.vendorOrders.filter(
        (vendorOrder) => vendorOrder.status !== 'cancelled'
      )
    : [];

  // Every active brand must confirm shipment
  const allBrandsShipped =
    activeVendorOrders.length > 0 &&
    activeVendorOrders.every(
      (vendorOrder) =>
        vendorOrder.status === 'shipped' ||
        vendorOrder.status === 'delivered'
    );

  const canConfirmDelivery =
    !cancelled &&
    !delivered &&
    allBrandsShipped;

  const a = order.shippingAddress || {};

  const canCancel = ['pending', 'confirmed'].includes(
    order.orderStatus
  );

  return (
    <Container className="py-10 md:py-14 max-w-5xl">

      {location.state?.placed && (
        <div className="bg-secondary-container text-on-secondary-container px-5 py-4 mb-8 flex items-center gap-3">
          <span className="material-symbols-outlined">
            verified
          </span>

          <p className="font-body-md text-body-md">
            Thank you! Your order has been placed and the brands have been notified.
          </p>
        </div>
      )}

      <Link
        to="/orders"
        className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant hover:text-primary"
      >
        ← All orders
      </Link>

      {/* Order Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 mt-3 mb-8 pb-6 border-b border-outline-variant/40">

        <div>
          <p className="font-label-md text-label-md uppercase tracking-[0.18em] text-secondary mb-1">
            Order
          </p>

          <h1 className="font-headline-md text-headline-md text-primary">
            {order.orderNumber}
          </h1>

          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            Placed {formatDate(order.createdAt)}
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <StatusBadge status={order.orderStatus} />

          {/* Confirm Delivery */}
          {canConfirmDelivery && (
            <button
              type="button"
              onClick={confirmDelivery}
              disabled={confirmingDelivery}
              className={btnPrimary}
            >
              {confirmingDelivery
                ? 'Confirming...'
                : 'Confirm delivery'}
            </button>
          )}

          {/* Cancel Order */}
          {canCancel && (
            <button
              type="button"
              onClick={cancel}
              disabled={cancelling}
              className={btnOutline}
            >
              {cancelling
                ? 'Cancelling...'
                : 'Cancel order'}
            </button>
          )}
        </div>
      </div>

      {/* Order Progress */}
      {cancelled ? (
        <p className="bg-error-container text-on-error-container px-5 py-4 mb-8 font-body-md text-body-md">
          This order was cancelled.
        </p>
      ) : (
        <>
          {delivered && (
            <p className="bg-secondary-container text-on-secondary-container px-5 py-4 mb-6 font-body-md text-body-md">
              You confirmed that this order has been delivered.
            </p>
          )}

          <ol className="grid grid-cols-3 gap-3 mb-10">
            {STEPS.map((step, index) => {
              const active =
                index === 0 ||
                (index === 1 && (allBrandsShipped || delivered)) ||
                (index === 2 && delivered);

              return (
                <li
                  key={step.key}
                  className="flex flex-col gap-2"
                >
                  <span
                    className={`h-1 ${
                      active
                        ? 'bg-secondary'
                        : 'bg-surface-container-high'
                    }`}
                  />

                  <span
                    className={`font-label-md text-label-md uppercase tracking-wider ${
                      active
                        ? 'text-primary'
                        : 'text-outline'
                    }`}
                  >
                    {step.label}
                  </span>
                </li>
              );
            })}
          </ol>
        </>
      )}

      <div className="grid lg:grid-cols-[1fr_340px] gap-10">

        {/* Vendor Orders */}
        <div className="space-y-8">
          {order.vendorOrders.map((vo) => (
            <section
              key={vo._id}
              className="border border-outline-variant/60"
            >
              <header className="flex items-center justify-between gap-3 px-5 py-3 bg-surface-container-low">
                <p className="font-label-lg text-label-lg uppercase tracking-[0.14em] text-primary">
                  {vo.brand?.name || 'Brand'}
                </p>

                <StatusBadge status={vo.status} />
              </header>

              <ul className="divide-y divide-outline-variant/40">
                {vo.items.map((item) => {
                  const originalSubtotal =
                    Number(item.subtotal) || 0;

                  const couponDiscount =
                    Number(item.couponDiscount) || 0;

                  const finalSubtotal =
                    item.finalSubtotal !== undefined &&
                    item.finalSubtotal !== null
                      ? Number(item.finalSubtotal)
                      : Math.max(
                          0,
                          originalSubtotal - couponDiscount
                        );

                  return (
                    <li
                      key={item._id}
                      className="flex gap-4 p-5"
                    >
                      <div className="w-16 aspect-[3/4] bg-surface-container shrink-0 overflow-hidden">
                        {item.productImage && (
                          <img
                            src={item.productImage}
                            alt={item.productName || ''}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        {item.product?._id ? (
                          <Link
                            to={`/products/${item.product._id}`}
                            className="font-title-md text-title-md text-primary hover:text-secondary line-clamp-2"
                          >
                            {item.productName}
                          </Link>
                        ) : (
                          <p className="font-title-md text-title-md text-primary">
                            {item.productName}
                          </p>
                        )}

                        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                          {[
                            item.color,
                            item.size && `Size ${item.size}`
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                          {' · '}Qty {item.quantity}
                        </p>

                        <div className="mt-3 space-y-1">
                          <div className="flex justify-between gap-3">
                            <span className="font-body-sm text-body-sm text-on-surface-variant">
                              Original subtotal
                            </span>

                            <span
                              className={`font-body-sm text-body-sm ${
                                couponDiscount > 0
                                  ? 'line-through text-on-surface-variant'
                                  : 'text-primary'
                              }`}
                            >
                              {formatPrice(originalSubtotal)}
                            </span>
                          </div>

                          {couponDiscount > 0 && (
                            <>
                              <div className="flex justify-between gap-3">
                                <span className="font-body-sm text-secondary">
                                  Coupon discount
                                </span>

                                <span className="font-body-sm text-body-sm text-secondary">
                                  - {formatPrice(couponDiscount)}
                                </span>
                              </div>

                              <div className="flex justify-between gap-3 pt-1">
                                <span className="font-label-lg text-label-lg text-primary">
                                  Final subtotal
                                </span>

                                <span className="font-title-md text-title-md text-primary">
                                  {formatPrice(finalSubtotal)}
                                </span>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>

        {/* Order Summary */}
        <aside className="space-y-6 self-start">

          <div className="bg-surface-container-low p-6">
            <h2 className="font-label-lg text-label-lg uppercase tracking-wider text-primary mb-4">
              Summary
            </h2>

            <dl className="space-y-2.5 font-body-md text-body-md">

              <div className="flex justify-between">
                <dt className="text-on-surface-variant">
                  Subtotal
                </dt>

                <dd>{formatPrice(order.subtotal)}</dd>
              </div>

              {order.discount > 0 && (
                <div className="flex justify-between text-secondary">
                  <dt>Coupon discount</dt>
                  <dd>-{formatPrice(order.discount)}</dd>
                </div>
              )}

              <div className="flex justify-between">
                <dt className="text-on-surface-variant">
                  Shipping
                </dt>

                <dd>
                  {order.shippingFee > 0
                    ? formatPrice(order.shippingFee)
                    : 'Free'}
                </dd>
              </div>

              <div className="flex justify-between pt-3 border-t border-outline-variant/50 font-title-md text-title-md text-primary">
                <dt>Total</dt>
                <dd>{formatPrice(order.totalAmount)}</dd>
              </div>

            </dl>
          </div>

          {/* Delivery Address */}
          <div className="bg-surface-container-low p-6 font-body-md text-body-md">
            <h2 className="font-label-lg text-label-lg uppercase tracking-wider text-primary mb-3">
              Delivery to
            </h2>

            <p className="text-primary font-medium">
              {a.fullName}
            </p>

            <p className="text-on-surface-variant">
              {a.street}
            </p>

            <p className="text-on-surface-variant">
              {a.city}, {a.governorate} {a.postalCode}
            </p>

            <p className="text-on-surface-variant">
              {a.phone}
            </p>
          </div>

          {/* Payment */}
          <div className="bg-surface-container-low p-6 font-body-md text-body-md">
            <h2 className="font-label-lg text-label-lg uppercase tracking-wider text-primary mb-3">
              Payment
            </h2>

            <p className="text-on-surface-variant">
              {PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod}
            </p>

            <p className="capitalize text-on-surface-variant">
              Status: {order.paymentStatus}
            </p>
          </div>

        </aside>
      </div>
    </Container>
  );
}
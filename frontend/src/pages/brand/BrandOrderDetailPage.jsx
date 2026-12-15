import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../api/client';
import { useStore } from '../../context/StoreContext';
import {
  Spinner,
  ErrorBox,
  StatusBadge,
  btnPrimary,
} from '../../components/ui';
import { errMsg, PAYMENT_LABELS } from '../../utils/api';
import { formatDate, formatPrice } from '../../utils/format';

export default function BrandOrderDetailPage() {
  const { orderId } = useParams();
  const { showToast } = useStore();

  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get(
        `/brand-portal/orders/${orderId}`
      );

      setOrder(data.order);
      setError('');
    } catch (err) {
      setError(errMsg(err));
    }
  }, [orderId]);

  useEffect(() => {
    load();
  }, [load]);

  const confirm = async () => {
    if (order?.brandViewStatus !== 'awaiting_handover') {
      showToast('This order cannot be confirmed for handover.', 'error');
      return;
    }

    if (
      !window.confirm(
        'Confirm that your items for this order have been handed over?'
      )
    ) {
      return;
    }

    setBusy(true);

    try {
      const { data } = await api.patch(
        `/brand-portal/orders/${orderId}/handover`
      );

      showToast(data.message, 'success');

      if (data.order) {
        setOrder(data.order);
      } else {
        await load();
      }
    } catch (err) {
      showToast(errMsg(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  if (error) {
    return <ErrorBox message={error} onRetry={load} />;
  }

  if (!order) {
    return <Spinner />;
  }

  const brandSubtotal = Number(order.brandSubtotal) || 0;
  const brandDiscount = Number(order.brandDiscount) || 0;

  const brandTotal =
    order.brandTotal !== undefined &&
    order.brandTotal !== null
      ? Number(order.brandTotal)
      : Math.max(0, brandSubtotal - brandDiscount);

  const canConfirmHandover =
    order.brandViewStatus === 'awaiting_handover';

  const isWaitingForOtherBrands =
    order.brandViewStatus === 'waiting_other_brands';

  const isDelivered = order.brandViewStatus === 'delivered';
  const isCancelled = order.brandViewStatus === 'cancelled';

  const cardCls =
    'bg-surface-container-lowest border border-outline-variant/40 rounded-xl shadow-sm overflow-hidden';

  return (
    <div className="max-w-5xl">
      {/* Back to Orders */}
      <Link
        to="/brand/orders"
        className="inline-flex items-center gap-2 font-label-md text-label-md uppercase tracking-wider text-on-surface-variant hover:text-primary transition-colors"
      >
        <span className="material-symbols-outlined text-lg">
          arrow_back
        </span>
        Orders
      </Link>

      {/* Order Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mt-5 mb-8 pb-6 border-b border-outline-variant/40">
        <div>
          <h1 className="font-headline-md text-headline-md text-primary">
            {order.orderNumber}
          </h1>

          <p className="font-body-sm text-body-sm text-on-surface-variant mt-2">
            Placed {formatDate(order.createdAt)}
          </p>
        </div>

        <StatusBadge status={order.brandViewStatus} />
      </div>

      {/* Order Information */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <div className={`${cardCls} p-5`}>
          <div className="flex items-center gap-3 mb-4">
            <span className="w-10 h-10 rounded-full bg-secondary-container/50 flex items-center justify-center">
              <span className="material-symbols-outlined text-primary">
                location_on
              </span>
            </span>

            <h2 className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
              Destination
            </h2>
          </div>

          <p className="font-title-md text-title-md text-primary">
            {order.shippingDestination?.fullName}
          </p>

          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            {order.shippingDestination?.city},{' '}
            {order.shippingDestination?.governorate}
          </p>
        </div>

        <div className={`${cardCls} p-5`}>
          <div className="flex items-center gap-3 mb-4">
            <span className="w-10 h-10 rounded-full bg-secondary-container/50 flex items-center justify-center">
              <span className="material-symbols-outlined text-primary">
                payments
              </span>
            </span>

            <h2 className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
              Payment
            </h2>
          </div>

          <p className="font-title-md text-title-md text-primary">
            {PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod}
          </p>

          <p className="font-body-md text-body-md text-on-surface-variant capitalize mt-1">
            {order.paymentStatus}
          </p>
        </div>

        <div className={`${cardCls} p-5 sm:col-span-2 lg:col-span-1`}>
          <div className="flex items-center gap-3 mb-4">
            <span className="w-10 h-10 rounded-full bg-secondary-container/50 flex items-center justify-center">
              <span className="material-symbols-outlined text-primary">
                inventory_2
              </span>
            </span>

            <h2 className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
              Brand handover
            </h2>
          </div>

          <p className="font-title-md text-title-md text-primary">
            {order.confirmedBrandsCount ?? 0} of{' '}
            {order.totalBrandsCount ?? 0} brands confirmed
          </p>
        </div>
      </div>

      {/* Products */}
      <div className={`${cardCls} mb-8`}>
        <div className="px-5 py-5 border-b border-outline-variant/40 flex items-center justify-between">
          <div>
            <h2 className="font-headline-sm text-headline-sm text-primary">
              Your products
            </h2>

            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
              {order.items.length} item{order.items.length !== 1 ? 's' : ''} in
              this order
            </p>
          </div>

          <span className="material-symbols-outlined text-2xl text-on-surface-variant">
            shopping_bag
          </span>
        </div>

        <ul className="divide-y divide-outline-variant/40">
          {order.items.map((item) => {
            const originalSubtotal = Number(item.subtotal) || 0;
            const couponDiscount = Number(item.couponDiscount) || 0;

            const finalSubtotal =
              item.finalSubtotal !== undefined &&
              item.finalSubtotal !== null
                ? Number(item.finalSubtotal)
                : Math.max(0, originalSubtotal - couponDiscount);

            return (
              <li
                key={item._id}
                className="flex flex-col sm:flex-row gap-4 p-5 hover:bg-surface-container-low/40 transition-colors"
              >
                <div className="w-24 sm:w-20 aspect-[3/4] bg-surface-container rounded-lg shrink-0 overflow-hidden">
                  {item.productImage && (
                    <img
                      src={item.productImage}
                      alt={item.productName}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-title-md text-title-md text-primary">
                    {item.productName}
                  </p>

                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-2">
                    {[
                      item.color,
                      item.size && `Size ${item.size}`,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                    {' · '}Qty {item.quantity}
                  </p>

                  <div className="mt-4 space-y-2">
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
                          <span className="font-body-sm text-body-sm text-emerald-700">
                            Coupon discount
                          </span>

                          <span className="font-body-sm text-body-sm text-emerald-700">
                            - {formatPrice(couponDiscount)}
                          </span>
                        </div>

                        <div className="flex justify-between items-center gap-3 pt-2 border-t border-outline-variant/30">
                          <span className="font-label-md text-label-md text-primary">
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

        {/* Order Summary */}
        <div className="p-5 sm:p-6 bg-surface-container-low border-t border-outline-variant/40">
          <h3 className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant mb-4">
            Order summary
          </h3>

          <div className="space-y-3">
            <div className="flex justify-between gap-4 font-body-md text-body-md text-on-surface-variant">
              <span>Your subtotal</span>
              <span>{formatPrice(brandSubtotal)}</span>
            </div>

            {brandDiscount > 0 && (
              <div className="flex justify-between gap-4 font-body-md text-body-md text-emerald-700">
                <span>Coupon discount</span>
                <span>- {formatPrice(brandDiscount)}</span>
              </div>
            )}

            <div className="flex flex-wrap justify-between items-center gap-4 pt-4 border-t border-outline-variant/50">
              <span className="font-title-md text-title-md text-primary">
                Your total after discount
              </span>

              <span className="font-headline-sm text-headline-sm text-primary">
                {formatPrice(brandTotal)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Handover Actions */}
      {canConfirmHandover && (
        <button
          type="button"
          onClick={confirm}
          disabled={busy}
          className={`${btnPrimary} rounded-lg`}
        >
          <span className="material-symbols-outlined text-[18px]">
            task_alt
          </span>

          {busy ? 'Confirming...' : 'Confirm handover'}
        </button>
      )}

      {isWaitingForOtherBrands && (
        <div className="flex items-start gap-3 p-5 bg-surface-container-low border border-outline-variant/40 rounded-xl">
          <span className="material-symbols-outlined text-primary">
            schedule
          </span>

          <p className="font-body-md text-body-md text-on-surface-variant">
            You have confirmed your part. Waiting for the other brands in this
            order. The customer will be able to confirm delivery after all
            active brands have confirmed handover.
          </p>
        </div>
      )}

      {isDelivered && (
        <div className="flex items-start gap-3 p-5 bg-surface-container-low border border-outline-variant/40 rounded-xl">
          <span className="material-symbols-outlined text-emerald-700">
            check_circle
          </span>

          <p className="font-body-md text-body-md text-on-surface-variant">
            The customer has confirmed receiving this order. No further
            handover action is required.
          </p>
        </div>
      )}

      {isCancelled && (
        <div className="flex items-start gap-3 p-5 bg-surface-container-low border border-outline-variant/40 rounded-xl">
          <span className="material-symbols-outlined text-error">
            cancel
          </span>

          <p className="font-body-md text-body-md text-on-surface-variant">
            This order has been cancelled. No further handover action is
            available.
          </p>
        </div>
      )}
    </div>
  );
}
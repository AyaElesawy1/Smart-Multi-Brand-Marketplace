import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import api from '../api/client';

import { Container, PageHeader, Spinner, ErrorBox, EmptyState, StatusBadge } from "../components/ui";

import { errMsg } from '../utils/api';
import { formatDate, formatPrice } from '../utils/format';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);

    try {
      const { data } = await api.get('/orders');
      setOrders(data.orders || []);
      setError('');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <Container className="py-10 md:py-14 max-w-5xl">

      <PageHeader
        eyebrow="My Account"
        title="My orders"
        subtitle="Track every order and see what each brand has prepared."
      />

      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : orders.length === 0 ? (
        <EmptyState
          icon="receipt_long"
          title="No orders yet"
          text="When you place an order, it will appear here."
          actionLabel="Start shopping"
          actionTo="/products"
        />
      ) : (
        <ul className="space-y-4 md:space-y-5">

          {orders.map((order) => {
            const items = order.vendorOrders.flatMap(
              (vo) => vo.items
            );

            const count = items.reduce(
              (n, i) => n + i.quantity,
              0
            );

            return (
              <li key={order._id}>

                <Link
                  to={`/orders/${order._id}`}
                  className="
                    group block
                    rounded-2xl
                    border border-outline-variant/50
                    bg-surface-container-lowest
                    p-5 md:p-6
                    transition-all duration-300 ease-out
                    hover:border-primary/40
                    hover:shadow-md
                  "
                >

                  {/* Order Information */}

                  <div className="flex flex-wrap items-start justify-between gap-4 mb-6">

                    <div className="min-w-0">

                      <p className="
                        font-title-md text-title-md
                        text-primary
                        break-all
                        transition-colors duration-300
                        group-hover:text-primary/80
                      ">
                        {order.orderNumber}
                      </p>

                      <p className="
                        font-body-sm text-body-sm
                        text-on-surface-variant
                        mt-2
                      ">
                        Placed {formatDate(order.createdAt)}
                        <span className="mx-2">·</span>
                        {count} item{count === 1 ? '' : 's'}
                        <span className="mx-2">·</span>
                        {order.vendorOrders.length} brand
                        {order.vendorOrders.length === 1 ? '' : 's'}
                      </p>

                    </div>

                    <div className="shrink-0">
                      <StatusBadge status={order.orderStatus} />
                    </div>

                  </div>


                  {/* Order Products & Total */}

                  <div className="
                    flex flex-wrap
                    items-end justify-between
                    gap-5
                    pt-5
                    border-t border-outline-variant/30
                  ">

                    {/* Product Images */}

                    <div className="flex items-center min-w-0">

                      <div className="flex items-center -space-x-3">

                        {items.slice(0, 5).map((it, i) => (
                          <span
                            key={i}
                            className="
                              relative
                              w-12 h-16 md:w-14 md:h-[72px]
                              shrink-0
                              overflow-hidden
                              rounded-lg
                              border-2 border-surface-container-lowest
                              bg-surface-container
                              shadow-sm
                              transition-transform duration-300
                              group-hover:-translate-y-1
                            "
                            style={{ zIndex: 5 - i }}
                          >
                            {it.productImage && (
                              <img
                                src={it.productImage}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                            )}
                          </span>
                        ))}

                        {items.length > 5 && (
                          <span
                            className="
                              relative z-0
                              w-12 h-16 md:w-14 md:h-[72px]
                              shrink-0
                              rounded-lg
                              border-2 border-surface-container-lowest
                              bg-surface-container-high
                              flex items-center justify-center
                              font-label-md text-label-md
                              text-on-surface-variant
                            "
                          >
                            +{items.length - 5}
                          </span>
                        )}

                      </div>

                    </div>


                    {/* Total & Arrow */}

                    <div className="
                      flex items-center gap-4
                      ml-auto
                    ">

                      <div className="text-right">

                        <p className="
                          font-body-sm text-body-sm
                          text-on-surface-variant
                          mb-1
                        ">
                          Order total
                        </p>

                        <p className="
                          font-title-md text-title-md
                          text-primary
                          whitespace-nowrap
                        ">
                          {formatPrice(order.totalAmount)}
                        </p>

                      </div>

                      <span className="
                        material-symbols-outlined
                        text-on-surface-variant
                        text-xl
                        transition-all duration-300
                        group-hover:translate-x-1
                        group-hover:text-primary
                      ">
                        arrow_forward
                      </span>

                    </div>

                  </div>

                </Link>

              </li>
            );
          })}

        </ul>
      )}

    </Container>
  );
}
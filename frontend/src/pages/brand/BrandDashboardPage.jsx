import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { PageHeader, Spinner, ErrorBox, StatusBadge } from '../../components/ui';
import { errMsg } from '../../utils/api';
import { formatDate, formatPrice } from '../../utils/format';

export function StatCard({ icon, label, value, tone = 'bg-[#F8F5F0]' }) {
  return (
    <div
      className={`
        ${tone}
        group relative overflow-hidden
        border border-[#E7DED2]
        rounded-2xl p-5
        transition-all duration-300
        hover:-translate-y-1
        hover:shadow-[0_12px_30px_rgba(75,56,45,0.09)]
      `}
    >
      <div className="flex items-start justify-between">
        <div
          className="
            w-12 h-12 rounded-xl
            bg-[#EAE1D5]
            flex items-center justify-center
            transition-all duration-300
            group-hover:bg-[#DDD0BF]
          "
        >
          <span className="material-symbols-outlined text-[#795C43] text-[25px]">
            {icon}
          </span>
        </div>

        <span className="material-symbols-outlined text-[#C8B9A7] text-[20px] opacity-60">
          trending_up
        </span>
      </div>

      <p className="font-headline-md text-headline-md text-[#49382D] mt-6">
        {value}
      </p>

      <p className="font-label-md text-label-md uppercase tracking-[0.13em] text-[#897967] mt-2">
        {label}
      </p>

      <div className="absolute bottom-0 left-0 w-full h-[3px] bg-[#D9C8B5] scale-x-0 origin-left transition-transform duration-300 group-hover:scale-x-100" />
    </div>
  );
}

export function BrandOrdersTable({ orders, onConfirm, busyId }) {
  return (
    <div className="overflow-hidden border border-[#E7DED2] rounded-2xl bg-[#FCFAF7] shadow-[0_4px_20px_rgba(75,56,45,0.04)]">
      <div className="overflow-x-auto">
        <table className="w-full text-left font-body-md text-body-md">
          <thead>
            <tr className="bg-[#F1ECE5] border-b border-[#E7DED2]">
              <th className="px-5 py-4 font-label-md text-label-md uppercase tracking-wider text-[#725B46]">
                Order
              </th>

              <th className="px-5 py-4 font-label-md text-label-md uppercase tracking-wider text-[#725B46]">
                Date
              </th>

              <th className="px-5 py-4 font-label-md text-label-md uppercase tracking-wider text-[#725B46]">
                Destination
              </th>

              <th className="px-5 py-4 text-right font-label-md text-label-md uppercase tracking-wider text-[#725B46]">
                Your items
              </th>

              <th className="px-5 py-4 text-right font-label-md text-label-md uppercase tracking-wider text-[#725B46]">
                Subtotal
              </th>

              <th className="px-5 py-4 text-right font-label-md text-label-md uppercase tracking-wider text-[#725B46]">
                Coupon discount
              </th>

              <th className="px-5 py-4 text-right font-label-md text-label-md uppercase tracking-wider text-[#725B46]">
                Your total
              </th>

              <th className="px-5 py-4 font-label-md text-label-md uppercase tracking-wider text-[#725B46]">
                Status
              </th>

              {onConfirm && <th className="px-5 py-4" />}
            </tr>
          </thead>

          <tbody className="divide-y divide-[#EAE2D8]">
            {orders.map((o) => {
              const subtotal = Number(o.brandSubtotal) || 0;
              const discount = Number(o.brandDiscount) || 0;

              const total = Number.isFinite(Number(o.brandTotal))
                ? Number(o.brandTotal)
                : Math.max(0, subtotal - discount);

              return (
                <tr
                  key={o._id}
                  className="transition-colors duration-200 hover:bg-[#F7F3ED]"
                >
                  <td className="px-5 py-4">
                    <Link
                      to={`/brand/orders/${o._id}`}
                      className="font-semibold text-[#795C43] hover:text-[#49382D] transition-colors whitespace-nowrap"
                    >
                      {o.orderNumber}
                    </Link>
                  </td>

                  <td className="px-5 py-4 text-[#897967] whitespace-nowrap">
                    {formatDate(o.createdAt)}
                  </td>

                  <td className="px-5 py-4 text-[#897967] whitespace-nowrap">
                    {o.shippingDestination?.city},{' '}
                    {o.shippingDestination?.governorate}
                  </td>

                  <td className="px-5 py-4 text-right whitespace-nowrap text-[#49382D]">
                    {o.items.reduce((n, i) => n + i.quantity, 0)}
                  </td>

                  <td className="px-5 py-4 text-right whitespace-nowrap text-[#49382D]">
                    {formatPrice(subtotal)}
                  </td>

                  <td className="px-5 py-4 text-right whitespace-nowrap">
                    {discount > 0 ? (
                      <span className="text-[#647B5B] font-medium">
                        - {formatPrice(discount)}
                      </span>
                    ) : (
                      <span className="text-[#A99B8B]">—</span>
                    )}
                  </td>

                  <td className="px-5 py-4 text-right whitespace-nowrap">
                    <span className="font-semibold text-[#49382D]">
                      {formatPrice(total)}
                    </span>
                  </td>

                  <td className="px-5 py-4 whitespace-nowrap">
                    <StatusBadge status={o.brandViewStatus} />
                  </td>

                  {onConfirm && (
                    <td className="px-5 py-4 text-right">
                      {o.brandViewStatus === 'awaiting_handover' && (
                        <button
                          type="button"
                          disabled={busyId === o._id}
                          onClick={() => onConfirm(o)}
                          className="
                            inline-flex items-center justify-center
                            px-4 py-2 rounded-lg
                            border border-[#CDBBA7]
                            bg-[#F4EFE8]
                            font-label-md text-label-md
                            uppercase tracking-wider
                            text-[#72563E]
                            hover:bg-[#EAE0D3]
                            hover:border-[#BDA68E]
                            transition-all duration-200
                            disabled:opacity-50
                            whitespace-nowrap
                          "
                        >
                          {busyId === o._id
                            ? 'Confirming...'
                            : 'Confirm handover'}
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function BrandDashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await api.get('/brand-portal/dashboard');

      setData(res.data);
      setError('');
    } catch (err) {
      setError(errMsg(err));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (error) return <ErrorBox message={error} onRetry={load} />;
  if (!data) return <Spinner />;

  const { brand, stats, recentOrders } = data;

  return (
    <div className="font-body-md">
      <PageHeader
        title={brand.name}
        subtitle={brand.description}
      />

      {/* Dashboard Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-4 mb-10">
        <StatCard
          icon="inventory_2"
          label="Products"
          value={stats.totalProducts}
        />

        <StatCard
          icon="receipt_long"
          label="Total orders"
          value={stats.totalOrders}
          tone="bg-[#F5F1EA]"
        />

        <StatCard
          icon="pending_actions"
          label="Awaiting handover"
          value={stats.awaitingHandover}
          tone="bg-[#F1ECE4]"
        />

        <StatCard
          icon="task_alt"
          label="Handover confirmed"
          value={stats.confirmedHandover}
          tone="bg-[#F6F3ED]"
        />

        <StatCard
          icon="local_shipping"
          label="Delivered"
          value={stats.deliveredOrders ?? 0}
          tone="bg-[#F0F3EC]"
        />

        <StatCard
          icon="cancel"
          label="Cancelled"
          value={stats.cancelledOrders ?? 0}
          tone="bg-[#F5EEEB]"
        />
      </div>

      {/* Recent Orders Heading */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <p className="font-label-md text-label-md uppercase tracking-[0.16em] text-[#9A8875] mb-1">
            Order activity
          </p>

          <h2 className="font-headline-sm text-headline-sm text-[#49382D]">
            Recent orders
          </h2>
        </div>

        <Link
          to="/brand/orders"
          className="
            inline-flex items-center gap-2
            px-4 py-2.5 rounded-xl
            border border-[#DCCDBD]
            text-[#795C43]
            font-label-md text-label-md
            uppercase tracking-wider
            hover:bg-[#F1ECE5]
            hover:border-[#BDA990]
            transition-all duration-200
          "
        >
          View all

          <span className="material-symbols-outlined text-[18px]">
            arrow_forward
          </span>
        </Link>
      </div>

      {/* Orders Content */}
      {recentOrders.length === 0 ? (
        <div className="py-16 px-5 text-center border border-dashed border-[#DCCDBD] rounded-2xl bg-[#FCFAF7]">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#F0E9DF] flex items-center justify-center">
            <span className="material-symbols-outlined text-[#795C43] text-[30px]">
              shopping_bag
            </span>
          </div>

          <h3 className="font-headline-sm text-headline-sm text-[#49382D] mt-5">
            No orders yet
          </h3>

          <p className="font-body-md text-body-md text-[#897967] mt-2">
            Orders for your brand will appear here.
          </p>
        </div>
      ) : (
        <BrandOrdersTable orders={recentOrders} />
      )}
    </div>
  );
}
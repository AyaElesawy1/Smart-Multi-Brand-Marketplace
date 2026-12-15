import React, { useCallback, useEffect, useState } from 'react';
import api from '../../api/client';
import { useStore } from '../../context/StoreContext';
import { PageHeader, Spinner, ErrorBox } from '../../components/ui';
import { errMsg } from '../../utils/api';
import { BrandOrdersTable, StatCard } from './BrandDashboardPage';

const FILTERS = [
  { key: '', label: 'All' },
  { key: 'awaiting', label: 'Awaiting handover' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' },
];

export default function BrandOrdersPage() {
  const { showToast } = useStore();

  const [filter, setFilter] = useState('');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await api.get('/brand-portal/orders', {
        params: filter ? { filter } : {},
      });

      setData(res.data);
      setError('');
    } catch (err) {
      setError(errMsg(err));
    }
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  const confirm = async (order) => {
    if (order.brandViewStatus !== 'awaiting_handover') {
      showToast('This order cannot be confirmed for handover.', 'error');
      return;
    }

    if (
      !window.confirm(
        `Confirm that ${order.orderNumber} has been handed over?`
      )
    ) {
      return;
    }

    setBusyId(order._id);

    try {
      const res = await api.patch(
        `/brand-portal/orders/${order._id}/handover`
      );

      showToast(res.data.message, 'success');
      await load();
    } catch (err) {
      showToast(errMsg(err), 'error');
    } finally {
      setBusyId('');
    }
  };

  return (
    <>
      <PageHeader
        title="Orders"
        subtitle="Confirm handover once your items are prepared. The customer order moves to Shipped after every active brand confirms. The customer then confirms delivery."
      />

      {data && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          <StatCard
            icon="receipt_long"
            label="Total"
            value={data.stats?.totalOrders ?? 0}
          />

          <StatCard
            icon="pending_actions"
            label="Awaiting"
            value={data.stats?.awaitingHandover ?? 0}
            tone="bg-secondary-container/50"
          />

          <StatCard
            icon="task_alt"
            label="Confirmed"
            value={data.stats?.confirmedHandover ?? 0}
          />

          <StatCard
            icon="local_shipping"
            label="Delivered"
            value={data.stats?.deliveredOrders ?? 0}
          />

          <StatCard
            icon="cancel"
            label="Cancelled"
            value={data.stats?.cancelledOrders ?? 0}
            tone="bg-error-container/50"
          />
        </div>
      )}

      <div className="flex gap-2 mb-5 overflow-x-auto no-scrollbar">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => {
              setData(null);
              setFilter(f.key);
            }}
            className={`shrink-0 px-4 py-2 border rounded-lg font-label-md text-label-md uppercase tracking-wider transition-colors ${
              filter === f.key
                ? 'bg-primary text-on-primary border-primary'
                : 'border-outline-variant hover:border-primary'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : !data ? (
        <Spinner />
      ) : !Array.isArray(data.orders) || data.orders.length === 0 ? (
        <p className="font-body-md text-body-md text-on-surface-variant py-12 text-center border border-dashed border-outline-variant rounded-xl">
          No orders in this view.
        </p>
      ) : (
        <div className="rounded-xl overflow-hidden">
          <BrandOrdersTable
            orders={data.orders}
            onConfirm={confirm}
            busyId={busyId}
          />
        </div>
      )}
    </>
  );
}
import React, { useCallback, useEffect, useState } from 'react';
import api from '../../api/client';
import { useStore } from '../../context/StoreContext';
import {
  PageHeader,
  Spinner,
  ErrorBox,
  btnPrimary,
  btnOutline,
  inputCls,
  labelCls,
} from '../../components/ui';
import { errMsg } from '../../utils/api';
import { formatDate, formatPrice } from '../../utils/format';

const today = () => new Date().toISOString().slice(0, 10);

const inDays = (n) =>
  new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);

const blank = () => ({
  code: '',
  discountType: 'percentage',
  discountValue: '10',
  maxDiscountAmount: '',
  minOrderAmount: '0',
  usageLimit: '100',
  usageLimitPerUser: '1',
  startDate: today(),
  expiryDate: inDays(30),
});

export default function BrandCouponsPage() {
  const { showToast } = useStore();

  const [coupons, setCoupons] = useState(null);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(blank());
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // #############
  // load coupons

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/coupons');
      setCoupons(data.coupons || []);
      setError('');
    } catch (err) {
      setError(errMsg(err));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // #############
  // form handlers

  const set = (key) => (e) => {
    setForm((prev) => ({
      ...prev,
      [key]: e.target.value,
    }));
  };

  // #############
  // create coupon

  const create = async (e) => {
    e.preventDefault();
    setFormError('');

    setSaving(true);

    try {
      await api.post('/coupons', {
        code: form.code.trim(),
        discountType: form.discountType,
        discountValue: Number(form.discountValue),

        ...(form.maxDiscountAmount
          ? { maxDiscountAmount: Number(form.maxDiscountAmount) }
          : {}),

        minOrderAmount: Number(form.minOrderAmount || 0),
        usageLimit: Number(form.usageLimit),
        usageLimitPerUser: Number(form.usageLimitPerUser || 1),

        startDate: new Date(
          `${form.startDate}T00:00:00`
        ).toISOString(),

        expiryDate: new Date(
          `${form.expiryDate}T23:59:59`
        ).toISOString(),
      });

      showToast('Coupon created.', 'success');

      setShowForm(false);
      setForm(blank());

      await load();
    } catch (err) {
      setFormError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  // #############
  // toggle coupon

  const toggle = async (coupon) => {
    try {
      await api.put(`/coupons/${coupon._id}`, {
        isActive: !coupon.isActive,
      });

      await load();
    } catch (err) {
      showToast(errMsg(err), 'error');
    }
  };

  // #############
  // delete coupon

  const remove = async (coupon) => {
    if (!window.confirm(`Delete coupon ${coupon.code}?`)) return;

    try {
      await api.delete(`/coupons/${coupon._id}`);

      showToast('Coupon deleted.', 'success');

      await load();
    } catch (err) {
      showToast(errMsg(err), 'error');
    }
  };

  // #############
  // styles

  const cardCls =
    'bg-surface-container-lowest border border-outline-variant/40 rounded-xl shadow-sm overflow-hidden';

  const fieldCls = `${inputCls} rounded-lg`;

  // #############
  // render

  return (
    <>
      <PageHeader
        title="Coupons"
        subtitle="Coupons you create only apply to your own brand's products."
      >
        {!showForm && (
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className={`${btnPrimary} rounded-lg`}
          >
            New coupon
          </button>
        )}
      </PageHeader>

      {/* create coupon form */}

      {showForm && (
        <form
          onSubmit={create}
          className={`${cardCls} p-5 sm:p-6 mb-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-5`}
        >
          <div className="sm:col-span-2 lg:col-span-4">
            <ErrorBox message={formError} />
          </div>

          <div>
            <label className={labelCls}>Code</label>
            <input
              className={`${fieldCls} uppercase`}
              value={form.code}
              onChange={set('code')}
              required
              placeholder="SUMMER15"
            />
          </div>

          <div>
            <label className={labelCls}>Type</label>
            <select
              className={fieldCls}
              value={form.discountType}
              onChange={set('discountType')}
            >
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed amount (EGP)</option>
            </select>
          </div>

          <div>
            <label className={labelCls}>Value</label>
            <input
              type="number"
              min="1"
              max={
                form.discountType === 'percentage'
                  ? 100
                  : undefined
              }
              className={fieldCls}
              value={form.discountValue}
              onChange={set('discountValue')}
              required
            />
          </div>

          <div>
            <label className={labelCls}>
              Max discount (optional)
            </label>
            <input
              type="number"
              min="0"
              className={fieldCls}
              value={form.maxDiscountAmount}
              onChange={set('maxDiscountAmount')}
              disabled={form.discountType === 'fixed'}
            />
          </div>

          <div>
            <label className={labelCls}>Min order (EGP)</label>
            <input
              type="number"
              min="0"
              className={fieldCls}
              value={form.minOrderAmount}
              onChange={set('minOrderAmount')}
            />
          </div>

          <div>
            <label className={labelCls}>Total uses</label>
            <input
              type="number"
              min="1"
              className={fieldCls}
              value={form.usageLimit}
              onChange={set('usageLimit')}
              required
            />
          </div>

          <div>
            <label className={labelCls}>Uses per customer</label>
            <input
              type="number"
              min="1"
              className={fieldCls}
              value={form.usageLimitPerUser}
              onChange={set('usageLimitPerUser')}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:col-span-2 lg:col-span-1">
            <div>
              <label className={labelCls}>Starts</label>
              <input
                type="date"
                className={fieldCls}
                value={form.startDate}
                onChange={set('startDate')}
                required
              />
            </div>

            <div>
              <label className={labelCls}>Expires</label>
              <input
                type="date"
                className={fieldCls}
                value={form.expiryDate}
                onChange={set('expiryDate')}
                required
              />
            </div>
          </div>

          <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className={`${btnPrimary} rounded-lg`}
            >
              {saving ? 'Creating...' : 'Create coupon'}
            </button>

            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setFormError('');
              }}
              className={`${btnOutline} rounded-lg`}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* coupons list */}

      {error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : !coupons ? (
        <Spinner />
      ) : coupons.length === 0 ? (
        <div className={`${cardCls} py-16 px-6 text-center`}>
          <span className="material-symbols-outlined text-4xl text-on-surface-variant mb-3">
            confirmation_number
          </span>

          <p className="font-body-md text-body-md text-on-surface-variant">
            You have not created any coupons yet.
          </p>

          {!showForm && (
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className={`${btnPrimary} rounded-lg mt-5`}
            >
              Create your first coupon
            </button>
          )}
        </div>
      ) : (
        <div className={cardCls}>
          <div className="px-5 py-4 border-b border-outline-variant/40 flex items-center justify-between">
            <div>
              <h2 className="font-headline-md text-headline-md text-on-surface">
                Your Coupons
              </h2>

              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                {coupons.length} coupon{coupons.length !== 1 ? 's' : ''}
              </p>
            </div>

            <span className="material-symbols-outlined text-2xl text-on-surface-variant">
              confirmation_number
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-body-md text-body-md">
              <thead className="bg-surface-container-low font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
                <tr>
                  <th className="px-4 py-4 whitespace-nowrap">Code</th>
                  <th className="px-4 py-4 whitespace-nowrap">Discount</th>
                  <th className="px-4 py-4 whitespace-nowrap">Min order</th>
                  <th className="px-4 py-4 whitespace-nowrap">Used</th>
                  <th className="px-4 py-4 whitespace-nowrap">Valid</th>
                  <th className="px-4 py-4 whitespace-nowrap">Active</th>
                  <th className="px-4 py-4" />
                </tr>
              </thead>

              <tbody className="divide-y divide-outline-variant/40">
                {coupons.map((c) => (
                  <tr
                    key={c._id}
                    className="hover:bg-surface-container-low/60 transition-colors"
                  >
                    <td className="px-4 py-4">
                      <span className="font-label-lg text-label-lg text-primary">
                        {c.code}
                      </span>
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="font-label-md text-label-md text-on-surface">
                        {c.discountType === 'percentage'
                          ? `${c.discountValue}%`
                          : formatPrice(c.discountValue)}
                      </span>

                      {c.maxDiscountAmount ? (
                        <span className="block text-xs text-on-surface-variant mt-1">
                          Max {formatPrice(c.maxDiscountAmount)}
                        </span>
                      ) : null}
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap">
                      {formatPrice(c.minOrderAmount || 0)}
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap">
                      {c.usageCount} / {c.usageLimit || '∞'}
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap text-on-surface-variant">
                      <div>{formatDate(c.startDate)}</div>
                      <div className="text-xs mt-1">
                        to {formatDate(c.expiryDate)}
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() => toggle(c)}
                        role="switch"
                        aria-checked={c.isActive}
                        aria-label={`Toggle ${c.code}`}
                        className={`w-11 h-6 rounded-full relative transition-colors ${
                          c.isActive
                            ? 'bg-secondary'
                            : 'bg-surface-dim'
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-all ${
                            c.isActive
                              ? 'left-[22px]'
                              : 'left-0.5'
                          }`}
                        />
                      </button>
                    </td>

                    <td className="px-4 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => remove(c)}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-lg font-label-md text-label-md uppercase tracking-wider text-on-surface-variant hover:bg-error/10 hover:text-error transition-colors"
                      >
                        <span className="material-symbols-outlined text-lg">
                          delete
                        </span>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
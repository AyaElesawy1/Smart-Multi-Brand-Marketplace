import React from 'react';
import { Link } from 'react-router-dom';
import { ORDER_STATUS_LABELS } from '../utils/format';
export const btnPrimary =
  'inline-flex items-center justify-center gap-2 bg-primary text-on-primary px-6 py-3 font-label-md text-label-md uppercase tracking-wider hover:bg-primary-container transition-colors disabled:bg-surface-dim disabled:text-on-surface-variant disabled:cursor-not-allowed';
export const btnOutline =
  'inline-flex items-center justify-center gap-2 border border-primary text-primary px-6 py-3 font-label-md text-label-md uppercase tracking-wider hover:bg-primary hover:text-on-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed';
export const inputCls =
  'w-full bg-surface-container-lowest border border-outline-variant px-3.5 py-2.5 font-body-md text-body-md text-on-surface placeholder:text-outline outline-none focus:border-primary transition-colors';
export const labelCls =
  'block font-label-md text-label-md uppercase tracking-wider text-on-surface-variant mb-1.5';
export function Container({ className = '', children }) {
  return (
    <div className={`max-w-[1440px] mx-auto px-5 md:px-margin ${className}`}>
      {children}
    </div>);
}
export function PageHeader({ eyebrow, title, subtitle, children }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 pb-6 mb-8 border-b border-outline-variant/40">
      <div>
        {eyebrow && (
          <p className="font-label-md text-label-md uppercase tracking-[0.18em] text-secondary mb-2">
            {eyebrow}
          </p>)}
        <h1 className="font-headline-lg-mobile text-headline-lg-mobile md:font-headline-lg md:text-headline-lg text-primary">
          {title}
        </h1>
        {subtitle && (
          <p className="font-body-md text-body-md text-on-surface-variant mt-2 max-w-2xl">
            {subtitle}
          </p>)}
      </div>
      {children}
    </div>);
}
export function Spinner({ label = 'Loading...' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-20 text-on-surface-variant">
      <span className="inline-block w-5 h-5 border-2 border-outline-variant border-t-primary rounded-full animate-spin" />
      <span className="font-label-md text-label-md uppercase tracking-widest">
        {label}
      </span>
    </div>);
}
export function EmptyState({
  icon = 'inventory_2',
  title,
  text,
  actionLabel,
  actionTo,}) 
  {
  return (
    <div className="flex flex-col items-center text-center py-20 px-6">
      <span className="material-symbols-outlined text-[56px] text-outline-variant mb-4">
        {icon}
      </span>
      <h2 className="font-headline-sm text-headline-sm text-primary mb-2">
        {title}
      </h2>
      {text && (
        <p className="font-body-md text-body-md text-on-surface-variant max-w-md mb-6">
          {text}
        </p>)}
      {actionLabel && actionTo && (
        <Link to={actionTo} className={btnPrimary}>
          {actionLabel}
        </Link>)}
    </div>);
}
export function ErrorBox({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="bg-error-container text-on-error-container px-4 py-3 flex items-center justify-between gap-4 font-body-md text-body-md">
      <span>{message}</span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="underline font-medium shrink-0">
          Retry
        </button>)}
    </div>);
}
export function Stars({ value = 0, size = 16 }) {
  const rounded = Math.round(value * 2) / 2;
  return (
    <span className="inline-flex items-center text-secondary">
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className={`material-symbols-outlined ${
            i <= rounded ? 'material-symbols-filled' : ''
          }`}
          style={{ fontSize: size }}>
          {i - 0.5 === rounded ? 'star_half' : 'star'}
        </span>))}
    </span>);
}

const STATUS_STYLES = {
  pending:
    'bg-stone-100 text-stone-700 border-stone-200',
  awaiting_handover:
    'bg-[#F1EDE6] text-[#62584D] border-[#DDD5CA]',
  waiting_other_brands:
    'bg-stone-100 text-stone-700 border-stone-200',
  confirmed:
    'bg-[#EAE7E1] text-[#443D35] border-[#D5CEC3]',
  processing:
    'bg-[#EAE7E1] text-[#443D35] border-[#D5CEC3]',
  confirmed_handover:
    'bg-emerald-100 text-emerald-800 border-emerald-200',
  handed_over:
    'bg-emerald-100 text-emerald-800 border-emerald-200',
  shipped:
    'bg-emerald-100 text-emerald-800 border-emerald-200',
  delivered:
    'bg-emerald-100 text-emerald-800 border-emerald-200',
  ready_handed_over:
    'bg-emerald-100 text-emerald-800 border-emerald-200',
  cancelled:
    'bg-red-50 text-red-700 border-red-200',
  active:
    'bg-emerald-100 text-emerald-800 border-emerald-200',
  draft:
    'bg-stone-100 text-stone-600 border-stone-200',
  archived:
    'bg-stone-200 text-stone-600 border-stone-300',
};

const BRAND_VIEW_LABELS = {
  awaiting_handover: 'Awaiting Handover',
  confirmed_handover: 'Handover Confirmed',
  waiting_other_brands: 'Waiting for Other Brands',
  delivered: 'Delivered',
  ready_handed_over: 'Ready / Handed Over',
  cancelled: 'Cancelled',};

export function StatusBadge({ status }) {
  const label =
    BRAND_VIEW_LABELS[status] ||
    ORDER_STATUS_LABELS[status] ||
    status;
  return (
    <span
      className={`
        inline-flex items-center justify-center
        px-3 py-1.5
        border rounded-full
        font-label-sm text-label-sm
        uppercase tracking-wider
        whitespace-nowrap
        ${
          STATUS_STYLES[status] ||
          'bg-stone-100 text-stone-700 border-stone-200'}`}>
      {label}
    </span>);
}
export function Pagination({ page, totalPages, onChange }) {
  if (!totalPages || totalPages <= 1) return null;
  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) {
      pages.push(i);} 
    else if (pages[pages.length - 1] !== '…') {
      pages.push('…');}
  }
  return (
    <nav
      className="flex items-center justify-center gap-1.5 mt-10"
      aria-label="Pagination">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className="w-9 h-9 flex items-center justify-center border border-outline-variant rounded-full disabled:opacity-40 hover:border-primary transition-colors"
        aria-label="Previous page">
        <span className="material-symbols-outlined text-[18px]">
          chevron_left
        </span>
      </button>
      {pages.map((p, i) =>
        p === '…' ? (
          <span
            key={`e${i}`}
            className="w-9 h-9 flex items-center justify-center text-outline">
            …
          </span>) : (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            className={`w-9 h-9 font-label-lg text-label-lg border rounded-full transition-colors ${
              p === page
                ? 'bg-primary text-on-primary border-primary'
                : 'border-outline-variant hover:border-primary'}`}>
            {p}
          </button>))}
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        className="w-9 h-9 flex items-center justify-center border border-outline-variant rounded-full disabled:opacity-40 hover:border-primary transition-colors"
        aria-label="Next page">
        <span className="material-symbols-outlined text-[18px]">
          chevron_right
        </span>
      </button>
    </nav>);
}
export function QuantityStepper({ value, onChange, max = 99, disabled }) {
  return (
    <div className="inline-flex items-center border border-outline-variant rounded-full overflow-hidden bg-white">
      <button
        type="button"
        disabled={disabled || value <= 1}
        onClick={() => onChange(value - 1)}
        className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-surface-container disabled:opacity-40 transition-colors"
        aria-label="Decrease quantity">
        <span className="material-symbols-outlined text-[18px]">
          remove
        </span>
      </button>
      <span className="w-10 text-center font-label-lg text-label-lg">
        {value}
      </span>
      <button
        type="button"
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
        className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-surface-container disabled:opacity-40 transition-colors"
        aria-label="Increase quantity">
        <span className="material-symbols-outlined text-[18px]">
          add
        </span>
      </button>
    </div>);
}
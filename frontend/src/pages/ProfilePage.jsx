import React, { useCallback, useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import {Container, PageHeader, Spinner, ErrorBox, btnPrimary, btnOutline, inputCls, labelCls} from '../components/ui';
import {errMsg, GOVERNORATES, isValidEgyptianPhone, sanitizePhoneInput} from '../utils/api';
const TABS = [
  { key: 'profile', label: 'Profile', icon: 'person' },
  { key: 'addresses', label: 'Addresses', icon: 'location_on' },
  { key: 'security', label: 'Security', icon: 'lock' },];
const EMPTY = {fullName: '', phone: '', street: '', city: '', governorate: 'Cairo', postalCode: '', isDefault: false};
const roundedInput = `${inputCls} rounded-xl`;
const roundedPrimary = `${btnPrimary} rounded-full`;
const roundedOutline = `${btnOutline} rounded-full`;
function ProfileTab() {
  const { user, refreshUser } = useAuth();
  const { showToast } = useStore();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (phone.trim() && !isValidEgyptianPhone(phone)) {
      return setError(
        'Enter a valid Egyptian mobile number (11 digits, starting with 010, 011, 012 or 015).');}
    if (!name.trim()) {
      return setError('Full name is required.');}
    setSaving(true);
    try {
      await api.put('/users/profile', {
        name: name.trim(),
        phone: phone.trim()});
      await refreshUser();
      showToast('Profile updated.', 'success');} 
    catch (err) {
      setError(errMsg(err));} 
    finally {
      setSaving(false);}
  };
  return (
    <div className="
      max-w-2xl
      rounded-2xl
      border border-outline-variant/50
      bg-surface-container-lowest
      p-5 md:p-8">
      <div className="mb-7">
        <p className="font-title-md text-title-md text-primary">
          Personal information
        </p>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
          Manage your personal details and contact information.
        </p>
      </div>
      <form onSubmit={submit} className="space-y-5">
        <ErrorBox message={error} />
        <div>
          <label className={labelCls}>Full name</label>
          <input
            className={roundedInput}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required/>
        </div>
        <div>
          <label className={labelCls}>Email</label>
          <input
            className={`${roundedInput} opacity-70 cursor-not-allowed`}
            value={user?.email || ''}
            disabled/>
        </div>
        <div>
          <label className={labelCls}>Phone</label>
          <input
            type="tel"
            inputMode="numeric"
            maxLength={11}
            pattern="01[0125][0-9]{8}"
            title="Enter an 11-digit Egyptian mobile number starting with 010, 011, 012 or 015."
            className={roundedInput}
            value={phone}
            onChange={(e) => setPhone(sanitizePhoneInput(e.target.value))}/>
        </div>
        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className={roundedPrimary}>
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>);
}
function AddressesTab() {
  const { refreshUser } = useAuth();
  const { showToast } = useStore();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/users/profile');
      setAddresses(data.user?.addresses || []);} 
    catch (err) {
      setError(errMsg(err));} 
    finally {
      setLoading(false);}
  }, []);
  useEffect(() => {
    load();
  }, [load]);
  const set = (key) => (e) => {
    setForm({
      ...form,
      [key]: e.target.value});
  };
  const startEdit = (address) => {
    setError('');
    if (address) {
      setEditing(address._id);
      setForm({
        ...EMPTY,
        ...address,
        postalCode: address.postalCode || ''});} 
    else {
      setEditing('new');
      setForm({
        ...EMPTY,
        isDefault: addresses.length === 0});
    }
  };
  const save = async (e) => {
    e.preventDefault();
    setError('');
    if (!isValidEgyptianPhone(form.phone)) {
      return setError(
        'Enter a valid Egyptian mobile number (11 digits, starting with 010, 011, 012 or 015).');
    }
    const payload = {fullName: form.fullName, phone: form.phone, street: form.street, city: form.city, governorate: form.governorate, postalCode: form.postalCode, isDefault: form.isDefault};
    setSaving(true);
    try {
      const { data } = editing === 'new'
        ? await api.post('/users/addresses', payload)
        : await api.put(`/users/addresses/${editing}`, payload);
      setAddresses(data.addresses || []);
      setEditing(null);
      refreshUser();
      showToast('Address saved.', 'success');} 
    catch (err) {
      setError(errMsg(err));} 
    finally {
      setSaving(false);}
  };
  const remove = async (id) => {
    if (!window.confirm('Delete this address?')) return;
    try {
      const { data } = await api.delete(`/users/addresses/${id}`);
      setAddresses(data.addresses || []);
      refreshUser();
      showToast('Address deleted.');} 
    catch (err) {
      showToast(errMsg(err), 'error');}
  };
  if (loading) return <Spinner />;
  return (
    <div className="max-w-4xl">
      {editing ? (
        <form
          onSubmit={save}
          className="
            rounded-2xl
            border border-outline-variant/50
            bg-surface-container-lowest
            p-5 md:p-8
            mb-7">
          <div className="mb-6">
            <p className="font-title-md text-title-md text-primary">
              {editing === 'new' ? 'Add new address' : 'Edit address'}
            </p>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
              Enter your delivery details below.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-5">
            <div className="sm:col-span-2">
              <ErrorBox message={error} />
            </div>
            <div>
              <label className={labelCls}>Full name</label>
              <input
                className={roundedInput}
                value={form.fullName}
                onChange={set('fullName')}
                required/>
            </div>
            <div>
              <label className={labelCls}>Phone</label>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={11}
                pattern="01[0125][0-9]{8}"
                title="Enter an 11-digit Egyptian mobile number starting with 010, 011, 012 or 015."
                className={roundedInput}
                value={form.phone}
                onChange={(e) =>
                  setForm({
                    ...form,
                    phone: sanitizePhoneInput(e.target.value)})
                }
                required/>
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Street address</label>
              <input
                className={roundedInput}
                value={form.street}
                onChange={set('street')}
                required/>
            </div>
            <div>
              <label className={labelCls}>City</label>
              <input
                className={roundedInput}
                value={form.city}
                onChange={set('city')}
                required/>
            </div>
            <div>
              <label className={labelCls}>Governorate</label>
              <select
                className={roundedInput}
                value={form.governorate}
                onChange={set('governorate')}>
                {GOVERNORATES.map((g) => (
                  <option key={g}>{g}</option>))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Postal code</label>
              <input
                className={roundedInput}
                value={form.postalCode}
                onChange={set('postalCode')}/>
            </div>
            <div className="flex items-end pb-2">
              <label className="
                flex items-center gap-3
                font-body-md text-body-md
                text-on-surface-variant
                cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 accent-primary"
                  checked={form.isDefault}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      isDefault: e.target.checked})
                  }/>
                Default address
              </label>
            </div>
            <div className="sm:col-span-2 flex flex-wrap gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className={roundedPrimary}>
                {saving ? 'Saving...' : 'Save address'}
              </button>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className={roundedOutline}>
                Cancel
              </button>
            </div>
          </div>
        </form>) : (
        <button
          type="button"
          onClick={() => startEdit(null)}
          className={`${roundedOutline} mb-6`}>
          <span className="material-symbols-outlined text-[18px]">
            add
          </span>
          Add new address
        </button>)}
      {addresses.length === 0 && !editing && (
        <div className="
          rounded-2xl
          border border-outline-variant/50
          bg-surface-container-lowest
          min-h-[220px]
          flex flex-col items-center justify-center
          text-center p-6">
          <span className="
            material-symbols-outlined
            text-4xl text-on-surface-variant
            mb-3">
            location_on
          </span>
          <p className="font-title-md text-title-md text-primary">
            No saved addresses
          </p>
          <p className="
            font-body-sm text-body-sm
            text-on-surface-variant mt-2">
            Add an address to make your checkout easier.
          </p>
        </div>)}
      <ul className="grid sm:grid-cols-2 gap-4">
        {addresses.map((a) => (
          <li
            key={a._id}
            className="
              rounded-2xl
              border border-outline-variant/50
              bg-surface-container-lowest
              p-5
              transition-all duration-300
              hover:border-primary/40
              hover:shadow-sm">
            <div className="
              flex items-start justify-between
              gap-3 mb-4">
              <div className="flex items-center gap-2 min-w-0">
                <span className="
                  material-symbols-outlined
                  text-primary text-xl">
                  location_on
                </span>
                <p className="font-medium text-primary truncate">
                  {a.fullName}
                </p>
              </div>
              {a.isDefault && (
                <span className="
                  shrink-0
                  px-3 py-1
                  rounded-full
                  bg-secondary-container
                  text-on-secondary-container
                  font-label-sm text-label-sm
                  uppercase">
                  Default
                </span>)}
            </div>
            <div className="
              space-y-2
              font-body-md text-body-md
              text-on-surface-variant">
              <p>{a.street}</p>
              <p>
                {a.city}, {a.governorate} {a.postalCode}
              </p>
              <p>{a.phone}</p>
            </div>
            <div className="
              flex items-center gap-5
              mt-5 pt-4
              border-t border-outline-variant/30
              font-label-md text-label-md
              uppercase tracking-wider">
              <button
                type="button"
                onClick={() => startEdit(a)}
                className="
                  text-primary
                  transition-colors
                  hover:text-secondary">Edit</button>
              <button
                type="button"
                onClick={() => remove(a._id)}
                className="
                  text-on-surface-variant
                  transition-colors
                  hover:text-error">
                Delete
              </button>
            </div>
          </li>))}
      </ul>
    </div>);
}
function SecurityTab() {
  const { showToast } = useStore();
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirm: ''});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.newPassword.length < 8) {
      return setError('New password must be at least 8 characters.');}
    if (form.newPassword !== form.confirm) {
      return setError('Passwords do not match.');}
    setSaving(true);
    try {
      await api.put('/users/change-password', {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword});
      setForm({
        currentPassword: '',
        newPassword: '',
        confirm: ''});
      showToast('Password changed.', 'success');} 
    catch (err) {
      setError(errMsg(err));} 
    finally {
      setSaving(false);}
  };
  const set = (key) => (e) => {
    setForm({
      ...form,
      [key]: e.target.value});
  };
  return (
    <div className="
      max-w-2xl
      rounded-2xl
      border border-outline-variant/50
      bg-surface-container-lowest
      p-5 md:p-8">
      <div className="mb-7">
        <p className="font-title-md text-title-md text-primary">
          Password & security
        </p>
        <p className="
          font-body-sm text-body-sm
          text-on-surface-variant mt-1">
          Keep your account secure by updating your password regularly.
        </p>
      </div>
      <form onSubmit={submit} className="space-y-5">
        <ErrorBox message={error} />
        <div>
          <label className={labelCls}>Current password</label>
          <input
            type="password"
            className={roundedInput}
            value={form.currentPassword}
            onChange={set('currentPassword')}
            required
            autoComplete="current-password"/>
        </div>
        <div>
          <label className={labelCls}>New password</label>
          <input
            type="password"
            className={roundedInput}
            value={form.newPassword}
            onChange={set('newPassword')}
            required
            minLength={8}
            autoComplete="new-password"/>
        </div>
        <div>
          <label className={labelCls}>Confirm new password</label>
          <input
            type="password"
            className={roundedInput}
            value={form.confirm}
            onChange={set('confirm')}
            required
            autoComplete="new-password"/>
        </div>
        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className={roundedPrimary}>
            {saving ? 'Updating...' : 'Update password'}
          </button>
        </div>
      </form>
    </div>);
}

export default function ProfilePage() {
  const [tab, setTab] = useState('profile');
  return (
    <Container className="py-10 md:py-14">
      <PageHeader
        eyebrow="My Account"
        title="Account settings"/>
      <div className="
        flex flex-wrap items-center gap-2
        p-1.5
        rounded-full
        bg-surface-container
        w-fit
        mb-8">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`
              flex items-center justify-center gap-2
              px-5 py-3
              rounded-full
              font-label-md text-label-md
              uppercase tracking-wider
              transition-all duration-300
              ${
                tab === t.key
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-primary'}`}>
            <span className="material-symbols-outlined text-[18px]">
              {t.icon}
            </span>
            {t.label}
          </button>))}
      </div>
      {tab === 'profile' && <ProfileTab />}
      {tab === 'addresses' && <AddressesTab />}
      {tab === 'security' && <SecurityTab />}
    </Container>);
}
export const errMsg = (err, fallback = 'Something went wrong. Please try again.') =>
  err?.response?.data?.message || (err?.code === 'ERR_NETWORK' ? 'Cannot reach the server. Is the API running?' : err?.message) || fallback;
export const PAYMENT_LABELS = {
  cash_on_delivery: 'Cash on Delivery',
  card: 'Credit / Debit Card',
  wallet: 'Mobile Wallet',
};
export const GOVERNORATES = [
  'Cairo', 'Giza', 'Alexandria', 'Qalyubia', 'Dakahlia', 'Sharqia', 'Gharbia', 'Monufia',
  'Beheira', 'Kafr El Sheikh', 'Damietta', 'Port Said', 'Ismailia', 'Suez', 'North Sinai',
  'South Sinai', 'Fayoum', 'Beni Suef', 'Minya', 'Assiut', 'Sohag', 'Qena', 'Luxor', 'Aswan',
  'Red Sea', 'New Valley', 'Matrouh',];

// Egyptian mobile nums
export const isValidEgyptianPhone = (value) => /^01[0125]\d{8}$/.test(String(value || '').trim());
export const sanitizePhoneInput = (value) => String(value || '').replace(/\D/g, '').slice(0, 11);

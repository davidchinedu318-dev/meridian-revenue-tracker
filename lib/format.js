export const CURRENCIES = [
  { code: 'USD', label: 'US Dollar (USD)', locale: 'en-US' },
  { code: 'EUR', label: 'Euro (EUR)', locale: 'en-IE' },
  { code: 'GBP', label: 'British Pound (GBP)', locale: 'en-GB' },
  { code: 'NGN', label: 'Nigerian Naira (NGN)', locale: 'en-NG' },
  { code: 'KES', label: 'Kenyan Shilling (KES)', locale: 'en-KE' },
  { code: 'ZAR', label: 'South African Rand (ZAR)', locale: 'en-ZA' },
  { code: 'INR', label: 'Indian Rupee (INR)', locale: 'en-IN' },
];

export function money(amount, currency = 'USD', opts = {}) {
  const { compact = false, decimals = 2 } = opts;
  const locale = CURRENCIES.find((c) => c.code === currency)?.locale || 'en-US';
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      notation: compact ? 'compact' : 'standard',
      minimumFractionDigits: compact ? 0 : decimals,
      maximumFractionDigits: compact ? 1 : decimals,
    }).format(amount);
  } catch {
    return `${currency} ${Number(amount).toFixed(decimals)}`;
  }
}

export function compactNumber(n) {
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(n);
}

export function pad(n) {
  return String(n).padStart(2, '0');
}

export function toISO(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayISO() {
  return toISO(new Date());
}

export function formatDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function monthShort(key) {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'short' });
}

export function monthLong(key) {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

export function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'T';
  return (parts[0][0] + (parts[1]?.[0] || '')).toUpperCase();
}

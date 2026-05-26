/**
 * Format a number as INR with intelligent units (Lakh / Crore).
 * 12500000 -> "₹1.25 Cr"; 850000 -> "₹8.50 L"; 45000 -> "₹45,000"
 */
export const fmtINR = (n) => {
  const x = Math.round(Number(n) || 0);
  if (Math.abs(x) >= 10_000_000) return `₹${(x / 10_000_000).toFixed(2)} Cr`;
  if (Math.abs(x) >= 100_000) return `₹${(x / 100_000).toFixed(2)} L`;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(x);
};

export const fmtINRPlain = (n) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);

export const fmtNumber = (n, digits = 0) =>
  new Intl.NumberFormat('en-IN', { maximumFractionDigits: digits }).format(
    Number(n) || 0,
  );

export const fmtPct = (n, digits = 1) => `${(Number(n) || 0).toFixed(digits)}%`;

export const initials = (name) => {
  if (!name) return '?';
  const parts = String(name).trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase()).join('') || '?';
};

// Pevný kurz pro MVP – v produkci bude napojen na ČNB API nebo Exchangerate
export const EUR_RATE = 24.5;

export function formatCZK(amount) {
  if (amount === null || amount === undefined) return '—';
  return new Intl.NumberFormat('cs-CZ', { maximumFractionDigits: 0 }).format(amount) + ' Kč';
}

export function formatEUR(amount) {
  if (amount === null || amount === undefined) return '—';
  return new Intl.NumberFormat('cs-CZ', { maximumFractionDigits: 0 }).format(amount) + ' €';
}

export function formatCZKWithEUR(amountCZK) {
  if (amountCZK === null || amountCZK === undefined) return '—';
  const eur = Math.round(amountCZK / EUR_RATE);
  return `${formatCZK(amountCZK)} (${formatEUR(eur)})`;
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatArea(m2) {
  if (m2 === null || m2 === undefined) return '—';
  return new Intl.NumberFormat('cs-CZ').format(m2) + ' m²';
}

export function daysUntil(dateStr) {
  if (!dateStr) return null;
  const target = new Date(dateStr);
  target.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((target - today) / (1000 * 60 * 60 * 24));
  return diff;
}

export function expirationStatus(endDate) {
  const days = daysUntil(endDate);
  if (days === null) return { label: '—', color: 'text-slate-500', urgent: false };
  if (days < 0) return { label: 'Po expiraci', color: 'text-red-600', urgent: true };
  if (days < 90) return { label: `${days} dní`, color: 'text-red-600', urgent: true };
  if (days < 180) return { label: `${days} dní`, color: 'text-amber-600', urgent: false };
  return { label: `${Math.floor(days / 30)} měs`, color: 'text-slate-600', urgent: false };
}

export function rentPerM2(monthlyRentCZK, area) {
  if (!area) return 0;
  return Math.round(monthlyRentCZK / area);
}

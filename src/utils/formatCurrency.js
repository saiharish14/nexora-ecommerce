export function formatCurrency(amount, currency = 'USD', locale = 'en-US') {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(num);
}

export const formatPrice = formatCurrency;

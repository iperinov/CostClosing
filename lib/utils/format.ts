const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const currencyFormatterCents = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const percentFormatter = new Intl.NumberFormat('en-US', {
  style: 'percent',
  minimumFractionDigits: 2,
  maximumFractionDigits: 3,
});

export function formatCurrency(amount: number, opts: { cents?: boolean } = {}): string {
  return opts.cents ? currencyFormatterCents.format(amount) : currencyFormatter.format(amount);
}

/** Formats a decimal rate (0.0035) as a percentage (0.35%). */
export function formatPercent(rate: number): string {
  return percentFormatter.format(rate);
}

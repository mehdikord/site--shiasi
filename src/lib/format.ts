const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

/** Converts Latin digits in any string/number to Persian digits. */
export function toFa(value: string | number): string {
  return String(value).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

const priceFormatter = new Intl.NumberFormat("fa-IR");

/** Formats a price in Toman with Persian digits and separators. */
export function formatPrice(value: number): string {
  return `${priceFormatter.format(value)} تومان`;
}

export function discountPercent(price: number, salePrice?: number): number {
  if (!salePrice || salePrice >= price) return 0;
  return Math.round(((price - salePrice) / price) * 100);
}

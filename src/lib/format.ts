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

export function formatNumber(value: number): string {
  return priceFormatter.format(value);
}

export function discountPercent(price: number, salePrice?: number | null): number {
  if (!salePrice || salePrice >= price) return 0;
  return Math.round(((price - salePrice) / price) * 100);
}

/** 1536 → "۱٫۵ کیلوبایت" */
export function formatBytes(bytes: number): string {
  if (!bytes) return "۰ بایت";
  const units = ["بایت", "کیلوبایت", "مگابایت", "گیگابایت", "ترابایت"];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const v = bytes / 1024 ** i;
  return `${new Intl.NumberFormat("fa-IR", { maximumFractionDigits: i ? 1 : 0 }).format(v)} ${units[i]}`;
}

/** 3725 → "۱:۰۲:۰۵" */
export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return toFa(h ? `${h}:${pad(m)}:${pad(sec)}` : `${m}:${pad(sec)}`);
}

/** 3725 → "۶۲ دقیقه" / "۲ ساعت و ۵ دقیقه" */
export function formatDurationWords(seconds: number): string {
  const totalMin = Math.round(seconds / 60);
  if (totalMin < 60) return `${toFa(Math.max(1, totalMin))} دقیقه`;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return m ? `${toFa(h)} ساعت و ${toFa(m)} دقیقه` : `${toFa(h)} ساعت`;
}

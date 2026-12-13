/** Converts Persian/Arabic-Indic digits to Latin digits. */
export function toLatinDigits(v: string): string {
  return v
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

/** Normalizes an Iranian mobile number to the canonical `09xxxxxxxxx` form, or null if invalid. */
export function normalizeIranMobile(raw: string): string | null {
  const v = toLatinDigits(String(raw ?? "")).replace(/[\s\-()]/g, "");
  const m = v.match(/^(?:\+98|0098|98|0)?(9\d{9})$/);
  return m ? `0${m[1]}` : null;
}

export function isValidIranMobile(raw: string): boolean {
  return normalizeIranMobile(raw) !== null;
}

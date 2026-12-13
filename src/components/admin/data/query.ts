/** Helpers to read list params from searchParams in admin pages. */
export type SP = Record<string, string | string[] | undefined>;

export function str(sp: SP, key: string, max = 100): string {
  const v = sp[key];
  return (Array.isArray(v) ? v[0] : v)?.slice(0, max).trim() ?? "";
}

export function pageOf(sp: SP): number {
  const n = Number(str(sp, "page"));
  return Number.isInteger(n) && n > 0 && n < 100000 ? n : 1;
}

export function oneOf<T extends string>(sp: SP, key: string, values: readonly T[]): T | undefined {
  const v = str(sp, key);
  return (values as readonly string[]).includes(v) ? (v as T) : undefined;
}

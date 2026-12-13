/** Uniform result for Server Actions consumed by client components. */
export type ActionResult<T = undefined> =
  | { ok: true; message?: string; data?: T }
  | ActionFail;

export type ActionFail = { ok: false; error: string; fieldErrors?: Record<string, string> };

export type FieldErrors = Record<string, string>;

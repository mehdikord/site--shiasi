"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import type { ActionResult, FieldErrors } from "@/lib/action";

/**
 * Runs a Server Action inside a transition, shows toasts and exposes field errors.
 */
export function useAction<TArgs extends unknown[], TData = undefined>(
  action: (...args: TArgs) => Promise<ActionResult<TData>>,
  opts: { successToast?: boolean; onSuccess?: (data: TData | undefined, message?: string) => void } = {}
) {
  const [pending, startTransition] = useTransition();
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  // Always call the latest callbacks (avoid stale closures over component state).
  const optsRef = useRef(opts);
  useEffect(() => {
    optsRef.current = opts;
  });

  const run = useCallback(
    (...args: TArgs) =>
      new Promise<ActionResult<TData>>((resolve) => {
        startTransition(async () => {
          let res: ActionResult<TData>;
          try {
            res = await action(...args);
          } catch {
            res = { ok: false, error: "ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی کنید." };
          }
          if (res.ok) {
            setFieldErrors({});
            if (optsRef.current.successToast !== false && res.message) toast.success(res.message);
            optsRef.current.onSuccess?.(res.data, res.message);
          } else {
            setFieldErrors(res.fieldErrors ?? {});
            toast.error(res.error);
          }
          resolve(res);
        });
      }),
    [action]
  );

  return { run, pending, fieldErrors, setFieldErrors };
}

import type { DriveStep, Driver } from "driver.js";

/**
 * Guided-tour engine (Driver.js). Adapted for this panel:
 * - RTL: ArrowLeft = next, ArrowRight = previous, Persian digits in progress.
 * - Modals are Radix dialogs marked with `data-admin-modal` (see ui/dialog.tsx);
 *   the engine reveals them by clicking the create button (`reveal`) and closes
 *   them through their own close button, never by submitting anything.
 * - Steps are targeted only by `data-tour="<id>"`; when an id is rendered more
 *   than once (desktop sidebar + mobile sheet), the first *visible* match wins.
 */
export type TourStep = DriveStep & {
  /** Selector (e.g. `[data-tour="x-create"]`) clicked when this step is reached
   *  while its target is not yet in the DOM (opens a modal, switches a tab…). */
  reveal?: string;
  /** The step lives inside a modal that the tour itself opened. */
  inModal?: boolean;
};

const MODAL = "[data-admin-modal]";
const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const faDigits = (s: string) => s.replace(/\d/g, (d) => FA_DIGITS[Number(d)]);

let drv: Driver | null = null;
let steps: TourStep[] = [];
/** data-tour ids parallel to `steps` (captured BEFORE withResolver replaces
 *  each step's element with a function — after that, tourIdOf() sees nothing). */
let stepIds: (string | undefined)[] = [];
let keyHandler: ((e: KeyboardEvent) => void) | null = null;

const tourIdOf = (step: TourStep): string | undefined => {
  if (typeof step.element !== "string") return undefined;
  return /data-tour="([^"]+)"/.exec(step.element)?.[1];
};

function isVisible(el: Element): boolean {
  if (!el.isConnected) return false;
  const r = el.getBoundingClientRect();
  if (r.width === 0 || r.height === 0) return false;
  const s = getComputedStyle(el);
  return s.display !== "none" && s.visibility !== "hidden";
}

const matches = (id: string) => document.querySelectorAll(`[data-tour="${CSS.escape(id)}"]`);

function firstVisibleEl(id: string): Element | undefined {
  const all = matches(id);
  for (const el of all) if (isVisible(el)) return el;
  return all[0];
}

function clickFirstVisible(selector: string) {
  const id = /data-tour="([^"]+)"/.exec(selector)?.[1];
  const el = id ? firstVisibleEl(id) : document.querySelector(selector);
  (el as HTMLElement | undefined)?.click();
}

// ── Modal handling ───────────────────────────────────────────────────────────

const modalOpen = () => !!document.querySelector(MODAL);

function closeModal() {
  const m = document.querySelector(MODAL);
  if (!m) return;
  const btn = [...m.querySelectorAll("button")].find(
    (b) => b.textContent.trim() === "Close" || b.getAttribute("aria-label") === "بستن",
  );
  btn?.click();
}

/** The reveal selector governing step `idx` (nearest reveal at or before it). */
function revealFor(idx: number): string | undefined {
  for (let i = idx; i >= 0; i--) if (steps[i].reveal) return steps[i].reveal;
  return undefined;
}

async function prepareForStep(idx: number) {
  const step = steps[idx];
  if (!step) return;
  if (step.inModal) {
    if (!modalOpen()) {
      const sel = step.reveal ?? revealFor(idx);
      if (sel) clickFirstVisible(sel);
    }
    return;
  }
  // Leaving the modal steps (forward past the form, or backward to the list):
  // close the modal the tour opened.
  if (modalOpen()) closeModal();
  // Tab-like targets (settings): click the tab when its content is not shown yet,
  // then WAIT for it — a Next.js soft navigation takes ~1s, and driver would
  // otherwise skip the step before the form re-renders.
  // NOTE: firstVisibleEl falls back to a hidden element, so visibility must be
  // checked for real — otherwise the tab click never fires (the field exists
  // in the DOM but belongs to another, inactive tab group).
  const id = stepIds[idx];
  if (step.reveal && id && ![...matches(id)].some(isVisible)) {
    clickFirstVisible(step.reveal);
    const deadline = Date.now() + 4000;
    while (Date.now() < deadline && ![...matches(id)].some(isVisible)) {
      await new Promise((r) => setTimeout(r, 120));
    }
  }
}

// ── Navigation (tour-owned, so modal open/close stays in sync) ──────────────

async function go(dir: 1 | -1) {
  if (!drv?.isActive()) return;
  const idx = drv.getActiveIndex();
  if (idx === undefined) return;
  const target = idx + dir;
  if (target >= 0 && target < steps.length) await prepareForStep(target);
  else if (dir === 1 && modalOpen()) closeModal();
  if (!drv?.isActive()) return;
  if (dir === 1) drv.moveNext();
  else drv.movePrevious();
  // Safety net: a reveal click that never opened its modal makes driver skip
  // the remaining steps and leave the tour active with no popover. Detect
  // that (still active, but no popover rendered) and end the tour cleanly
  // instead of leaving an invisible tour running.
  requestAnimationFrame(() => {
    if (!drv?.isActive()) return;
    const pop = document.querySelector(".driver-popover.admin-tour");
    if (!pop) destroyTour();
  });
}

// ── Keyboard ─────────────────────────────────────────────────────────────────

const inField = (el: Element | null) =>
  !!el?.closest?.(
    'input, textarea, select, [contenteditable="true"], [role="radiogroup"], [role="slider"], [role="grid"], [role="listbox"], [role="combobox"]',
  );

function onKeyDown(e: KeyboardEvent) {
  if (!drv?.isActive()) return;
  const ae = document.activeElement;
  const inPopover = ae instanceof Element && !!ae.closest(".driver-popover");
  if (e.key === "Escape") {
    // Capture phase + stopPropagation: Radix dialogs listen on document, the
    // tour must win so Esc closes tour *and* modal together.
    e.preventDefault();
    e.stopPropagation();
    destroyTour();
    return;
  }
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    if (!inPopover && inField(ae)) return;
    e.preventDefault();
    e.stopPropagation();
    go(e.key === "ArrowLeft" ? 1 : -1); // RTL
    return;
  }
  if ((e.key === "Enter" || e.key === " ") && inPopover && !ae?.closest?.("button")) {
    e.preventDefault();
    go(1);
  }
}

function destroyTour() {
  const d = drv;
  drv = null;
  if (keyHandler) {
    window.removeEventListener("keydown", keyHandler, true);
    keyHandler = null;
  }
  closeModal();
  d?.destroy();
}

// ── Step resolution / filtering ──────────────────────────────────────────────

function keepStep(step: TourStep): boolean {
  if (!step.element) return true; // centered popover step
  const id = tourIdOf(step);
  if (id) {
    const all = [...matches(id)];
    if (step.reveal || step.inModal) {
      // Kept only if the target exists (possibly hidden until a reveal click)
      // or the reveal trigger itself exists. Without either, driver would
      // skip the step at runtime and can strand the tour with no popover
      // (e.g. an empty consultations table still keeps the sheet steps).
      if (all.length > 0) return true;
      const sel = step.reveal;
      const rid = sel ? /data-tour="([^"]+)"/.exec(sel)?.[1] : undefined;
      return rid ? [...matches(rid)].some(isVisible) : true;
    }
    return all.some(isVisible);
  }
  if (step.reveal || step.inModal) return true; // target appears after reveal
  const el = typeof step.element === "string" ? document.querySelector(step.element) : step.element;
  return !!el && isVisible(el as Element);
}

function withResolver(step: TourStep): TourStep {
  const id = tourIdOf(step);
  if (!id) return step;
  return {
    ...step,
    element: () => firstVisibleEl(id) as Element,
    // Rendered only after a reveal click (modal / tab switch): wait for it.
    waitForElement: step.waitForElement ?? (step.inModal || step.reveal ? 2500 : undefined),
  };
}

// ── Popover fixes (digits, last-step label, focus) ───────────────────────────

function fixPopoverText(pop: { progress: HTMLElement; nextButton: HTMLButtonElement }, index?: number) {
  pop.progress.textContent = pop.progress.textContent.replace(/\d+/g, faDigits);
  if (index !== undefined && index === steps.length - 1) pop.nextButton.innerHTML = "پایان";
}

// ── Entry point ──────────────────────────────────────────────────────────────

export async function startTour(allSteps: TourStep[]) {
  if (drv) destroyTour();
  const kept = allSteps.filter(keepStep);
  stepIds = kept.map(tourIdOf);
  steps = kept.map(withResolver);
  if (!steps.length) return;
  const { driver } = await import("driver.js");

  drv = driver({
    steps,
    animate: true,
    duration: 350,
    allowClose: true,
    allowScroll: true,
    smoothScroll: false,
    scrollIntoView: true,
    overlayColor: "#12211e",
    overlayOpacity: 0.55,
    stagePadding: 8,
    stageRadius: 12,
    popoverClass: "admin-tour",
    popoverOffset: 12,
    focus: "popover",
    allowKeyboardControl: false, // owned by onKeyDown above (RTL + modal rules)
    skipMissingElement: true,
    showButtons: ["next", "previous", "close"],
    showProgress: true,
    progressText: "{{current}} از {{total}}",
    nextBtnText: "بعدی",
    prevBtnText: "قبلی",
    doneBtnText: "پایان",
    closeBtnLabel: "بستن راهنما",
    onNextClick: () => go(1),
    onPrevClick: () => go(-1),
    onPopoverRender: (pop, opts) => {
      pop.wrapper.setAttribute("dir", "rtl");
      pop.wrapper.setAttribute("lang", "fa");
      fixPopoverText(pop, opts.index);
    },
    onHighlighted: (_el, _step, opts) => {
      const pop = document.querySelector<HTMLElement>(".driver-popover.admin-tour");
      const prog = pop?.querySelector<HTMLElement>(".driver-popover-progress-text");
      if (prog) prog.textContent = prog.textContent.replace(/\d+/g, faDigits);
      if (opts.index === steps.length - 1) {
        const next = pop?.querySelector<HTMLButtonElement>(".driver-popover-next-btn");
        if (next) next.innerHTML = "پایان";
      }
      // Modal autofocus may hold focus inside a field; move it to the popover
      // so arrow keys navigate the tour instead of the form.
      pop?.querySelector<HTMLButtonElement>(".driver-popover-next-btn")?.focus({ preventScroll: true });
    },
    onDestroyed: () => {
      if (keyHandler) {
        window.removeEventListener("keydown", keyHandler, true);
        keyHandler = null;
      }
      drv = null;
      closeModal();
    },
  });

  keyHandler = onKeyDown;
  window.addEventListener("keydown", keyHandler, true);
  prepareForStep(0);
  drv.drive(0);
}

import { useLayoutEffect, useRef, useState } from "react";

const gutter = 16;
const gap = 12;

export const headerPopoverClass =
  "fixed inset-x-4 z-50 mx-auto max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain rounded-[1.6rem] border border-white/12 bg-navy p-4 text-white shadow-[0_30px_70px_-34px_rgba(0,0,0,0.55)] backdrop-blur min-[1180px]:absolute min-[1180px]:left-auto min-[1180px]:right-0 min-[1180px]:top-[calc(100%+0.75rem)]";

/** Keep each header disclosure reachable inside the scrolling mobile menu. */
export function useHeaderPopover() {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const button = buttonRef.current;
    const panel = panelRef.current;
    if (!open || !button || !panel) return;

    const position = () => {
      const rect = button.getBoundingClientRect();
      if (!rect.width) {
        setOpen(false);
        return;
      }
      // On desktop CSS already anchors the popover below the trigger.
      if (getComputedStyle(panel).position !== "fixed") return;
      const above = rect.top - gap - gutter;
      const below = window.innerHeight - rect.bottom - gap - gutter;
      const placeAbove = below < panel.scrollHeight && above > below;
      panel.style.maxHeight = `${placeAbove ? above : below}px`;
      panel.style.top = `${placeAbove ? rect.top - gap - panel.offsetHeight : rect.bottom + gap}px`;
    };
    const dismissOutside = (event: Event) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      setOpen(false);
      button.focus();
    };

    position();
    document.addEventListener("mousedown", dismissOutside);
    document.addEventListener("focusin", dismissOutside);
    document.addEventListener("keydown", escape);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    return () => {
      document.removeEventListener("mousedown", dismissOutside);
      document.removeEventListener("focusin", dismissOutside);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
    };
  }, [open]);

  return { open, setOpen, wrapperRef, buttonRef, panelRef };
}

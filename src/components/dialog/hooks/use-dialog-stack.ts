"use client";

import {
  createContext,
  createElement,
  type ReactElement,
  type ReactNode,
  type Ref,
  useCallback,
  useContext,
  useRef,
} from "react";

import {
  DIALOG_STACK_HEIGHT_VAR,
  DIALOG_STACK_MAX_SCALE,
  DIALOG_STACK_SCALE_VAR,
} from "../constants/dialog";
import type { DialogStackNestedSize } from "../types/dialog";

type ReportSize = (size: DialogStackNestedSize | null) => void;

const DialogStackContext = createContext<ReportSize | null>(null);

// Assigns a forwarded ref and returns how to detach it: the cleanup a React 19
// callback ref returned, or a reset to null when it returned none.
function attachRef<T>(ref: Ref<T> | undefined, value: T): () => void {
  if (typeof ref === "function") {
    const cleanup = ref(value);
    return typeof cleanup === "function" ? cleanup : () => ref(null);
  }
  if (ref) {
    ref.current = value;
    return () => {
      ref.current = null;
    };
  }
  return () => undefined;
}

/**
 * Lets a dialog popup opened inside a `stacked` one tell it how big it is.
 * The stacked dialog writes the nested height and a scale to CSS variables,
 * and its `data-nested-dialog-open` styles shrink it into a card peeking out
 * behind the nested one. React context crosses the portal, so this follows
 * the same nesting Base UI uses for `data-nested-dialog-open`.
 */
export function useDialogStack({
  stacked,
  ref,
}: {
  stacked: boolean;
  ref?: Ref<HTMLDivElement>;
}) {
  const reportToParent = useContext(DialogStackContext);
  const popupRef = useRef<HTMLDivElement | null>(null);

  const reportSize = useCallback<ReportSize>((size) => {
    const popup = popupRef.current;
    if (!popup) {
      return;
    }
    if (size === null) {
      popup.style.removeProperty(DIALOG_STACK_HEIGHT_VAR);
      popup.style.removeProperty(DIALOG_STACK_SCALE_VAR);
      return;
    }
    // A wider parent scales down further so it never sticks out sideways
    // past the dialog in front.
    const scale = Math.min(
      DIALOG_STACK_MAX_SCALE,
      (DIALOG_STACK_MAX_SCALE * size.width) / Math.max(popup.offsetWidth, 1)
    );
    popup.style.setProperty(DIALOG_STACK_HEIGHT_VAR, `${size.height}px`);
    popup.style.setProperty(DIALOG_STACK_SCALE_VAR, String(scale));
  }, []);

  // A callback ref, because Base UI mounts the popup a commit after this
  // component, so an effect would run before the node exists.
  const attachPopup = useCallback(
    (popup: HTMLDivElement | null) => {
      popupRef.current = popup;
      if (!popup) {
        return;
      }
      const detachRef = attachRef(ref, popup);
      let observer: ResizeObserver | null = null;
      if (reportToParent) {
        const report = () => {
          if (popup.hidden) {
            return;
          }
          reportToParent({
            height: popup.offsetHeight,
            width: popup.offsetWidth,
          });
        };
        report();
        observer = new ResizeObserver(report);
        observer.observe(popup);
      }
      return () => {
        observer?.disconnect();
        reportToParent?.(null);
        popupRef.current = null;
        detachRef();
      };
    },
    [ref, reportToParent]
  );

  const provide = useCallback(
    (children: ReactNode): ReactElement =>
      createElement(
        DialogStackContext.Provider,
        { value: stacked ? reportSize : null },
        children
      ),
    [stacked, reportSize]
  );

  return {
    /** True when this dialog sits in front of a stacked one. */
    inStack: reportToParent !== null,
    popupRef: attachPopup,
    provide,
  };
}

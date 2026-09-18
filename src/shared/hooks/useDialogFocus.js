import { useEffect, useRef } from 'react';

export default function useDialogFocus(open, onClose, fallbackFocusRef = null) {
  const dialogRef = useRef(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    const previous = document.activeElement;
    const controls = () =>
      [...dialog.querySelectorAll('a[href], button, input, select, textarea, [tabindex]')].filter(
        (element) =>
          !element.disabled &&
          element.tabIndex >= 0 &&
          !element.closest('[hidden], [inert]') &&
          getComputedStyle(element).display !== 'none' &&
          getComputedStyle(element).visibility !== 'hidden',
      );
    const focusFirst = () => (controls()[0] || dialog).focus();
    focusFirst();
    const restoreTarget = () => {
      const previousIsUseful =
        previous?.isConnected &&
        previous !== document.body &&
        previous !== document.documentElement;
      return previousIsUseful ? previous : fallbackFocusRef?.current;
    };
    const restoreFocus = () => {
      const target = restoreTarget();
      if (target?.isConnected) target.focus();
    };
    const containFocus = (event) => {
      if (!dialog.contains(event.target)) focusFirst();
    };
    const handleKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        closeRef.current();
        window.requestAnimationFrame(restoreFocus);
      }
      if (event.key !== 'Tab') return;
      const items = controls();
      const first = items[0];
      const last = items[items.length - 1];
      if (!first) {
        event.preventDefault();
        dialog.focus();
      } else if (
        event.shiftKey &&
        (document.activeElement === first || document.activeElement === dialog)
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === last || document.activeElement === dialog)
      ) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('focusin', containFocus);
    dialog.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('focusin', containFocus);
      dialog.removeEventListener('keydown', handleKey);
      restoreFocus();
      window.requestAnimationFrame(restoreFocus);
    };
  }, [open, fallbackFocusRef]);
  return dialogRef;
}

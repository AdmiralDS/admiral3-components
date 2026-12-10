import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';

/** Вызывает актуальный обработчик после нативного сброса связанной формы. */
export function useFormReset(
  fieldRef: RefObject<HTMLInputElement | HTMLTextAreaElement | HTMLFieldSetElement | null>,
  form: string | undefined,
  onReset: () => void,
  enabled = true,
) {
  const callbackRef = useRef(onReset);

  // Смена обработчика не должна отменять уже запланированный сброс.
  useLayoutEffect(() => {
    callbackRef.current = onReset;
  }, [onReset]);

  useEffect(() => {
    if (!enabled) return;
    const ownerForm = fieldRef.current?.form;
    if (!ownerForm) return;

    const timers = new Set<ReturnType<typeof setTimeout>>();
    const handleReset = (event: Event) => {
      // Браузер сбрасывает значения после события reset, если его не отменили.
      const timer = setTimeout(() => {
        timers.delete(timer);
        if (!event.defaultPrevented) callbackRef.current();
      });
      timers.add(timer);
    };

    ownerForm.addEventListener('reset', handleReset);
    return () => {
      ownerForm.removeEventListener('reset', handleReset);
      timers.forEach((timer) => clearTimeout(timer));
    };
  }, [fieldRef, form, enabled]);
}

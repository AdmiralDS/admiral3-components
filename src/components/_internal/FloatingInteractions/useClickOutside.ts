import type { PointerEventHandler } from 'react';
import { useCallback, useEffect, useRef } from 'react';

export interface UseClickOutsideOptions {
  /** Документ, в котором отслеживается внешнее взаимодействие. */
  ownerDocument: Document | null | undefined;
  /** Включает отслеживание внешнего клика. */
  enabled?: boolean;
  /** Вызывается, если завершённый клик начался вне отмеченного React-поддерева. */
  onClickOutside: (event: MouseEvent) => void;
}

export interface UseClickOutsideResult {
  /**
   * Помечает React-поддерево как внутреннюю область.
   *
   * Обработчик использует capture-фазу, чтобы дочерний stopPropagation не мешал
   * распознаванию клика внутри, и работает для потомков, отрисованных через React-порталы.
   */
  onPointerDownCapture: PointerEventHandler;
}

/**
 * Отслеживает завершённый внешний клик относительно React-поддерева.
 *
 * Возвращаемый onPointerDownCapture необходимо установить на корневой элемент
 * отслеживаемого поддерева. В начале каждого pointer-взаимодействия хук считает
 * его внешним, а прохождение события через React-поддерево снимает этот признак.
 * Благодаря распространению React-событий через порталы вложенные floating-компоненты
 * считаются частью родительской внутренней области независимо от их положения в DOM.
 */
export const useClickOutside = ({
  ownerDocument,
  enabled = true,
  onClickOutside,
}: UseClickOutsideOptions): UseClickOutsideResult => {
  const startedOutsideRef = useRef(false);
  const onClickOutsideRef = useRef(onClickOutside);

  useEffect(() => {
    onClickOutsideRef.current = onClickOutside;
  }, [onClickOutside]);

  useEffect(() => {
    if (!enabled || !ownerDocument) return;

    const handlePointerDown = () => {
      startedOutsideRef.current = true;
    };
    /**
     * Завершаем внешнее взаимодействие по click, а не по pointerup.
     * Это отбрасывает жесты, не создающие click, например scroll, drag-scroll
     * и long press, а также предотвращает click-through в Android Chrome.
     *
     * @see https://issues.chromium.org/issues/40732224
     */
    const handleClick = (event: MouseEvent) => {
      const startedOutside = startedOutsideRef.current;
      startedOutsideRef.current = false;

      if (startedOutside) onClickOutsideRef.current(event);
    };
    const handlePointerCancel = () => {
      startedOutsideRef.current = false;
    };

    ownerDocument.addEventListener('pointerdown', handlePointerDown, true);
    ownerDocument.addEventListener('click', handleClick, true);
    ownerDocument.addEventListener('pointercancel', handlePointerCancel);

    return () => {
      startedOutsideRef.current = false;
      ownerDocument.removeEventListener('pointerdown', handlePointerDown, true);
      ownerDocument.removeEventListener('click', handleClick, true);
      ownerDocument.removeEventListener('pointercancel', handlePointerCancel);
    };
  }, [enabled, ownerDocument]);

  const onPointerDownCapture = useCallback<PointerEventHandler>(() => {
    startedOutsideRef.current = false;
  }, []);

  return { onPointerDownCapture };
};

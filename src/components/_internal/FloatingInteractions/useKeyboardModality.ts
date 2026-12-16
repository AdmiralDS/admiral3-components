import { useEffect, useRef } from 'react';

/**
 * Определяет, было ли последнее взаимодействие в переданном документе клавиатурным.
 * Ref используется намеренно: смена модальности не должна вызывать ререндер.
 */
export const useKeyboardModality = (ownerDocument?: Document) => {
  const isKeyboardModalityRef = useRef(false);

  useEffect(() => {
    isKeyboardModalityRef.current = false;
    if (!ownerDocument) return;

    const handleKeyDown = () => {
      isKeyboardModalityRef.current = true;
    };
    const handlePointerDown = () => {
      isKeyboardModalityRef.current = false;
    };

    ownerDocument.addEventListener('keydown', handleKeyDown, { capture: true });
    ownerDocument.addEventListener('pointerdown', handlePointerDown, { capture: true });
    return () => {
      ownerDocument.removeEventListener('keydown', handleKeyDown, { capture: true });
      ownerDocument.removeEventListener('pointerdown', handlePointerDown, { capture: true });
      isKeyboardModalityRef.current = false;
    };
  }, [ownerDocument]);

  return isKeyboardModalityRef;
};

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';

import type { BaseInlineEditProps } from './types';

interface UseInlineEditOptions extends Pick<
  BaseInlineEditProps,
  | 'value'
  | 'defaultValue'
  | 'defaultEditing'
  | 'disabled'
  | 'readOnly'
  | 'status'
  | 'blurBehavior'
  | 'invalidBlurBehavior'
  | 'onSave'
  | 'onCancel'
  | 'onEdit'
> {
  multiline?: boolean;
}

type LeaveAction = {
  /** Завершает сеанс, пока редактор смонтирован. */
  apply: () => void;
  /** Доставляет сохранённый колбек, если внешний обработчик размонтировал редактор. */
  notifyAfterUnmount?: () => void;
};

/**
 * Общая логика редактирования для InlineEdit и InlineEditArea. Параметр T сохраняет
 * тип нативного поля. Разметка получает состояние, обработчики и refs к своим элементам.
 */
export function useInlineEdit<T extends HTMLInputElement | HTMLTextAreaElement>({
  value,
  defaultValue = '',
  defaultEditing = false,
  disabled = false,
  readOnly = false,
  status,
  blurBehavior = 'cancel',
  invalidBlurBehavior = 'keepOpen',
  onSave,
  onCancel,
  onEdit,
  multiline = false,
}: UseInlineEditOptions) {
  // В controlled-режиме сохранённое значение задаёт потребитель. В uncontrolled-режиме
  // храним его здесь. Черновик живёт отдельно и обновляется из поля до подтверждения.
  const [savedValue, setSavedValue] = useState(defaultValue);
  const committedValue = value ?? savedValue;
  const [draft, setDraft] = useState(committedValue);
  const [editing, setEditing] = useState(defaultEditing);
  // Внешняя блокировка завершает сеанс, чтобы после разблокировки показать сохранённое значение.
  if (editing && (disabled || readOnly)) setEditing(false);
  const isEditing = editing && !disabled && !readOnly;
  const containerRef = useRef<HTMLDivElement>(null);
  const controlRef = useRef<T>(null);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const sessionFinished = useRef(false);
  const initialFocusRequested = useRef(false);
  // Кнопка карандаша монтируется после закрытия редактора. Запоминаем, нужно ли
  // поставить на неё фокус после обновления разметки.
  const restoreFocus = useRef(false);
  const getLeaveAction = useRef<() => LeaveAction | undefined>(null);

  /** Открывает редактор с актуальным сохранённым значением. Черновик прошлого сеанса сбрасывается. */
  const begin = () => {
    if (disabled || readOnly) return;
    sessionFinished.current = false;
    setDraft(committedValue);
    setEditing(true);
    onEdit?.();
  };

  /**
   * Закрывает редактор и передаёт в onCancel последнее сохранённое значение.
   * При отмене снаружи focus передаётся как false, чтобы оставить фокус у нового элемента.
   */
  const cancel = (focus = true) => {
    sessionFinished.current = true;
    restoreFocus.current = focus;
    setEditing(false);
    onCancel?.(committedValue);
  };

  /**
   * Завершает сохранение после проверки и передаёт новое значение через onSave
   * в обоих режимах. Локальное сохранённое значение обновляет только в uncontrolled-режиме.
   */
  const commit = (nextValue: string, focus: boolean) => {
    sessionFinished.current = true;
    if (value === undefined) setSavedValue(nextValue);
    restoreFocus.current = focus;
    setEditing(false);
    onSave?.(nextValue);
  };

  /**
   * Обрабатывает явное подтверждение. При сохранении указателем фокус не возвращаем.
   * reportValidity может показать сообщение браузера.
   * Берёт значение из DOM, поскольку потребитель может управлять самим полем через слот.
   */
  const save = (focus = true) => {
    const control = controlRef.current;
    if (status === 'error' || !control || !control.reportValidity()) return;
    commit(control.value, focus);
  };

  useLayoutEffect(() => {
    // Определяем действие при уходе по текущим данным. Само действие запускается отдельно.
    getLeaveAction.current = () => {
      const control = controlRef.current;
      if (!isEditing || sessionFinished.current || !control || blurBehavior === 'keepOpen') return;

      // При уходе проверяем validity без показа сообщения браузера. При обычном
      // сохранении или отмене по blur фокус остаётся у элемента, на который перешёл пользователь.
      if (blurBehavior === 'save' && status !== 'error' && (!control.willValidate || control.validity.valid)) {
        const nextValue = control.value;
        return {
          apply: () => commit(nextValue, false),
          notifyAfterUnmount: onSave && (() => onSave(nextValue)),
        };
      }
      if (blurBehavior === 'cancel' || invalidBlurBehavior === 'cancel') {
        return {
          apply: () => cancel(false),
          notifyAfterUnmount: onCancel && (() => onCancel(committedValue)),
        };
      }
      // Оставляем невалидный черновик открытым и даём фокусу уйти.
    };
  });

  /**
   * Escape отменяет редактирование из поля или кнопок. Enter сохраняет только из поля.
   * В многострочном поле обычный Enter вставляет перенос, а Ctrl/Cmd+Enter сохраняет.
   */
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // Сначала учитываем preventDefault потребителя и активный ввод через IME.
    // Код 229 помогает распознать события композиции, у которых isComposing уже сброшен.
    if (event.defaultPrevented || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      cancel();
    } else if (
      event.target === controlRef.current &&
      event.key === 'Enter' &&
      (!multiline || event.ctrlKey || event.metaKey)
    ) {
      event.preventDefault();
      event.stopPropagation();
      save();
    }
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!isEditing || !container) return;

    return subscribeToEditorLeave(
      container,
      () => getLeaveAction.current?.(),
      // Явное действие может уже вызвать колбек и размонтировать редактор.
      () => containerRef.current === null && !sessionFinished.current,
    );
  }, [isEditing]);

  // Фокусируем уже смонтированное поле или кнопку карандаша до отрисовки кадра.
  useLayoutEffect(() => {
    if (isEditing) {
      const control = controlRef.current;
      if (!control || initialFocusRequested.current) return;

      initialFocusRequested.current = true;
      control.focus();
      if (control.selectionStart !== null) {
        control.setSelectionRange(control.value.length, control.value.length);
      }
      return;
    }

    initialFocusRequested.current = false;
    if (restoreFocus.current) {
      restoreFocus.current = false;
      editButtonRef.current?.focus();
    }
  }, [isEditing]);

  return {
    committedValue,
    draft,
    setDraft,
    isEditing,
    containerRef,
    controlRef,
    editButtonRef,
    begin,
    cancel,
    save,
    handleKeyDown,
  };
}

function subscribeToEditorLeave(
  container: HTMLDivElement,
  getLeaveAction: () => LeaveAction | undefined,
  canNotifyAfterUnmount: () => boolean,
) {
  // Используем документ контейнера, чтобы listeners работали и при рендере в iframe.
  const ownerDocument = container.ownerDocument;
  let pointer: { id: number; outside: boolean } | undefined;
  let releasedPointerStartedInside = false;
  let waitingForFocus = false;
  let leaveTimer: ReturnType<typeof setTimeout> | undefined;
  let pendingLeave: (Pick<LeaveAction, 'notifyAfterUnmount'> & { trigger: 'focus' | 'click' }) | undefined;

  /** Откладывает выход до завершения текущего события и оставляет один таймер на сеанс. */
  const scheduleLeave = () => {
    clearTimeout(leaveTimer);
    leaveTimer = setTimeout(() => {
      // сохраняем отложенный выход до вызова пользовательского колбека.
      const departure = pendingLeave;
      pendingLeave = undefined;
      if (!departure) return;
      // После размонтирования доставляем ранее подготовленный колбек. Если
      // редактор ещё на странице, повторно читаем текущую политику ухода и валидность поля.
      if (canNotifyAfterUnmount()) departure.notifyAfterUnmount?.();
      else getLeaveAction()?.apply();
    }, 0);
  };

  /** Регистрирует выход по фокусу или клику и готовит уведомление на случай размонтирования. */
  const confirmLeave = (trigger: 'focus' | 'click') => {
    // Запоминаем уведомление, пока поле доступно. Внешний обработчик может
    // синхронно размонтировать редактор. Подтверждённый клик имеет приоритет над уходом фокуса.
    pendingLeave = {
      trigger: pendingLeave?.trigger === 'click' ? 'click' : trigger,
      notifyAfterUnmount: getLeaveAction()?.notifyAfterUnmount,
    };
    // Ждём завершения нажатия. Если закрыться раньше, смена ширины редактора
    // между pointerdown и click может сдвинуть элемент, по которому нажал пользователь.
    if (!pointer) scheduleLeave();
  };

  /** Проверяет, ушёл ли фокус за пределы контейнера, включая его кнопки. */
  const handleFocusOut = (event: FocusEvent) => {
    if (container.contains(event.relatedTarget as Node | null)) return;
    // При внутреннем клике браузер может снять фокус с поля и оставить relatedTarget пустым.
    // Ждём следующего focusin или внешнего клика, чтобы понять, ушёл ли пользователь.
    waitingForFocus = pointer?.outside === false && event.relatedTarget === null;
    if (!waitingForFocus) confirmLeave('focus');
  };
  /** Определяет, куда перешёл фокус после неоднозначного focusout или при отложенном закрытии. */
  const handleFocusIn = (event: FocusEvent) => {
    if (!waitingForFocus && !pendingLeave) return;
    waitingForFocus = false;
    if (!event.composedPath().includes(container)) {
      confirmLeave('focus');
    } else if (pendingLeave?.trigger === 'focus') {
      // Приложение может вернуть фокус внутрь до выполнения таймера.
      // Тогда отменяем выход по фокусу. Подтверждённый внешний клик сохраняет действие.
      pendingLeave = undefined;
      clearTimeout(leaveTimer);
    }
  };
  /** Запоминает, началось ли основное нажатие внутри редактора. */
  const handlePointerDown = (event: PointerEvent) => {
    if (!event.isPrimary || event.button !== 0) return;
    releasedPointerStartedInside = false;
    pointer = { id: event.pointerId, outside: !event.composedPath().includes(container) };
  };
  /**
   * Закрывает отслеживаемое нажатие при pointerup или pointercancel. Место начала
   * сохраняется для следующего click только после pointerup.
   */
  const handlePointerEnd = (event: PointerEvent) => {
    if (pointer?.id !== event.pointerId) return;
    releasedPointerStartedInside = event.type === 'pointerup' && !pointer.outside;
    pointer = undefined;
    if (pendingLeave) scheduleLeave();
  };
  /** Подтверждает клик снаружи с учётом того, где началось нажатие. */
  const handleClick = (event: MouseEvent) => {
    // Выделение может начаться в поле и закончиться снаружи. Если click приходит
    // на общего предка, определяем его по месту начала нажатия. detail отличает
    // клик указателем от активации с клавиатуры, для которой это правило не применяется.
    const startedInside = event.detail > 0 && releasedPointerStartedInside;
    releasedPointerStartedInside = false;
    if (startedInside || event.composedPath().includes(container)) return;
    waitingForFocus = false;
    pointer = undefined;
    confirmLeave('click');
  };

  // Подключаем listeners документа в capture-фазе, чтобы зарегистрировать
  // уход до того, как обработчик внешнего элемента сможет размонтировать редактор.
  container.addEventListener('focusout', handleFocusOut);
  ownerDocument.addEventListener('focusin', handleFocusIn, true);
  ownerDocument.addEventListener('pointerdown', handlePointerDown, true);
  ownerDocument.addEventListener('pointerup', handlePointerEnd, true);
  ownerDocument.addEventListener('pointercancel', handlePointerEnd, true);
  ownerDocument.addEventListener('click', handleClick, true);

  return () => {
    // При размонтировании сохраняем отложенный колбек. При обычной смене
    // режима сбрасываем таймер и снимаем listeners этого сеанса.
    if (canNotifyAfterUnmount() && pendingLeave?.notifyAfterUnmount) scheduleLeave();
    else clearTimeout(leaveTimer);
    container.removeEventListener('focusout', handleFocusOut);
    ownerDocument.removeEventListener('focusin', handleFocusIn, true);
    ownerDocument.removeEventListener('pointerdown', handlePointerDown, true);
    ownerDocument.removeEventListener('pointerup', handlePointerEnd, true);
    ownerDocument.removeEventListener('pointercancel', handlePointerEnd, true);
    ownerDocument.removeEventListener('click', handleClick, true);
  };
}

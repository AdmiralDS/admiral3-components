import { MODAL_SCROLL_LOCK_FULL_WIDTH_CLASS } from './constants';

const ownerDocument = (node: Node | null | undefined): Document => {
  return (node && node.ownerDocument) || document;
};

const ownerWindow = (node: Node | undefined): Window => {
  const doc = ownerDocument(node);
  return doc.defaultView || window;
};

const getPaddingInlineEnd = (element: Element): number => {
  return parseFloat(ownerWindow(element).getComputedStyle(element).paddingInlineEnd) || 0;
};

const hasVerticalOverflow = (container: HTMLElement): boolean => {
  const doc = ownerDocument(container);

  if (doc.body === container || doc.documentElement === container) {
    return ownerWindow(container).innerWidth > doc.documentElement.clientWidth;
  }

  return container.scrollHeight > container.clientHeight;
};

const getContainerWidth = (container: HTMLElement): number => {
  const doc = ownerDocument(container);

  return container === doc.body || container === doc.documentElement
    ? doc.documentElement.clientWidth
    : container.clientWidth;
};

export const getScrollContainer = (container: HTMLElement): HTMLElement => {
  const parent = container.parentElement;

  return parent?.nodeName === 'HTML' && ownerWindow(container).getComputedStyle(parent).overflowY === 'scroll'
    ? parent
    : container;
};

// Реализация основана на MUI ModalManager:
// https://github.com/mui/material-ui/blob/c44c7ec0f0aa98bab878a0f34590a66b39ae439a/packages/mui-material/src/Modal/ModalManager.ts
export const lockScroll = (scrollContainer: HTMLElement): (() => void) => {
  const initialStyle: Array<{
    /** Имя изменяемого CSS-свойства, записанное через дефисы. */
    property: string;
    el: HTMLElement | SVGElement;
    value: string;
  }> = [];

  const isScrollContainerOverflowing = hasVerticalOverflow(scrollContainer);
  const widthBeforeScrollLock = getContainerWidth(scrollContainer);

  initialStyle.push(
    {
      value: scrollContainer.style.overflow,
      property: 'overflow',
      el: scrollContainer,
    },
    {
      value: scrollContainer.style.overflowX,
      property: 'overflow-x',
      el: scrollContainer,
    },
    {
      value: scrollContainer.style.overflowY,
      property: 'overflow-y',
      el: scrollContainer,
    },
  );

  // Сохраняем блокировку прокрутки, даже если контейнер пока не переполнен: его содержимое или viewport могут измениться.
  scrollContainer.style.overflow = 'hidden';

  if (isScrollContainerOverflowing) {
    const scrollbarSize = Math.max(0, getContainerWidth(scrollContainer) - widthBeforeScrollLock);

    if (scrollbarSize > 0) {
      initialStyle.push({
        value: scrollContainer.style.paddingInlineEnd,
        property: 'padding-inline-end',
        el: scrollContainer,
      });

      scrollContainer.style.paddingInlineEnd = `${getPaddingInlineEnd(scrollContainer) + scrollbarSize}px`;

      const doc = ownerDocument(scrollContainer);
      const helperElementsRoot =
        scrollContainer === doc.body || scrollContainer === doc.documentElement ? doc : scrollContainer;
      // Вспомогательные элементы — это fixed- или sticky-элементы на всю ширину, отмеченные специальным классом.
      // Они получают такую же компенсацию padding, как и scroll container, чтобы их содержимое не смещалось
      // при исчезновении scrollbar.
      const helperElements = helperElementsRoot.querySelectorAll<HTMLElement | SVGElement>(
        `.${MODAL_SCROLL_LOCK_FULL_WIDTH_CLASS}`,
      );
      helperElements.forEach((element) => {
        initialStyle.push({
          value: element.style.paddingInlineEnd,
          property: 'padding-inline-end',
          el: element,
        });
        element.style.paddingInlineEnd = `${getPaddingInlineEnd(element) + scrollbarSize}px`;
      });
    }
  }

  const restoreInitialStyle = () => {
    initialStyle.forEach(({ value, el, property }) => {
      if (value) {
        el.style.setProperty(property, value);
      } else {
        el.style.removeProperty(property);
      }
    });
  };

  return restoreInitialStyle;
};

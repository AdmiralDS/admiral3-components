import type { ReactNode } from 'react';

import { FloatingPortalContext } from './FloatingPortalContext';

export interface FloatingPortalProviderProps {
  /** Контейнер для floating-порталов текущего React-поддерева. null приостанавливает их отрисовку. */
  container: HTMLElement | null;
  children?: ReactNode;
}

/** Внутренняя граница, направляющая floating-компоненты в ближайший подходящий DOM-контейнер. */
export const FloatingPortalProvider = ({ children, container }: FloatingPortalProviderProps) => (
  <FloatingPortalContext.Provider value={container}>{children}</FloatingPortalContext.Provider>
);

import type { ReactNode } from 'react';

import { PortalContext } from './PortalContext';

export interface PortalProviderProps {
  /** DOM-контейнер для порталов текущего React-поддерева. */
  container: HTMLElement | null;
  children?: ReactNode;
}

/** Задаёт общий DOM-контейнер для порталов текущего React-поддерева. */
export const PortalProvider = ({ container, children }: PortalProviderProps) => (
  <PortalContext.Provider value={container}>{children}</PortalContext.Provider>
);

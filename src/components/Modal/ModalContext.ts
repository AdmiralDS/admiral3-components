import { createContext } from 'react';

export interface ModalContextValue {
  mobile: boolean;
  showCloseIcon: boolean;
}

export const ModalContext = createContext<ModalContextValue>({ mobile: false, showCloseIcon: true });

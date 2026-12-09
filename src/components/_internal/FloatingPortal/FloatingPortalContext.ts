import { createContext, useContext } from 'react';

export const FloatingPortalContext = createContext<HTMLElement | null | undefined>(undefined);

export const useFloatingPortalContainer = () => useContext(FloatingPortalContext);

import { createContext, useContext } from 'react';
import type { ColorMode, DesignTokens } from '@montymi/designkit/configurator/types';

export interface WebsiteDesign {
  tokens: DesignTokens;
  mode: ColorMode;
  setTokens: (tokens: DesignTokens) => void;
  setMode: (mode: ColorMode) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  reset: () => void;
}
export const WebsiteDesignContext = createContext<WebsiteDesign | null>(null);
export function useWebsiteDesign() {
  const design = useContext(WebsiteDesignContext);
  if (!design) throw new Error('Website design controls need their provider.');
  return design;
}

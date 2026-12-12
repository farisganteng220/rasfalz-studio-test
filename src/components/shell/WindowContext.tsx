import React, { createContext, useContext } from 'react';
import { WindowInstance } from '../../types';

export interface WindowContextValue {
  windowInstance?: WindowInstance;
  isFocused?: boolean;
  onDragStart?: (e: React.MouseEvent | React.TouchEvent) => void;
  onHeaderDoubleClick?: (e: React.MouseEvent) => void;
  close?: () => void;
  minimize?: () => void;
  toggleMaximize?: () => void;
  snap?: (side: 'left' | 'right' | 'full') => void;
}

export const WindowContext = createContext<WindowContextValue | null>(null);

export const useWindowContext = () => {
  return useContext(WindowContext);
};

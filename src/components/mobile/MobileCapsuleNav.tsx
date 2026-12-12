import React from 'react';

export interface MobileCapsuleNavItem {
  id: string;
  label: string;
  icon?: React.ComponentType<{ size?: number; className?: string }>;
  count?: number | string;
  badge?: string;
}

export interface MobileCapsuleNavProps {
  items: MobileCapsuleNavItem[];
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
  sticky?: boolean;
}

/**
 * MobileCapsuleNav
 * Pill navigation bar is replaced by StaggeredMenu on smartphone per user instructions.
 * Returns null to eliminate screen clutter and prevent render loops.
 */
export const MobileCapsuleNav: React.FC<MobileCapsuleNavProps> = () => {
  return null;
};

export default MobileCapsuleNav;

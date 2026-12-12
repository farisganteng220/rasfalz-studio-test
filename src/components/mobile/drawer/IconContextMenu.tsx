import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ExternalLink,
  PlusSquare,
  BookmarkPlus,
  Share2,
  Info,
  X,
  Check,
} from 'lucide-react';
import { AppDefinition } from '../../../types';
import { AppIcon } from './AppIcon';

export interface IconContextMenuProps {
  app: AppDefinition | null;
  onClose: () => void;
  onOpenApp: (app: AppDefinition) => void;
  onAddToHomeScreen: (app: AppDefinition) => void;
  onAddToDock: (app: AppDefinition) => void;
  onShare: (app: AppDefinition) => void;
  onShowInfo: (app: AppDefinition) => void;
  isDark?: boolean;
}

export const IconContextMenu: React.FC<IconContextMenuProps> = ({
  app,
  onClose,
  onOpenApp,
  onAddToHomeScreen,
  onAddToDock,
  onShare,
  onShowInfo,
  isDark = true,
}) => {
  if (!app) return null;

  const menuItems = [
    {
      label: 'Buka Aplikasi',
      icon: ExternalLink,
      action: () => onOpenApp(app),
      highlight: true,
    },
    {
      label: 'Tambah ke Layar Utama',
      icon: PlusSquare,
      action: () => onAddToHomeScreen(app),
    },
    {
      label: 'Tambah ke Dock',
      icon: BookmarkPlus,
      action: () => onAddToDock(app),
    },
    {
      label: 'Bagikan Tautan',
      icon: Share2,
      action: () => onShare(app),
    },
    {
      label: 'Informasi Aplikasi',
      icon: Info,
      action: () => onShowInfo(app),
    },
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-md"
        />

        {/* Popover Card */}
        <motion.div
          initial={{ scale: 0.85, opacity: 0, y: 16 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 12 }}
          transition={{ type: 'spring', damping: 25, stiffness: 350 }}
          className={`relative z-10 w-full max-w-[320px] rounded-[15px] p-5 shadow-2xl overflow-hidden border ${
            isDark
              ? 'bg-[#1E191C] border-white/10 text-[#E8E1E4]'
              : 'bg-[#FFFFFF] border-black/10 text-[#1C1B1F]'
          }`}
          style={{
            borderRadius: '15px',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.45)',
          }}
        >
          {/* Header with App Icon preview */}
          <div className="flex items-center gap-3.5 pb-4 border-b border-white/10 dark:border-white/10 border-black/5">
            <AppIcon app={app} size={48} isDark={isDark} />
            <div className="min-w-0 flex-1">
              <h3 className="font-sans font-bold text-base truncate">{app.name}</h3>
              <p className="text-[11px] text-[#A9A1A5] truncate font-mono">
                {app.group} • {app.route}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-full hover:bg-white/10 transition-colors opacity-70 hover:opacity-100"
              aria-label="Tutup"
            >
              <X size={18} />
            </button>
          </div>

          {/* Action List */}
          <div className="pt-2 space-y-1">
            {menuItems.map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={idx}
                  onClick={() => {
                    navigator.vibrate?.(10);
                    item.action();
                    onClose();
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left text-xs sm:text-sm font-medium transition-all ${
                    item.highlight
                      ? 'bg-[#E8212B] text-white hover:bg-[#D9141E]'
                      : isDark
                      ? 'hover:bg-white/10 text-neutral-200'
                      : 'hover:bg-black/5 text-neutral-800'
                  }`}
                >
                  <Icon size={16} className={item.highlight ? 'text-white' : 'opacity-70'} />
                  <span className="flex-1">{item.label}</span>
                </button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

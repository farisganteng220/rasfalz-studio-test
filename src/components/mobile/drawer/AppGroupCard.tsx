import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Edit2, Check } from 'lucide-react';
import { AppDefinition } from '../../../types';
import { AppIcon } from './AppIcon';

export interface AppGroupCardProps {
  groupKey: string;
  title: string;
  apps: AppDefinition[];
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onOpenApp: (app: AppDefinition) => void;
  onLongPressApp: (app: AppDefinition) => void;
  isThemed?: boolean;
  isDark?: boolean;
  isEditMode?: boolean;
  onUpdateTitle?: (newTitle: string) => void;
  onTriggerEditMode?: () => void;
}

export const AppGroupCard: React.FC<AppGroupCardProps> = ({
  groupKey,
  title,
  apps,
  isCollapsed,
  onToggleCollapse,
  onOpenApp,
  onLongPressApp,
  isThemed = false,
  isDark = true,
  isEditMode = false,
  onUpdateTitle,
  onTriggerEditMode,
}) => {
  const [editingTitle, setEditingTitle] = useState(false);
  const [customTitle, setCustomTitle] = useState(title);
  const headerPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleHeaderTouchStart = () => {
    headerPressTimer.current = setTimeout(() => {
      navigator.vibrate?.(15);
      onTriggerEditMode?.();
      setEditingTitle(true);
    }, 450);
  };

  const handleHeaderTouchEnd = () => {
    if (headerPressTimer.current) {
      clearTimeout(headerPressTimer.current);
      headerPressTimer.current = null;
    }
  };

  const handleSaveTitle = (e: React.FormEvent) => {
    e.preventDefault();
    if (customTitle.trim() && onUpdateTitle) {
      onUpdateTitle(customTitle.trim());
    }
    setEditingTitle(false);
  };

  return (
    <div
      className={`w-full rounded-[15px] p-4 transition-all duration-200 border ${
        isDark
          ? 'bg-white/[0.05] border-white/[0.05]'
          : 'bg-black/[0.04] border-black/[0.04]'
      }`}
      style={{
        borderRadius: '15px',
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between cursor-pointer select-none py-1"
        onClick={() => {
          if (!editingTitle) onToggleCollapse();
        }}
        onTouchStart={handleHeaderTouchStart}
        onTouchEnd={handleHeaderTouchEnd}
        onTouchCancel={handleHeaderTouchEnd}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {editingTitle ? (
            <form onSubmit={handleSaveTitle} className="flex items-center gap-2">
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                autoFocus
                className="bg-black/30 border border-white/20 rounded-[10px] px-2 py-0.5 text-xs text-white outline-none"
              />
              <button
                type="submit"
                className="p-1 rounded bg-[#E8212B] text-white"
              >
                <Check size={12} />
              </button>
            </form>
          ) : (
            <h3
              className="text-[14px] font-medium tracking-wide"
              style={{ color: isDark ? '#CFC6CA' : '#4A4548' }}
            >
              {title}
            </h3>
          )}

          {/* Count chip */}
          <span
            className="px-2 py-0.5 rounded-full text-[10px] font-mono tracking-wider font-semibold uppercase"
            style={{
              backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
              color: isDark ? '#A9A1A5' : '#6A6568',
            }}
          >
            {apps.length} {apps.length === 1 ? 'APP' : 'APPS'}
          </span>
        </div>

        {/* Chevron collapse icon */}
        <div className="flex items-center gap-1">
          {isEditMode && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setEditingTitle(true);
              }}
              className="p-1 text-[#E8212B] hover:text-white"
              aria-label="Edit group title"
            >
              <Edit2 size={13} />
            </button>
          )}
          <motion.div
            animate={{ rotate: isCollapsed ? -90 : 0 }}
            transition={{ duration: 0.2 }}
            className="text-[#A9A1A5]"
          >
            <ChevronDown size={18} />
          </motion.div>
        </div>
      </div>

      {/* Grid of Apps in Group */}
      <AnimatePresence initial={false}>
        {!isCollapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="pt-3.5 grid grid-cols-4 min-[390px]:grid-cols-5 gap-x-3 gap-y-6">
              {apps.map((app, idx) => (
                <div
                  key={app.id}
                  className="flex flex-col items-center text-center select-none"
                >
                  <AppIcon
                    app={app}
                    isThemed={isThemed}
                    isDark={isDark}
                    onClick={() => onOpenApp(app)}
                    onLongPress={() => onLongPressApp(app)}
                    animateStagger
                    index={idx}
                  />
                  <span
                    className={`text-[12px] truncate w-full text-center mt-1.5 leading-tight select-none ${
                      isDark ? 'text-[#E8E1E4]' : 'text-[#1C1B1F]'
                    }`}
                    style={{ maxWidth: '72px' }}
                  >
                    {app.name}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

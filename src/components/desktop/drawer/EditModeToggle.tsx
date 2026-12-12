import React from 'react';
import { LayoutGrid, Folder, Check } from 'lucide-react';

export interface EditModeToggleProps {
  viewMode: 'all' | 'groups';
  onViewModeChange: (mode: 'all' | 'groups') => void;
  isEditMode: boolean;
  onExitEditMode: () => void;
}

export const EditModeToggle: React.FC<EditModeToggleProps> = ({
  viewMode,
  onViewModeChange,
  isEditMode,
  onExitEditMode,
}) => {
  return (
    <div className="flex items-center gap-2 select-none">
      {/* If in edit mode, show prominent Done button */}
      {isEditMode ? (
        <button
          onClick={onExitEditMode}
          className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white text-black font-medium text-xs shadow-lg hover:bg-neutral-100 transition-all cursor-pointer"
        >
          <Check size={14} />
          <span>Done</span>
        </button>
      ) : (
        /* Tiny segmented control: [All apps] [Folders] */
        <div
          style={{
            borderRadius: '15px',
            background: 'rgba(255, 255, 255, 0.18)',
            border: '1px solid rgba(255, 255, 255, 0.25)',
            backdropFilter: 'blur(16px)',
          }}
          className="p-0.5 flex items-center shadow-sm"
        >
          <button
            type="button"
            onClick={() => onViewModeChange('all')}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
              viewMode === 'all'
                ? 'bg-white text-black shadow-sm font-semibold'
                : 'text-white/70 hover:text-white'
            }`}
          >
            All apps
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange('groups')}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
              viewMode === 'groups'
                ? 'bg-white text-black shadow-sm font-semibold'
                : 'text-white/70 hover:text-white'
            }`}
          >
            Folders
          </button>
        </div>
      )}
    </div>
  );
};

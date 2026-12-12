import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Edit2 } from 'lucide-react';
import { APPS } from '../../../data/apps';
import { AppDefinition } from '../../../types';
import { FolderDefinition } from '../../../store/useDesktopDrawerStore';
import { AppIcon } from './AppIcon';

export interface FolderPanelProps {
  folder: FolderDefinition | null;
  onClose: () => void;
  onOpenApp: (app: AppDefinition) => void;
  onUpdateName: (folderId: string, newName: string) => void;
  onRemoveAppFromFolder?: (folderId: string, appId: string) => void;
}

export const FolderPanel: React.FC<FolderPanelProps> = ({
  folder,
  onClose,
  onOpenApp,
  onUpdateName,
  onRemoveAppFromFolder,
}) => {
  const [isEditingName, setIsEditingName] = useState(false);
  const [folderName, setFolderName] = useState(folder?.name || '');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (folder) {
      setFolderName(folder.name);
    }
  }, [folder?.name]);

  useEffect(() => {
    if (isEditingName && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditingName]);

  if (!folder) return null;

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (folderName.trim()) {
      onUpdateName(folder.id, folderName.trim());
    }
    setIsEditingName(false);
  };

  const childApps = folder.appIds
    .map((id) => APPS.find((a) => a.id === id))
    .filter((a): a is AppDefinition => !!a);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop click to close */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/40 backdrop-blur-md"
        />

        {/* Centered Expanded Rounded Panel (radius 36px, width 560px, frosted rgba(255,255,255,.2) + blur 50px) */}
        <motion.div
          layoutId={`folder-tile-${folder.id}`}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: 'spring', damping: 28, stiffness: 340 }}
          style={{
            borderRadius: '15px',
            background: 'rgba(255, 255, 255, 0.2)',
            backdropFilter: 'blur(50px)',
            border: '1px solid rgba(255, 255, 255, 0.35)',
            boxShadow: '0 30px 60px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.4)',
          }}
          className="relative z-10 w-full max-w-[560px] p-8 sm:p-10 flex flex-col items-center select-none"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            aria-label="Tutup folder"
            className="absolute top-5 right-5 p-2 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X size={20} />
          </button>

          {/* Editable Folder Name on Top */}
          <div className="mb-8 flex items-center justify-center gap-2">
            {isEditingName ? (
              <form onSubmit={handleSaveName} className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={folderName}
                  onChange={(e) => setFolderName(e.target.value)}
                  onBlur={handleSaveName}
                  className="bg-black/30 border border-white/30 rounded-full px-4 py-1 text-xl font-medium text-white text-center outline-none focus:ring-2 focus:ring-white/50"
                />
                <button
                  type="submit"
                  className="p-1.5 rounded-full bg-white/20 text-white hover:bg-white/30 transition-colors"
                >
                  <Check size={16} />
                </button>
              </form>
            ) : (
              <div
                onClick={() => setIsEditingName(true)}
                className="group flex items-center gap-2 cursor-pointer px-4 py-1 rounded-full hover:bg-white/10 transition-colors"
              >
                <h2
                  className="text-2xl font-medium text-white tracking-wide"
                  style={{ textShadow: '0 2px 6px rgba(0, 0, 0, 0.5)' }}
                >
                  {folder.name}
                </h2>
                <Edit2
                  size={15}
                  className="text-white/40 group-hover:text-white transition-colors"
                />
              </div>
            )}
          </div>

          {/* Child Icons in Grid */}
          <div className="w-full grid grid-cols-4 sm:grid-cols-4 gap-x-6 gap-y-7 items-center justify-items-center">
            {childApps.map((app) => (
              <div key={app.id} className="flex flex-col items-center text-center">
                <AppIcon
                  app={app}
                  size={72}
                  onClick={() => {
                    onOpenApp(app);
                    onClose();
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    if (onRemoveAppFromFolder) {
                      onRemoveAppFromFolder(folder.id, app.id);
                    }
                  }}
                />
                <span
                  className="mt-2 text-[12px] md:text-[13px] font-medium text-white truncate max-w-[96px] text-center leading-tight tracking-wide select-none"
                  style={{ textShadow: '0 1px 3px rgba(0, 0, 0, 0.65)' }}
                >
                  {app.name}
                </span>
              </div>
            ))}
          </div>

          {/* Hint tip */}
          <div className="mt-8 text-[11px] font-mono text-white/50 tracking-wider">
            TEKAN ESC ATAU KLIK AREA LUAR UNTUK MENUTUP
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

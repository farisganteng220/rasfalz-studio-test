import React from 'react';
import { motion } from 'framer-motion';

export interface TimelineItem {
  id?: string;
  level?: string;
  name?: string;
  major?: string;
  period?: string;
  current?: boolean;
  date?: string;
  title?: string;
  subtitle?: string;
  description?: string;
  badge?: string;
}

export interface TimelineLayoutProps {
  items: TimelineItem[];
  className?: string;
}

export const TimelineLayout: React.FC<TimelineLayoutProps> = ({
  items = [],
  className = '',
}) => {
  const safeItems = Array.isArray(items) ? items : [];

  if (safeItems.length === 0) {
    return null;
  }

  return (
    <div className={`w-full ${className}`.trim()}>
      {/* ------------------------------------------------------------- */}
      {/* 1. DESKTOP / TABLET HORIZONTAL RAIL (Visible on md and up)    */}
      {/* ------------------------------------------------------------- */}
      <div className="hidden md:block relative pt-4 pb-2">
        {/* Continuous 1px Horizontal Rail Track */}
        <div className="absolute top-[26px] left-6 right-6 h-[1px] bg-black/10 dark:bg-white/[0.1] z-0" />

        {/* 4 Milestones Horizontal Grid */}
        <div className="grid grid-cols-4 gap-4 relative z-10">
          {safeItems.map((item, idx) => {
            const isCurrent = Boolean(item?.current ?? idx === safeItems.length - 1);
            const title = item?.level || item?.title || `Fase 0${idx + 1}`;
            const schoolName = item?.name || item?.subtitle || '';
            const period = item?.period || item?.date || '';

            return (
              <motion.div
                key={item?.id || title + idx}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
                className="flex flex-col group"
              >
                {/* Milestone Node on the Rail */}
                <div className="h-6 flex items-center mb-4">
                  <div className="relative flex items-center justify-center">
                    {isCurrent ? (
                      <div className="relative flex items-center justify-center">
                        <span className="absolute w-4 h-4 rounded-full bg-[#E8212B]/30 animate-ping" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[#E8212B] ring-4 ring-white dark:ring-[#121214] shadow-[0_0_10px_#E8212B]" />
                      </div>
                    ) : (
                      <div className="w-2 h-2 rounded-full bg-neutral-400 dark:bg-neutral-500 group-hover:bg-neutral-800 dark:group-hover:bg-white ring-2 ring-white dark:ring-[#121214] transition-colors" />
                    )}
                  </div>
                </div>

                {/* Milestone Content Card */}
                <div className="flex-1 rounded-[15px] bg-white dark:bg-[#0B0B0C] border border-black/10 dark:border-white/[0.08] hover:border-black/20 dark:hover:border-white/[0.18] shadow-sm dark:shadow-none p-4 flex flex-col justify-between transition-all duration-200">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-[10px] text-neutral-500 dark:text-neutral-400">
                        {period}
                      </span>
                      <span className="font-mono text-[10px] text-neutral-500 dark:text-neutral-400 tracking-wider">
                        0{idx + 1}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h4 className="font-sans text-sm font-semibold text-neutral-900 dark:text-[#EDEDED] tracking-tight">
                        {title}
                      </h4>
                      <p className="text-xs text-neutral-600 dark:text-[#9CA3AF] font-sans">
                        {schoolName}
                      </p>
                    </div>

                    {item?.major && (
                      <div className="pt-1">
                        <span className="inline-block px-2 py-0.5 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.04] border border-black/10 dark:border-white/[0.08] font-mono text-[10px] text-neutral-700 dark:text-neutral-300">
                          {item.major}
                        </span>
                      </div>
                    )}
                  </div>

                  {isCurrent && (
                    <div className="pt-3 mt-auto">
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#E8212B]/15 border border-[#E8212B]/30 font-mono text-[9px] font-bold text-[#E8212B] uppercase tracking-wider">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#E8212B] animate-pulse" />
                        SEKARANG
                      </span>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 2. SMARTPHONE VERTICAL RAIL (Visible on mobile screens)       */}
      {/* ------------------------------------------------------------- */}
      <div className="block md:hidden relative pl-4 pr-1 py-2 space-y-4">
        {/* Continuous 1px Vertical Left Rail Track */}
        <div className="absolute left-4 top-2 bottom-2 w-[1px] bg-black/10 dark:bg-white/[0.1]" />

        {safeItems.map((item, idx) => {
          const isCurrent = Boolean(item?.current ?? idx === safeItems.length - 1);
          const title = item?.level || item?.title || `Fase 0${idx + 1}`;
          const schoolName = item?.name || item?.subtitle || '';
          const period = item?.period || item?.date || '';

          return (
            <motion.div
              key={item?.id || title + idx}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.06 }}
              className="relative pl-6"
            >
              {/* Rail Node Marker */}
              <div className="absolute -left-[3px] top-3.5 flex items-center justify-center">
                {isCurrent ? (
                  <div className="relative flex items-center justify-center">
                    <span className="absolute w-3.5 h-3.5 rounded-full bg-[#E8212B]/30 animate-ping" />
                    <span className="w-2 h-2 rounded-full bg-[#E8212B] ring-2 ring-white dark:ring-[#121214]" />
                  </div>
                ) : (
                  <div className="w-1.5 h-1.5 rounded-full bg-neutral-400 dark:bg-neutral-500 ring-2 ring-white dark:ring-[#121214]" />
                )}
              </div>

              {/* Content Container */}
              <div className="rounded-[15px] bg-white dark:bg-[#0B0B0C] border border-black/10 dark:border-white/[0.08] shadow-sm dark:shadow-none p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] text-neutral-500 dark:text-neutral-400">
                    {period}
                  </span>
                  <span className="font-mono text-[10px] text-neutral-500 dark:text-neutral-400 tracking-wider">
                    0{idx + 1}
                  </span>
                </div>

                <div className="space-y-0.5">
                  <h4 className="font-sans text-sm font-semibold text-neutral-900 dark:text-[#EDEDED] tracking-tight">
                    {title}
                  </h4>
                  <p className="text-xs text-neutral-600 dark:text-[#9CA3AF] font-sans">
                    {schoolName}
                  </p>
                </div>

                {item?.major && (
                  <div className="pt-1">
                    <span className="inline-block px-2 py-0.5 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.04] border border-black/10 dark:border-white/[0.08] font-mono text-[10px] text-neutral-700 dark:text-neutral-300">
                      {item.major}
                    </span>
                  </div>
                )}

                {isCurrent && (
                  <div className="pt-2">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#E8212B]/15 border border-[#E8212B]/30 font-mono text-[9px] font-bold text-[#E8212B] uppercase tracking-wider">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#E8212B] animate-pulse" />
                      SEKARANG
                    </span>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default TimelineLayout;

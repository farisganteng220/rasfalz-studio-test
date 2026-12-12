import React from 'react';

export const MobileHeader: React.FC = () => {
  return (
    <header className="h-6 sm:h-7 w-full flex items-center justify-between px-1 select-none flex-shrink-0">
      {/* Sisi Kiri: RASFALZ STUDIO // V2.0 */}
      <div className="flex items-center gap-2">
        <span className="font-mono text-[10px] tracking-widest text-neutral-400 uppercase font-medium">
          RASFALZ STUDIO // V2.0
        </span>
      </div>

      {/* Sisi Kanan: Status Dot & ONLINE */}
      <div className="flex items-center">
        <span
          className="w-2 h-2 rounded-full bg-[#D71920] inline-block mr-1.5 animate-pulse"
          title="System Online"
        />
        <span className="font-mono text-[10px] text-neutral-500 tracking-wider uppercase">
          ONLINE
        </span>
      </div>
    </header>
  );
};

export default MobileHeader;

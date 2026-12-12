import React from 'react';

interface PhoneShellProps {
  children: React.ReactNode;
}

export const PhoneShell: React.FC<PhoneShellProps> = ({ children }) => {
  return (
    <div className="w-screen max-w-full h-screen h-dvh bg-[#F4F4F6] dark:bg-[#000000] text-[#121312] dark:text-[#EEF1EE] flex flex-col overflow-hidden overflow-x-hidden relative select-none font-sans pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)] transition-colors duration-300">
      {children}
    </div>
  );
};

export default PhoneShell;

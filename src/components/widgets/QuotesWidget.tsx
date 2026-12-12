import React, { useState } from 'react';
import { studioQuotes } from '../../config/siteConfig';

interface QuotesWidgetProps {
  className?: string;
}

export const QuotesWidget: React.FC<QuotesWidgetProps> = ({ className = '' }) => {
  const [index, setIndex] = useState(0);
  const quotesList = studioQuotes || [
    { text: "Form follows silence.", author: "STUDIO ETHOS" },
    { text: "Pure craft leaves no room for noise.", author: "DESIGN ETHOS" },
    { text: "Simplicity is luxury.", author: "MANIFESTO V2.0" }
  ];

  const handleNextQuote = () => {
    setIndex((prev) => (prev + 1) % quotesList.length);
  };

  const current = quotesList[index];

  return (
    <div 
      onClick={handleNextQuote}
      className={`aspect-square w-full bg-white/80 dark:bg-[#121212] border border-black/10 dark:border-white/10 rounded-[15px] p-3.5 flex flex-col justify-between cursor-pointer active:scale-[0.98] transition-all select-none shadow-sm dark:shadow-lg dark:shadow-black/40 backdrop-blur-md ${className}`.trim()}
      role="button"
      tabIndex={0}
      aria-label={`Studio Quote: ${current.text}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleNextQuote();
        }
      }}
    >
      {/* Top: Red Quote Icon */}
      <div className="flex items-center justify-between">
        <span className="text-[#D71920] font-serif text-lg leading-none select-none">“</span>
        <span className="font-mono text-[9px] text-neutral-500 dark:text-neutral-400 uppercase">TAP TO FLIP</span>
      </div>

      {/* Middle: Manifesto Text */}
      <p className="text-xs font-sans text-neutral-800 dark:text-neutral-200 leading-snug line-clamp-3 font-medium">
        "{current.text}"
      </p>

      {/* Bottom: Author Tag */}
      <span className="font-mono text-[9px] text-neutral-600 dark:text-neutral-400 uppercase tracking-widest truncate">
        — {current.author}
      </span>
    </div>
  );
};

export default QuotesWidget;

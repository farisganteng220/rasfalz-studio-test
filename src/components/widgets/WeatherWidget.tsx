import React, { useState, useRef, useEffect } from 'react';

interface TerminalEntry {
  id: string;
  command: string;
  timestamp: string;
  content: React.ReactNode;
}

const COMMAND_CHIPS = ['about', 'projects', 'skills', 'contact', 'shop', 'clear'] as const;

export const WeatherWidget: React.FC = () => {
  const [inputVal, setInputVal] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [entries, setEntries] = useState<TerminalEntry[]>([]);

  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom whenever entries change
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [entries]);

  const handleClear = () => {
    setEntries([]);
    setInputVal('');
    setHistoryIdx(-1);
  };

  // Global shortcut: Ctrl+L or Cmd+K to clear terminal
  useEffect(() => {
    const handleGlobalKeys = (e: KeyboardEvent) => {
      if ((e.ctrlKey && e.key === 'l') || (e.metaKey && e.key === 'k')) {
        e.preventDefault();
        handleClear();
      }
    };
    window.addEventListener('keydown', handleGlobalKeys);
    return () => window.removeEventListener('keydown', handleGlobalKeys);
  }, []);

  const executeCommand = (rawCommand: string) => {
    const trimmed = rawCommand.trim();
    if (!trimmed) return;

    const cmd = trimmed.toLowerCase();

    // Handle clear
    if (cmd === 'clear') {
      handleClear();
      return;
    }

    // Append to history
    setHistory((prev) => [...prev, trimmed]);
    setHistoryIdx(-1);
    setInputVal('');

    const time = new Date().toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
    });

    let contentNode: React.ReactNode = null;

    switch (cmd) {
      case 'about':
        contentNode = (
          <div className="space-y-1 py-1 font-mono text-[11px] leading-relaxed">
            <div className="grid grid-cols-[85px_1fr] sm:grid-cols-[100px_1fr] gap-x-2">
              <span className="text-neutral-500 font-semibold">NAME</span>
              <span className="text-neutral-900 dark:text-white">Rasfalz Studio</span>
            </div>
            <div className="grid grid-cols-[85px_1fr] sm:grid-cols-[100px_1fr] gap-x-2">
              <span className="text-neutral-500 font-semibold">FOUNDER</span>
              <span className="text-neutral-700 dark:text-neutral-200">Miqdad Badjuber</span>
            </div>
            <div className="grid grid-cols-[85px_1fr] sm:grid-cols-[100px_1fr] gap-x-2">
              <span className="text-neutral-500 font-semibold">ROLE</span>
              <span className="text-neutral-700 dark:text-neutral-200">Creative Technologist & UI/UX Architect</span>
            </div>
            <div className="grid grid-cols-[85px_1fr] sm:grid-cols-[100px_1fr] gap-x-2">
              <span className="text-neutral-500 font-semibold">LOCATION</span>
              <span className="text-neutral-700 dark:text-neutral-200">Jakarta / Bandung, Indonesia</span>
            </div>
            <div className="grid grid-cols-[85px_1fr] sm:grid-cols-[100px_1fr] gap-x-2">
              <span className="text-neutral-500 font-semibold">STATUS</span>
              <span className="text-emerald-400 flex items-center gap-1.5 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Available for Selected Commissions
              </span>
            </div>
          </div>
        );
        break;

      case 'projects':
        contentNode = (
          <div className="space-y-1.5 py-1 font-mono text-[11px] leading-relaxed">
            <div className="grid grid-cols-[18px_1fr] gap-x-2">
              <span className="text-neutral-500">1.</span>
              <div>
                <span className="text-neutral-900 dark:text-white font-semibold">SPATIAL DESKTOP OS</span>
                <span className="text-neutral-500 dark:text-neutral-400 block text-[10px]">
                  Interactive spatial web OS inspired by Nothing OS & tactile UI
                </span>
              </div>
            </div>
            <div className="grid grid-cols-[18px_1fr] gap-x-2">
              <span className="text-neutral-500">2.</span>
              <div>
                <span className="text-neutral-900 dark:text-white font-semibold">NOTHING DESIGN SYSTEM</span>
                <span className="text-neutral-500 dark:text-neutral-400 block text-[10px]">
                  Pure monochromatic tokens, dot-matrix icons & high-DPI widgets
                </span>
              </div>
            </div>
            <div className="grid grid-cols-[18px_1fr] gap-x-2">
              <span className="text-neutral-500">3.</span>
              <div>
                <span className="text-neutral-900 dark:text-white font-semibold">KINETIC AUDIO LAB</span>
                <span className="text-neutral-500 dark:text-neutral-400 block text-[10px]">
                  Spatial web audio engine with ambient sound synthesis
                </span>
              </div>
            </div>
          </div>
        );
        break;

      case 'skills':
        contentNode = (
          <div className="space-y-1 py-1 font-mono text-[11px] leading-relaxed">
            <div className="grid grid-cols-[85px_1fr] sm:grid-cols-[100px_1fr] gap-x-2">
              <span className="text-neutral-500 font-semibold">CORE</span>
              <span className="text-neutral-700 dark:text-neutral-200">Creative Direction, UI/UX Architecture</span>
            </div>
            <div className="grid grid-cols-[85px_1fr] sm:grid-cols-[100px_1fr] gap-x-2">
              <span className="text-neutral-500 font-semibold">FRONTEND</span>
              <span className="text-neutral-700 dark:text-neutral-200">React 19, TypeScript, Tailwind CSS, Framer Motion</span>
            </div>
            <div className="grid grid-cols-[85px_1fr] sm:grid-cols-[100px_1fr] gap-x-2">
              <span className="text-neutral-500 font-semibold">DEV TOOLS</span>
              <span className="text-neutral-700 dark:text-neutral-200">Vite, Git, Raycast, Ghostty, Warp CLI</span>
            </div>
            <div className="grid grid-cols-[85px_1fr] sm:grid-cols-[100px_1fr] gap-x-2">
              <span className="text-neutral-500 font-semibold">SYSTEMS</span>
              <span className="text-neutral-700 dark:text-neutral-200">Design Tokens, Spatial OS, Responsive Web</span>
            </div>
          </div>
        );
        break;

      case 'contact':
        contentNode = (
          <div className="space-y-1 py-1 font-mono text-[11px] leading-relaxed">
            <div className="grid grid-cols-[85px_1fr] sm:grid-cols-[100px_1fr] gap-x-2">
              <span className="text-neutral-500 font-semibold">EMAIL</span>
              <a
                href="mailto:hello@rasfalz.studio"
                className="text-sky-600 dark:text-sky-400 hover:text-neutral-900 dark:hover:text-white underline decoration-current/30 transition-colors"
              >
                hello@rasfalz.studio
              </a>
            </div>
            <div className="grid grid-cols-[85px_1fr] sm:grid-cols-[100px_1fr] gap-x-2">
              <span className="text-neutral-500 font-semibold">GITHUB</span>
              <a
                href="https://github.com/rasfalz"
                target="_blank"
                rel="noreferrer"
                className="text-sky-600 dark:text-sky-400 hover:text-neutral-900 dark:hover:text-white underline decoration-current/30 transition-colors"
              >
                github.com/rasfalz
              </a>
            </div>
            <div className="grid grid-cols-[85px_1fr] sm:grid-cols-[100px_1fr] gap-x-2">
              <span className="text-neutral-500 font-semibold">X / TWITTER</span>
              <a
                href="https://x.com/rasfalz"
                target="_blank"
                rel="noreferrer"
                className="text-sky-600 dark:text-sky-400 hover:text-neutral-900 dark:hover:text-white underline decoration-current/30 transition-colors"
              >
                @rasfalz
              </a>
            </div>
            <div className="grid grid-cols-[85px_1fr] sm:grid-cols-[100px_1fr] gap-x-2">
              <span className="text-neutral-500 font-semibold">WHATSAPP</span>
              <a
                href="https://wa.me/6281234567890"
                target="_blank"
                rel="noreferrer"
                className="text-emerald-600 dark:text-emerald-400 hover:text-neutral-900 dark:hover:text-white underline decoration-current/30 transition-colors"
              >
                +62 812-3456-7890
              </a>
            </div>
          </div>
        );
        break;

      case 'shop':
        contentNode = (
          <div className="space-y-1 py-1 font-mono text-[11px] leading-relaxed">
            <div className="grid grid-cols-[85px_1fr] sm:grid-cols-[100px_1fr] gap-x-2">
              <span className="text-neutral-500 font-semibold">PRODUCTS</span>
              <span className="text-neutral-200">
                Nothing Design Tokens V2, Kinetic UI Presets, Studio Font Pack
              </span>
            </div>
            <div className="grid grid-cols-[85px_1fr] sm:grid-cols-[100px_1fr] gap-x-2">
              <span className="text-neutral-500 font-semibold">CATALOG</span>
              <span className="text-amber-500 dark:text-amber-400">● 6 Curated Assets Ready for Instant Download</span>
            </div>
          </div>
        );
        break;

      case 'help':
        contentNode = (
          <div className="space-y-1 py-1 font-mono text-[11px] leading-relaxed">
            <div className="text-neutral-500 dark:text-neutral-400 pb-0.5">Available studio commands:</div>
            <div className="grid grid-cols-[75px_1fr] gap-x-2">
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">about</span>
              <span className="text-neutral-500 dark:text-neutral-400">Studio overview, manifesto & role</span>
            </div>
            <div className="grid grid-cols-[75px_1fr] gap-x-2">
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">projects</span>
              <span className="text-neutral-500 dark:text-neutral-400">Featured projects & engineering works</span>
            </div>
            <div className="grid grid-cols-[75px_1fr] gap-x-2">
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">skills</span>
              <span className="text-neutral-500 dark:text-neutral-400">Capabilities & modern tech stack</span>
            </div>
            <div className="grid grid-cols-[75px_1fr] gap-x-2">
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">contact</span>
              <span className="text-neutral-500 dark:text-neutral-400">Direct channels & social gateways</span>
            </div>
            <div className="grid grid-cols-[75px_1fr] gap-x-2">
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">shop</span>
              <span className="text-neutral-500 dark:text-neutral-400">Curated digital products & assets</span>
            </div>
            <div className="grid grid-cols-[75px_1fr] gap-x-2">
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">clear</span>
              <span className="text-neutral-500 dark:text-neutral-400">Clear terminal output buffer</span>
            </div>
          </div>
        );
        break;

      default:
        contentNode = (
          <div className="text-red-500 dark:text-red-400/90 font-mono text-[11px] py-0.5">
            command not found: <span className="text-neutral-900 dark:text-white font-semibold">{rawCommand}</span>.
            Type{' '}
            <button
              type="button"
              onClick={() => executeCommand('help')}
              className="text-emerald-600 dark:text-emerald-400 underline hover:text-neutral-900 dark:hover:text-white cursor-pointer select-none"
            >
              help
            </button>{' '}
            or click the chips above.
          </div>
        );
        break;
    }

    setEntries((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        command: rawCommand,
        timestamp: time,
        content: contentNode,
      },
    ]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (inputVal.trim()) {
        executeCommand(inputVal);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx =
        historyIdx === -1 ? history.length - 1 : Math.max(0, historyIdx - 1);
      setHistoryIdx(nextIdx);
      setInputVal(history[nextIdx] || '');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx === -1) return;
      const nextIdx = historyIdx + 1;
      if (nextIdx >= history.length) {
        setHistoryIdx(-1);
        setInputVal('');
      } else {
        setHistoryIdx(nextIdx);
        setInputVal(history[nextIdx] || '');
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const query = inputVal.trim().toLowerCase();
      if (!query) return;
      const match = ['help', 'about', 'projects', 'skills', 'contact', 'shop', 'clear'].find(
        (cmd) => cmd.startsWith(query)
      );
      if (match) {
        setInputVal(match);
      }
    }
  };

  return (
    <div
      ref={containerRef}
      onClick={() => inputRef.current?.focus()}
      className="w-full h-[210px] rounded-[15px] bg-white/70 dark:bg-[#08090B] border border-black/10 dark:border-white/[0.08] text-neutral-900 dark:text-[#EDEDED] shadow-sm dark:shadow-os-card flex flex-col overflow-hidden select-text group hover:border-black/20 dark:hover:border-white/[0.15] transition-all font-mono cursor-text backdrop-blur-xl"
      role="region"
      aria-label="Modern Developer Terminal"
      title="Rasfalz Studio Terminal — Click anywhere to focus"
    >
      {/* 1. Titlebar Window Minimalis */}
      <div className="border-b border-black/10 dark:border-white/[0.08] bg-neutral-100/80 dark:bg-[#0D0E12] flex flex-row items-center justify-between px-3.5 py-2 shrink-0 select-none">
        <div className="flex flex-row items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-white/20 hover:bg-red-500/80 transition-colors" />
          <div className="w-2.5 h-2.5 rounded-full bg-white/20 hover:bg-yellow-500/80 transition-colors" />
          <div className="w-2.5 h-2.5 rounded-full bg-white/20 hover:bg-green-500/80 transition-colors" />
        </div>

        <span className="font-mono text-[10px] sm:text-[10.5px] text-neutral-500 dark:text-neutral-400 tracking-wider">
          rasfalz@studio: ~
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleClear();
          }}
          className="font-mono text-[9.5px] sm:text-[10px] text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white px-1.5 py-0.5 rounded hover:bg-black/[0.08] dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
          title="Clear buffer (Ctrl+L / Cmd+K)"
        >
          [ Clear ]
        </button>
      </div>

      {/* 2. Scrollable Terminal Buffer */}
      <div className="p-3 overflow-y-auto flex-1 scrollbar-none space-y-2">
        {/* Minimalist 1-Line Welcome Greeting */}
        <div className="text-neutral-500 dark:text-neutral-400 text-[10.5px] sm:text-[11px] leading-relaxed">
          <span className="text-neutral-800 dark:text-neutral-200 font-semibold">Rasfalz Studio Environment</span>{' '}
          <span className="text-neutral-400 dark:text-neutral-500">[v2.0.0]</span>
          <span className="text-neutral-500 dark:text-neutral-400 block text-[10px] sm:text-[10.5px]">
            Type <span className="text-neutral-700 dark:text-neutral-300 font-bold">'help'</span> or click commands below:
          </span>
        </div>

        {/* Quick-Action Command Chips (Below Welcome Banner) */}
        <div className="flex items-center gap-1.5 flex-wrap pt-0.5 pb-1 select-none">
          {COMMAND_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                executeCommand(chip);
              }}
              className="px-2 py-0.5 rounded-[10px] bg-black/[0.05] dark:bg-white/[0.04] hover:bg-black/[0.10] dark:hover:bg-white/[0.10] active:bg-black/[0.16] dark:active:bg-white/[0.16] border border-black/[0.10] dark:border-white/[0.08] hover:border-black/20 dark:hover:border-white/20 text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white font-mono text-[9.5px] sm:text-[10px] transition-all cursor-pointer"
            >
              [ {chip} ]
            </button>
          ))}
        </div>

        {/* Past Command Output Buffer */}
        {entries.map((entry) => (
          <div key={entry.id} className="space-y-1 pt-1 border-t border-black/[0.06] dark:border-white/[0.04]">
            <div className="flex items-center justify-between text-[10.5px] sm:text-[11px]">
              <div className="flex items-center gap-1.5">
                <span className="text-neutral-500 font-mono text-[10px]">~ rasfalz</span>
                <span className="text-emerald-400 font-bold text-xs">❯</span>
                <span className="text-neutral-900 dark:text-white font-semibold">{entry.command}</span>
              </div>
              <span className="text-neutral-600 font-mono text-[9px] select-none">
                {entry.timestamp}
              </span>
            </div>
            <div className="pl-2">{entry.content}</div>
          </div>
        ))}

        {/* 3. Interactive Input Line with Modern Caret */}
        <div className="flex items-center gap-1.5 pt-1.5">
          <span className="text-neutral-500 font-mono text-[10px] sm:text-[11px] select-none shrink-0">
            ~ rasfalz <span className="text-emerald-400 font-bold">❯</span>
          </span>
          <div className="relative flex-1 flex items-center">
            <input
              ref={inputRef}
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full bg-transparent border-0 outline-none p-0 text-[14px] sm:text-xs font-mono text-neutral-900 dark:text-[#EDEDED] placeholder-neutral-500 dark:placeholder-neutral-600 focus:ring-0 leading-tight"
              placeholder="type a command..."
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
            />
          </div>
        </div>

        <div ref={scrollRef} />
      </div>
    </div>
  );
};

export const TerminalWidget = WeatherWidget;
export default WeatherWidget;

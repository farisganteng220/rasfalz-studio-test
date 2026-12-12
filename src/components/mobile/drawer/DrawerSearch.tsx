import React, { useState, useRef, useEffect } from 'react';
import { Mic, Camera, X, Search, Sparkles } from 'lucide-react';

export interface DrawerSearchProps {
  value: string;
  onChange: (val: string) => void;
  isDark?: boolean;
  onClear?: () => void;
}

export const DrawerSearch: React.FC<DrawerSearchProps> = ({
  value,
  onChange,
  isDark = true,
  onClear,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Check Web Speech API support
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'id-ID';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          onChange(transcript);
        }
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, [onChange]);

  const toggleMic = () => {
    if (!speechSupported || !recognitionRef.current) {
      alert('Pencarian suara belum didukung pada browser ini.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
        navigator.vibrate?.(15);
      } catch (err) {
        setIsListening(false);
      }
    }
  };

  const handleLensClick = () => {
    navigator.vibrate?.(10);
    // Visual trigger for lens search
    alert('Lens Visual Search: Arahkan kamera atau pilih gambar untuk mencari proyek.');
  };

  return (
    <div className="w-full relative px-4 pt-1 pb-2">
      <div
        className={`w-full h-[52px] rounded-full flex items-center gap-2.5 px-3.5 transition-all shadow-sm ${
          isDark
            ? 'bg-[#2A2427] border border-white/[0.06] text-[#E8E1E4]'
            : 'bg-[#FFFFFF] border border-black/[0.08] text-[#1C1B1F]'
        }`}
        style={{
          boxShadow: isDark
            ? '0 4px 14px rgba(0, 0, 0, 0.25)'
            : '0 4px 14px rgba(0, 0, 0, 0.06)',
        }}
      >
        {/* Left Monogram Logo */}
        <div className="w-7 h-7 rounded-full bg-[#E8212B] flex items-center justify-center shrink-0 shadow-sm text-white font-mono font-bold text-xs">
          R
        </div>

        {/* Input field */}
        <div className="flex-1 min-w-0 relative flex items-center">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Search apps, projects…"
            className="w-full bg-transparent outline-none text-xs sm:text-sm font-sans placeholder-[#A9A1A5] select-text"
            aria-label="Pencarian aplikasi dan proyek"
          />
        </div>

        {/* Clear button if text entered */}
        {value && (
          <button
            onClick={() => {
              onChange('');
              onClear?.();
            }}
            className="p-1.5 rounded-full hover:bg-white/10 transition-colors text-[#A9A1A5] hover:text-white"
            aria-label="Hapus pencarian"
          >
            <X size={15} />
          </button>
        )}

        {/* Mic icon with Web Speech API */}
        <button
          onClick={toggleMic}
          aria-label={isListening ? 'Mendengarkan...' : 'Pencarian suara'}
          className={`p-1.5 rounded-full transition-all relative ${
            isListening
              ? 'bg-[#E8212B] text-white animate-pulse'
              : 'text-[#A9A1A5] hover:text-white hover:bg-white/10'
          }`}
        >
          <Mic size={17} />
          {isListening && (
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[#E8212B] animate-ping" />
          )}
        </button>

        {/* Lens / Search-by-image icon */}
        <button
          onClick={handleLensClick}
          aria-label="Cari berdasarkan visual lens"
          className="p-1.5 rounded-full text-[#A9A1A5] hover:text-white hover:bg-white/10 transition-colors"
        >
          <Camera size={17} />
        </button>
      </div>
    </div>
  );
};

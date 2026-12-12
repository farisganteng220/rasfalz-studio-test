import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink } from 'lucide-react';
import { useAudioStore } from '../store/useAudioStore';
import { youtubeAudioBridge, YouTubePlayerRef } from '../utils/youtubeAudioBridge';

declare global {
  interface Window {
    YT: {
      Player: new (
        elementId: string,
        config: {
          height: string;
          width: string;
          videoId?: string;
          playerVars?: Record<string, unknown>;
          events?: {
            onReady?: (event: { target: YouTubePlayerRef }) => void;
            onStateChange?: (event: { data: number; target: YouTubePlayerRef }) => void;
            onError?: (event: { data: number }) => void;
          };
        }
      ) => YouTubePlayerRef;
      PlayerState: {
        UNSTARTED: number;
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
        BUFFERING: number;
        CUED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

export const GlobalYouTubePlayer: React.FC = () => {
  const {
    currentTrack,
    isPlaying,
    volume,
    showVideoPiP,
    setShowVideoPiP,
    setPlayerReady,
    setPlaying,
    nextTrack,
    isRepeat,
  } = useAudioStore();

  const playerRef = useRef<YouTubePlayerRef | null>(null);
  const containerInitialized = useRef(false);

  // Initialize YouTube IFrame API
  useEffect(() => {
    const initPlayer = () => {
      if (!window.YT || !window.YT.Player || containerInitialized.current) return;
      containerInitialized.current = true;

      try {
        const player = new window.YT.Player('rasfalz-yt-player-element', {
          height: '100%',
          width: '100%',
          videoId: currentTrack.youtubeId,
          playerVars: {
            autoplay: 0,
            controls: 1,
            disablekb: 0,
            fs: 1,
            modestbranding: 1,
            rel: 0,
            playsinline: 1,
            enablejsapi: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              playerRef.current = event.target;
              youtubeAudioBridge.player = event.target;
              setPlayerReady(true);
              event.target.setVolume(Math.round(volume * 100));

              // If user requested play before bridge was ready
              if (useAudioStore.getState().isPlaying) {
                event.target.playVideo();
              }
            },
            onStateChange: (event) => {
              // 1 = PLAYING
              // 2 = PAUSED
              // 0 = ENDED
              // 3 = BUFFERING
              if (event.data === 1) {
                setPlaying(true);
                useAudioStore.setState({ isBuffering: false });
              } else if (event.data === 2) {
                setPlaying(false);
                useAudioStore.setState({ isBuffering: false });
              } else if (event.data === 3) {
                useAudioStore.setState({ isBuffering: true });
              } else if (event.data === 0) {
                if (isRepeat) {
                  event.target.seekTo(0, true);
                  event.target.playVideo();
                } else {
                  nextTrack();
                }
              }
            },
            onError: (event) => {
              console.warn('YouTube playback error (code ' + event.data + '). Auto-skipping to next track...');
              setTimeout(() => {
                useAudioStore.getState().nextTrack();
              }, 1200);
            },
          },
        });
      } catch (err) {
        console.error('Failed to instantiate YouTube player:', err);
      }
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      window.onYouTubeIframeAPIReady = () => {
        initPlayer();
      };

      if (!document.getElementById('yt-iframe-api-script')) {
        const script = document.createElement('script');
        script.id = 'yt-iframe-api-script';
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;
        document.head.appendChild(script);
      }
    }
  }, [currentTrack.youtubeId, isRepeat, nextTrack, setPlayerReady, setPlaying, volume]);

  // Polling sync interval for progress, duration and currentTime
  useEffect(() => {
    const timer = setInterval(() => {
      const p = playerRef.current;
      if (!p || typeof p.getCurrentTime !== 'function') return;

      try {
        const state = p.getPlayerState();
        if (state === 1) { // PLAYING
          const currentTime = p.getCurrentTime() || 0;
          const duration = p.getDuration() || useAudioStore.getState().currentTrack.duration || 1;
          const progress = Math.min(100, (currentTime / duration) * 100);

          useAudioStore.setState({
            currentTime,
            duration,
            progress,
            isPlaying: true,
          });
        }
      } catch {
        // Safe cross-frame ignore
      }
    }, 450);

    return () => clearInterval(timer);
  }, []);

  return (
    <>
      {/* Floating Picture-in-Picture / Video Mode */}
      <AnimatePresence>
        {showVideoPiP && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 30 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-20 right-4 z-[9990] w-[300px] sm:w-[360px] overflow-hidden rounded-[15px] border border-white/10 bg-[#141518]/95 backdrop-blur-xl select-none"
          >
            {/* Header Bar */}
            <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] px-3 py-2">
              <div className="min-w-0">
                <span className="block truncate text-xs font-medium text-white leading-tight">
                  {currentTrack.title}
                </span>
                <span className="block truncate font-mono text-[10px] text-neutral-400">
                  {currentTrack.artist} · YouTube
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-0.5">
                {currentTrack.youtubeUrl && (
                  <a
                    href={currentTrack.youtubeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-white/[0.06] hover:text-white"
                    title="Open on YouTube Music"
                    aria-label="Open on YouTube Music"
                  >
                    <ExternalLink size={12} strokeWidth={1.75} />
                  </a>
                )}
                <button
                  onClick={() => setShowVideoPiP(false)}
                  className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-white/[0.06] hover:text-white"
                  title="Close Mini-Player (audio continues in background)"
                  aria-label="Close Video Mini-Player"
                >
                  <X size={13} strokeWidth={1.75} />
                </button>
              </div>
            </div>

            {/* Video Container in PiP mode */}
            <div className="w-full aspect-video bg-black relative">
              <div id="rasfalz-yt-player-pip-slot" className="w-full h-full" />
            </div>

            {/* Footer with status */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 font-mono text-[10px] text-neutral-400">
              <span
                className={`h-1.5 w-1.5 rounded-full ${isPlaying ? 'bg-emerald-400' : 'bg-neutral-600'}`}
              />
              <span>{isPlaying ? 'Playing via YouTube' : 'Paused'}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Persistent YouTube Player DOM Container
          When PiP is inactive, it sits offscreen without display:none so audio plays without interruption.
          When PiP is active, it stays loaded and visible in its persistent mount. */}
      <div
        className={
          showVideoPiP
            ? 'fixed bottom-[130px] right-4 z-[9991] w-[310px] sm:w-[380px] aspect-video pointer-events-auto rounded-none overflow-hidden'
            : 'fixed -bottom-[9999px] -left-[9999px] w-[240px] h-[180px] opacity-0 pointer-events-none'
        }
        aria-hidden={!showVideoPiP}
      >
        <div id="rasfalz-yt-player-element" className="w-full h-full" />
      </div>
    </>
  );
};

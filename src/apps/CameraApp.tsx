import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Camera,
  RefreshCw,
  FlipHorizontal,
  Download,
  Trash2,
  X,
  Play,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Folder,
} from 'lucide-react';
import { AppShell } from '../components/shell/AppShell';
import { useSidebarStore } from '../store/useSidebarStore';
import { useDeviceStore } from '../store/useDeviceStore';
import { useTranslation } from '../i18n';

export type AspectRatio = '16:9' | '4:3' | '1:1' | '9:16';
export type CameraMode = 'PHOTO' | 'VIDEO';
export type FilterPreset = 'natural' | 'mono' | 'warm' | 'cool';

export interface MediaItem {
  id: string;
  type: 'photo' | 'video';
  dataUrl: string;
  timestamp: string;
  date: string;
  filterName: string;
}

const FILTER_CONFIG: Record<
  FilterPreset,
  { label: string; css: string; canvasFilter: string; desc: string }
> = {
  natural: {
    label: 'Natural',
    css: 'none',
    canvasFilter: 'none',
    desc: 'Sensor Asli',
  },
  mono: {
    label: 'Mono',
    css: 'grayscale(100%) contrast(140%) brightness(95%)',
    canvasFilter: 'grayscale(1) contrast(1.4) brightness(0.95)',
    desc: 'Leica B&W',
  },
  warm: {
    label: 'Warm Film',
    css: 'sepia(28%) contrast(110%) saturate(118%) brightness(102%)',
    canvasFilter: 'sepia(0.28) contrast(1.1) saturate(1.18) brightness(1.02)',
    desc: '35mm Analog',
  },
  cool: {
    label: 'Cool Studio',
    css: 'hue-rotate(185deg) saturate(75%) contrast(110%) brightness(102%)',
    canvasFilter: 'hue-rotate(185deg) saturate(0.75) contrast(1.1) brightness(1.02)',
    desc: 'Clean Tungsten',
  },
};

export const CameraApp: React.FC = () => {
  const { t, formatDate } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { playHapticClick } = useDeviceStore();
  const { activeContextualItem, setActiveContextual } = useSidebarStore();

  // Page Routing: 'camera' | 'album'
  const activePage = useMemo(() => {
    const raw = activeContextualItem['camera'] || '';
    const hash = location.hash.replace('#', '').toLowerCase();

    if (hash === 'album' || raw === 'camera-albums') {
      return 'album';
    }
    return 'camera';
  }, [activeContextualItem, location.hash]);

  const switchPage = (sidebarId: string, hash: string) => {
    playHapticClick?.();
    setActiveContextual('camera', sidebarId);
    navigate(`${location.pathname}#${hash}`, { replace: true });
  };

  // Hardware Stream State
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isLoadingCamera, setIsLoadingCamera] = useState(false);

  // The 4 Pillars State
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [cameraMode, setCameraMode] = useState<CameraMode>('PHOTO');
  const [activeFilter, setActiveFilter] = useState<FilterPreset>('natural');
  const [isFilterBarOpen, setIsFilterBarOpen] = useState(false);
  const [albumItems, setAlbumItems] = useState<MediaItem[]>([]);
  const [activeLightboxItem, setActiveLightboxItem] = useState<MediaItem | null>(null);
  const [albumMediaTypeFilter, setAlbumMediaTypeFilter] = useState<'all' | 'photo' | 'video'>('all');

  // Shutter & Recording State
  const [shutterFlash, setShutterFlash] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<any>(null);
  const filterTimerRef = useRef<any>(null);

  // Stop active camera stream tracks
  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  // Initialize camera with high-resolution constraints
  const startCamera = useCallback(
    async (mode: 'user' | 'environment' = facingMode) => {
      setIsLoadingCamera(true);
      setCameraError(null);
      stopStream();

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError(t('camera_app.browser_unsupported'));
        setIsLoadingCamera(false);
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: mode },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: cameraMode === 'VIDEO',
        });
        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            videoRef.current?.play().catch(() => {});
          };
        }

        setIsCameraActive(true);
        setIsLoadingCamera(false);
      } catch (err: any) {
        console.warn('Camera stream error:', err);
        let msg = t('camera_app.perm_denied');
        if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          msg = t('camera_app.no_sensor');
        } else if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          msg = t('camera_app.perm_prompt');
        }
        setCameraError(msg);
        setIsCameraActive(false);
        setIsLoadingCamera(false);
      }
    },
    [facingMode, cameraMode, stopStream, t]
  );

  // Control camera stream based on active page
  useEffect(() => {
    if (activePage === 'camera') {
      startCamera(facingMode);
    } else {
      stopStream();
    }

    return () => {
      stopStream();
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
      if (filterTimerRef.current) clearTimeout(filterTimerRef.current);
    };
  }, [activePage, facingMode, startCamera, stopStream]);

  // Flip front / rear camera
  const handleFlipCamera = () => {
    playHapticClick?.();
    const next = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(next);
  };

  // Cycle Aspect Ratio (16:9 ↔ 4:3 ↔ 1:1 ↔ 9:16)
  const handleCycleAspectRatio = () => {
    playHapticClick?.();
    const sequence: AspectRatio[] = ['16:9', '4:3', '1:1', '9:16'];
    setAspectRatio((prev) => {
      const idx = sequence.indexOf(prev);
      return sequence[(idx + 1) % sequence.length];
    });
  };

  // Photo Capture Execution
  const executeCapture = useCallback(() => {
    setShutterFlash(true);
    setTimeout(() => setShutterFlash(false), 100);

    if (isCameraActive && videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      const srcW = video.videoWidth || 1920;
      const srcH = video.videoHeight || 1080;

      let targetRatio = 16 / 9;
      if (aspectRatio === '4:3') targetRatio = 4 / 3;
      if (aspectRatio === '1:1') targetRatio = 1;
      if (aspectRatio === '9:16') targetRatio = 9 / 16;

      let cropW = srcW;
      let cropH = srcH;
      const currentRatio = srcW / srcH;

      if (currentRatio > targetRatio) {
        cropW = Math.round(srcH * targetRatio);
        cropH = srcH;
      } else {
        cropW = srcW;
        cropH = Math.round(srcW / targetRatio);
      }

      const cropX = Math.round((srcW - cropW) / 2);
      const cropY = Math.round((srcH - cropH) / 2);

      canvas.width = cropW;
      canvas.height = cropH;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        if (facingMode === 'user') {
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
        }

        // Apply cinematic profile filter to canvas
        if (activeFilter !== 'natural') {
          ctx.filter = FILTER_CONFIG[activeFilter].canvasFilter;
        }

        ctx.drawImage(video, cropX, cropY, cropW, cropH, 0, 0, canvas.width, canvas.height);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
        const newItem: MediaItem = {
          id: `photo-${Date.now()}`,
          type: 'photo',
          dataUrl,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          date: formatDate(new Date(), { month: 'short', day: 'numeric', year: 'numeric' }),
          filterName: FILTER_CONFIG[activeFilter].label,
        };

        setAlbumItems((prev) => [newItem, ...prev]);
      }
    }
  }, [isCameraActive, facingMode, aspectRatio, activeFilter, formatDate]);

  // Video Recording Execution
  const toggleRecording = useCallback(() => {
    if (!isRecording) {
      if (!streamRef.current) return;
      try {
        const recorder = new MediaRecorder(streamRef.current);
        recordedChunksRef.current = [];

        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) {
            recordedChunksRef.current.push(e.data);
          }
        };

        recorder.onstop = () => {
          const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
          const url = URL.createObjectURL(blob);
          const newItem: MediaItem = {
            id: `video-${Date.now()}`,
            type: 'video',
            dataUrl: url,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            date: formatDate(new Date(), { month: 'short', day: 'numeric', year: 'numeric' }),
            filterName: FILTER_CONFIG[activeFilter].label,
          };
          setAlbumItems((prev) => [newItem, ...prev]);
        };

        recorder.start();
        mediaRecorderRef.current = recorder;
        setIsRecording(true);
        setRecordSeconds(0);
        recordTimerRef.current = setInterval(() => {
          setRecordSeconds((s) => s + 1);
        }, 1000);
      } catch (err) {
        console.error('MediaRecorder error:', err);
      }
    } else {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      setIsRecording(false);
      if (recordTimerRef.current) {
        clearInterval(recordTimerRef.current);
        recordTimerRef.current = null;
      }
    }
  }, [isRecording, activeFilter]);

  // Shutter trigger (Photo or Video based on current mode)
  const handleShutter = () => {
    if (cameraMode === 'VIDEO') {
      toggleRecording();
    } else {
      executeCapture();
    }
  };

  // Keyboard shortcut: Spacebar captures photo / toggles record on Desktop
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && activePage === 'camera' && !activeLightboxItem) {
        e.preventDefault();
        handleShutter();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activePage, activeLightboxItem, handleShutter]);

  // Auto-hide filter bar after 3 seconds of inactivity
  const openFilterBar = () => {
    setIsFilterBarOpen(true);
    if (filterTimerRef.current) clearTimeout(filterTimerRef.current);
    filterTimerRef.current = setTimeout(() => {
      setIsFilterBarOpen(false);
    }, 3500);
  };

  const handleSelectFilter = (preset: FilterPreset) => {
    setActiveFilter(preset);
    if (filterTimerRef.current) clearTimeout(filterTimerRef.current);
    filterTimerRef.current = setTimeout(() => {
      setIsFilterBarOpen(false);
    }, 2000);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const lastCaptured = albumItems[0];

  const handleDeleteItem = (id: string) => {
    setAlbumItems((prev) => prev.filter((it) => it.id !== id));
    if (activeLightboxItem?.id === id) {
      setActiveLightboxItem(null);
    }
  };

  const filteredAlbumItems = useMemo(() => {
    if (albumMediaTypeFilter === 'photo') {
      return albumItems.filter((it) => it.type === 'photo');
    }
    if (albumMediaTypeFilter === 'video') {
      return albumItems.filter((it) => it.type === 'video');
    }
    return albumItems;
  }, [albumItems, albumMediaTypeFilter]);

  return (
    <AppShell appId="camera">
      <div className="relative w-full h-full min-h-0 flex-1 flex flex-col bg-[#000000] text-white select-none overflow-hidden font-sans">
        {/* Soft 100ms Shutter White Flash */}
        {shutterFlash && (
          <div className="absolute inset-0 bg-white z-50 pointer-events-none transition-opacity duration-100" />
        )}

        {/* ========================================================================= */}
        {/* HALAMAN 1: KAMERA / PURE VIEWFINDER (#camera)                              */}
        {/* ========================================================================= */}
        {activePage === 'camera' && (
          <div className="w-full h-full flex flex-col flex-1 min-h-0 animate-fadeIn">
            {/* Viewfinder Main Stage */}
            <main className="relative flex-1 min-h-0 flex items-center justify-center p-3 sm:p-6 overflow-hidden">
              <div className="relative w-full h-full max-w-5xl flex items-center justify-center">
                <div
                  className={`relative overflow-hidden rounded-[15px] border border-white/[0.10] bg-[#08080A] transition-all duration-300 ease-out flex items-center justify-center ${
                    aspectRatio === '16:9'
                      ? 'aspect-[16/9] w-full max-h-full max-w-full'
                      : aspectRatio === '4:3'
                      ? 'aspect-[4/3] w-full max-h-full max-w-full md:max-w-[85vh]'
                      : aspectRatio === '1:1'
                      ? 'aspect-square w-full max-w-[min(100%,calc(100vh-280px))] max-h-full md:h-full md:w-auto md:max-h-[75vh]'
                      : 'aspect-[9/16] h-full max-h-full w-auto max-w-full'
                  }`}
                >
                  {/* Subtle 3x3 Rule-of-Thirds Grid Guides */}
                  <div className="absolute inset-0 pointer-events-none z-10 grid grid-cols-3 grid-rows-3 opacity-[0.08]">
                    <div className="border-r border-b border-white/40" />
                    <div className="border-r border-b border-white/40" />
                    <div className="border-b border-white/40" />
                    <div className="border-r border-b border-white/40" />
                    <div className="border-r border-b border-white/40" />
                    <div className="border-b border-white/40" />
                    <div className="border-r border-white/40" />
                    <div className="border-r border-b border-white/40" />
                    <div />
                  </div>

                  {/* Live Video Feed with Filter Profile & Front Mirroring */}
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`w-full h-full object-cover transition-all duration-200 ${
                      isCameraActive ? 'opacity-100' : 'opacity-0'
                    }`}
                    style={{
                      transform: facingMode === 'user' ? 'scaleX(-1)' : 'none',
                      filter: FILTER_CONFIG[activeFilter].css,
                    }}
                  />

                  {/* Minimalist Connection Prompt */}
                  {!isCameraActive && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center space-y-3 z-20">
                      <Camera size={22} strokeWidth={1.5} className="text-neutral-500" />
                      <div className="max-w-xs space-y-1 px-2">
                        <h3 className="font-sans text-xs font-medium text-white">
                          {t('camera_app.activate_viewfinder')}
                        </h3>
                        <p className="font-sans text-[11px] leading-relaxed text-neutral-500 line-clamp-2">
                          {cameraError || t('camera_app.viewfinder_desc')}
                        </p>
                      </div>
                      <button
                        onClick={() => startCamera(facingMode)}
                        disabled={isLoadingCamera}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[10px] bg-white px-3.5 py-2 font-sans text-xs font-medium text-black transition-colors hover:bg-neutral-200 active:opacity-80"
                      >
                        <RefreshCw size={12} className={isLoadingCamera ? 'animate-spin' : ''} />
                        <span>{isLoadingCamera ? t('camera_app.connecting') : t('camera_app.open_camera')}</span>
                      </button>
                    </div>
                  )}

                  {/* Aspect Ratio Capsule Switcher (Top Left Corner) */}
                  <div className="absolute top-3 left-3 z-30">
                    <button
                      type="button"
                      onClick={handleCycleAspectRatio}
                      className="flex cursor-pointer items-center rounded-[6px] border border-white/15 bg-black/50 px-2 py-0.5 font-mono text-[10px] tracking-wider text-white backdrop-blur-md transition-colors hover:bg-black/70"
                      title={t('camera_app.aspect_ratio_title')}
                      aria-label={t('camera_app.aspect_ratio_aria', { ratio: aspectRatio })}
                    >
                      {aspectRatio}
                    </button>
                  </div>

                  {/* Recording Timer Capsule Overlay (Top Center) */}
                  {isRecording && (
                    <div className="absolute top-3 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1.5 rounded-[6px] bg-red-600/90 px-2 py-0.5 font-mono text-[10px] text-white backdrop-blur-md">
                      <span className="h-1.5 w-1.5 rounded-full bg-white" />
                      <span>REC {formatTimer(recordSeconds)}</span>
                    </div>
                  )}

                  {/* Active Filter Profile Indicator (Top Right Corner) */}
                  {activeFilter !== 'natural' && (
                    <div className="absolute top-3 right-3 z-30 rounded-[6px] border border-white/15 bg-black/50 px-2 py-0.5 font-mono text-[10px] text-neutral-200 backdrop-blur-md">
                      {FILTER_CONFIG[activeFilter].label}
                    </div>
                  )}
                </div>
              </div>
            </main>

            {/* Curated Cinematic Profiles Slider */}
            {isFilterBarOpen && (
              <div className="w-full flex justify-center px-4 pb-2 z-40 animate-fadeIn">
                <div className="flex items-center gap-0.5 rounded-[10px] border border-white/[0.10] bg-[#121214]/90 p-0.5 backdrop-blur-xl">
                  {(Object.keys(FILTER_CONFIG) as FilterPreset[]).map((preset) => {
                    const conf = FILTER_CONFIG[preset];
                    const isSelected = activeFilter === preset;
                    return (
                      <button
                        key={preset}
                        onClick={() => handleSelectFilter(preset)}
                        className={`rounded-[8px] px-3 py-1.5 font-sans text-[11px] font-medium transition-colors ${
                          isSelected
                            ? 'bg-white text-black'
                            : 'text-neutral-400 hover:bg-white/[0.06] hover:text-white'
                        }`}
                      >
                        {conf.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Bottom Camera Console */}
            <footer className="w-full bg-[#08080A]/90 backdrop-blur-xl border-t border-white/[0.08] px-4 sm:px-8 py-2.5 flex flex-col items-center gap-1.5 z-30 shrink-0">
              {/* PHOTO ↔ VIDEO Mode Switcher */}
              <div className="flex items-center gap-4 font-mono text-[10px] tracking-[0.18em]">
                {(['PHOTO', 'VIDEO'] as const).map((mode) => {
                  const isActive = cameraMode === mode;
                  return (
                    <button
                      key={mode}
                      onClick={() => {
                        if (!isRecording) setCameraMode(mode);
                      }}
                      disabled={isRecording}
                      className={`py-0.5 transition-colors ${
                        isActive
                          ? mode === 'VIDEO'
                            ? 'text-[#E8212B]'
                            : 'text-white'
                          : 'text-neutral-500 hover:text-neutral-300'
                      }`}
                    >
                      {mode}
                    </button>
                  );
                })}
              </div>

              {/* Action Row */}
              <div className="w-full flex items-center justify-between">
                {/* Album Thumbnail Opener: Navigasi langsung ke Halaman Album */}
                <div className="w-20 flex items-center justify-start">
                  <button
                    onClick={() => switchPage('camera-albums', 'album')}
                    className={`relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-[10px] border transition-colors ${
                      lastCaptured
                        ? 'cursor-pointer border-white/25 bg-black/60 hover:border-white/60'
                        : 'cursor-pointer border-white/10 bg-white/[0.02] hover:border-white/30'
                    }`}
                    title={t('camera_app.open_album')}
                    aria-label={t('camera_app.open_album')}
                  >
                    {lastCaptured ? (
                      lastCaptured.type === 'video' ? (
                        <div className="w-full h-full bg-[#161618] flex items-center justify-center text-white">
                          <Play size={16} fill="white" />
                        </div>
                      ) : (
                        <img
                          src={lastCaptured.dataUrl}
                          alt={t('camera_app.thumbnail_alt')}
                          className="w-full h-full object-cover"
                        />
                      )
                    ) : (
                      <Folder size={18} className="text-neutral-400" strokeWidth={1.5} />
                    )}
                    {albumItems.length > 0 && (
                      <span className="absolute right-0 bottom-0 flex h-3.5 min-w-3.5 items-center justify-center rounded-[4px] bg-[#E8212B] px-0.5 font-mono text-[8px] text-white">
                        {albumItems.length}
                      </span>
                    )}
                  </button>
                </div>

                {/* Shutter Button (Center) */}
                <div className="flex flex-col items-center justify-center">
                  <button
                    onClick={handleShutter}
                    disabled={!isCameraActive}
                    className={`flex h-14 w-14 items-center justify-center rounded-full border-2 p-1 transition-all duration-100 sm:h-16 sm:w-16 ${
                      cameraMode === 'VIDEO'
                        ? isRecording
                          ? 'border-red-500'
                          : 'border-white/80 hover:border-white'
                        : 'border-white/80 hover:border-white active:scale-90'
                    } ${!isCameraActive ? 'cursor-not-allowed border-white/20 opacity-40' : 'cursor-pointer'}`}
                    title={cameraMode === 'VIDEO' ? (isRecording ? t('camera_app.stop_record') : t('camera_app.start_record')) : t('camera_app.take_photo_space')}
                    aria-label={t('camera_app.shutter_btn')}
                  >
                    <div
                      className={`transition-all duration-100 ${
                        cameraMode === 'VIDEO'
                          ? isRecording
                            ? 'w-7 h-7 rounded-[10px] bg-red-600'
                            : 'w-full h-full rounded-full bg-red-600 active:scale-90'
                          : 'w-full h-full rounded-full bg-white active:scale-90 shadow-lg'
                      }`}
                    />
                  </button>
                  <span className="mt-1 hidden font-mono text-[9px] uppercase tracking-widest text-neutral-600 md:block">
                    Spacebar
                  </span>
                </div>

                {/* Controls (Right): Filter & Flip */}
                <div className="flex w-20 items-center justify-end gap-1.5">
                  <button
                    onClick={openFilterBar}
                    className={`flex h-9 w-9 items-center justify-center rounded-[10px] border transition-colors ${
                      isFilterBarOpen || activeFilter !== 'natural'
                        ? 'border-white bg-white text-black'
                        : 'border-white/10 bg-white/[0.04] text-white hover:bg-white/[0.08]'
                    }`}
                    title={t('camera_app.filter_profiles')}
                    aria-label={t('camera_app.filter_label')}
                  >
                    <Sparkles size={18} strokeWidth={1.6} />
                  </button>

                  <button
                    onClick={handleFlipCamera}
                    className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/10 bg-white/[0.04] text-white transition-colors hover:bg-white/[0.08] active:opacity-70"
                    title={t('camera_app.flip_camera')}
                    aria-label={t('camera_app.switch_camera')}
                  >
                    <FlipHorizontal size={18} strokeWidth={1.6} />
                  </button>
                </div>
              </div>
            </footer>
          </div>
        )}

        {/* ========================================================================= */}
        {/* HALAMAN 2: ALBUM MEDIA TERSENDIRI (#album)                                */}
        {/* ========================================================================= */}
        {activePage === 'album' && (
          <div className="w-full h-full flex flex-col flex-1 min-h-0 overflow-y-auto select-text animate-fadeIn bg-[#0A0A0C]">
            <main className="mx-auto w-full max-w-2xl space-y-5 p-4 pb-24 sm:p-6">
              {/* Header */}
              <header className="space-y-4 border-b border-white/[0.08] pb-5">
                <div className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-500">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#E8212B]" />
                    <span className="truncate">{t('camera_app.album_badge')}</span>
                  </span>
                  <span className="shrink-0">{albumItems.length}</span>
                </div>

                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="max-w-xl space-y-2">
                    <h1 className="font-sans text-xl font-semibold tracking-tight text-[#EDEDED] sm:text-2xl">
                      {t('camera_app.album_title')}
                    </h1>
                    <p className="font-sans text-sm leading-relaxed text-neutral-500">
                      {t('camera_app.album_desc')}
                    </p>
                  </div>

                  <button
                    onClick={() => switchPage('camera-viewfinder', 'camera')}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-[10px] border border-white/[0.10] px-3 py-1.5 text-xs font-medium text-neutral-200 transition-colors hover:bg-white/[0.04]"
                  >
                    <Camera size={12} strokeWidth={1.75} />
                    <span>{t('camera_app.open_camera')}</span>
                  </button>
                </div>
              </header>

              {/* Filter Kategori */}
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: t('camera_app.filter_all_count', { count: albumItems.length }) },
                    {
                      id: 'photo',
                      label: t('camera_app.filter_photo_count', {
                        count: albumItems.filter((i) => i.type === 'photo').length,
                      }),
                    },
                    {
                      id: 'video',
                      label: t('camera_app.filter_video_count', {
                        count: albumItems.filter((i) => i.type === 'video').length,
                      }),
                    },
                  ] as const
                ).map((option) => (
                  <button
                    key={option.id}
                    onClick={() => setAlbumMediaTypeFilter(option.id)}
                    className={`rounded-[10px] border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      albumMediaTypeFilter === option.id
                        ? 'border-transparent bg-white text-black'
                        : 'border-white/[0.10] text-neutral-400 hover:bg-white/[0.04] hover:text-white'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              {/* Media Grid Section */}
              {filteredAlbumItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 rounded-[15px] border border-white/[0.08] p-12 text-center">
                  <Camera size={24} strokeWidth={1.5} className="text-neutral-500" />
                  <div className="max-w-sm space-y-1">
                    <h2 className="font-sans text-sm font-medium text-white">
                      {t('camera_app.album_empty_title')}
                    </h2>
                    <p className="font-sans text-xs leading-relaxed text-neutral-500">
                      {t('camera_app.album_empty_desc')}
                    </p>
                  </div>
                  <button
                    onClick={() => switchPage('camera-viewfinder', 'camera')}
                    className="inline-flex items-center gap-1.5 rounded-[10px] bg-white px-3.5 py-2 text-xs font-medium text-black transition-colors hover:bg-neutral-200"
                  >
                    <Camera size={12} strokeWidth={1.75} />
                    <span>{t('camera_app.start_shooting')}</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {filteredAlbumItems.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => setActiveLightboxItem(item)}
                      className="group relative aspect-square cursor-pointer overflow-hidden rounded-[15px] border border-white/[0.08] bg-[#161618] transition-colors hover:border-white/25"
                    >
                      {item.type === 'video' ? (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-black/80 text-white">
                          <Play size={16} fill="white" />
                          <span className="font-mono text-[9px] uppercase tracking-wider text-neutral-400">VIDEO</span>
                        </div>
                      ) : (
                        <img
                          src={item.dataUrl}
                          alt="Album media capture"
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      )}

                      {/* Metadata strip */}
                      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-black/60 px-2 py-1 font-mono text-[9px] text-neutral-300 backdrop-blur-sm opacity-0 transition-opacity group-hover:opacity-100">
                        <span>{item.timestamp}</span>
                        <span className="truncate">{item.filterName}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Kembali ke Kamera */}
              <button
                onClick={() => switchPage('camera-viewfinder', 'camera')}
                className="group flex w-full items-center justify-between gap-4 rounded-[15px] border border-white/[0.08] p-4 text-left transition-colors hover:bg-white/[0.03]"
              >
                <div className="min-w-0 space-y-0.5">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-500">
                    {t('camera_app.back_to_viewfinder_label')}
                  </span>
                  <span className="block truncate font-sans text-sm font-medium text-white">
                    {t('camera_app.back_to_viewfinder_sub')}
                  </span>
                </div>
                <ArrowRight size={15} className="shrink-0 text-neutral-500 transition-transform group-hover:translate-x-0.5" />
              </button>
            </main>
          </div>
        )}

        {/* ========================================================================= */}
        {/* LIGHTBOX VIEWER MODAL (Full Resolution with 3 Essential Actions)           */}
        {/* ========================================================================= */}
        {activeLightboxItem && (
          <div className="absolute inset-0 z-50 flex flex-col bg-black/95 p-4 text-white backdrop-blur-xl animate-fadeIn sm:p-6">
            {/* Top Bar with 3 Actions */}
            <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
              <div className="flex min-w-0 items-center gap-2 font-mono text-[10px] text-neutral-400">
                <span className="truncate">
                  {activeLightboxItem.date} · {activeLightboxItem.timestamp}
                </span>
                <span className="hidden shrink-0 text-neutral-600 sm:inline">·</span>
                <span className="hidden shrink-0 sm:inline">{activeLightboxItem.filterName}</span>
              </div>

              {/* 3 Essential Actions: [Download] [Delete] [Close] */}
              <div className="flex shrink-0 items-center gap-1.5">
                <a
                  href={activeLightboxItem.dataUrl}
                  download={`rasfalz-${activeLightboxItem.type}-${activeLightboxItem.id}.${
                    activeLightboxItem.type === 'video' ? 'webm' : 'jpg'
                  }`}
                  className="inline-flex items-center gap-1.5 rounded-[10px] bg-white px-3 py-1.5 text-xs font-medium text-black transition-colors hover:bg-neutral-200"
                >
                  <Download size={12} strokeWidth={1.75} />
                  <span>{t('camera_app.download_file')}</span>
                </a>

                <button
                  onClick={() => handleDeleteItem(activeLightboxItem.id)}
                  className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-white/[0.08] text-neutral-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
                  title={t('camera_app.delete_media')}
                  aria-label={t('camera_app.delete_label')}
                >
                  <Trash2 size={14} strokeWidth={1.75} />
                </button>

                <button
                  onClick={() => setActiveLightboxItem(null)}
                  className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-white/[0.08] text-neutral-400 transition-colors hover:bg-white/[0.06] hover:text-white"
                  title={t('camera_app.back_label')}
                  aria-label={t('camera_app.back_label')}
                >
                  <X size={14} strokeWidth={1.75} />
                </button>
              </div>
            </div>

            {/* Media Canvas Stage */}
            <div className="relative flex flex-1 min-h-0 items-center justify-center py-4">
              {activeLightboxItem.type === 'video' ? (
                <video
                  src={activeLightboxItem.dataUrl}
                  controls
                  autoPlay
                  className="max-h-full max-w-full rounded-[15px] border border-white/10"
                />
              ) : (
                <img
                  src={activeLightboxItem.dataUrl}
                  alt="Photography capture"
                  className="max-h-full max-w-full rounded-[15px] border border-white/10 object-contain"
                />
              )}

              {/* Navigation Carousel if > 1 Item */}
              {albumItems.length > 1 && (
                <>
                  <button
                    onClick={() => {
                      const idx = albumItems.indexOf(activeLightboxItem);
                      const prevIdx = (idx - 1 + albumItems.length) % albumItems.length;
                      setActiveLightboxItem(albumItems[prevIdx]);
                    }}
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 border border-white/20 text-white flex items-center justify-center transition-all"
                    title={t('camera_app.prev_media')}
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <button
                    onClick={() => {
                      const idx = albumItems.indexOf(activeLightboxItem);
                      const nextIdx = (idx + 1) % albumItems.length;
                      setActiveLightboxItem(albumItems[nextIdx]);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 border border-white/20 text-white flex items-center justify-center transition-all"
                    title={t('camera_app.next_media')}
                  >
                    <ChevronRight size={18} />
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
};

export default CameraApp;

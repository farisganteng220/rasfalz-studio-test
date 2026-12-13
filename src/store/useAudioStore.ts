import { create } from 'zustand';
import { MusicTrack } from '../types';
import { youtubeAudioBridge, extractYouTubeId } from '../utils/youtubeAudioBridge';

export interface AudioStoreState {
  currentTrack: MusicTrack;
  playlist: MusicTrack[];
  isPlaying: boolean;
  isBuffering: boolean;
  isReady: boolean;
  progress: number; // 0 to 100
  currentTime: number; // in seconds
  duration: number; // in seconds
  volume: number; // 0 to 1
  isMuted: boolean;
  isShuffle: boolean;
  isRepeat: boolean;
  showVideoPiP: boolean;

  // Actions
  playTrack: (track: MusicTrack) => void;
  togglePlay: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  seek: (percent: number) => void;
  setVolume: (val: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  setShowVideoPiP: (show: boolean) => void;
  setPlayerReady: (ready: boolean) => void;
  setPlaying: (playing: boolean) => void;
  addTrackFromYouTube: (
    urlOrId: string,
    customTitle?: string,
    customArtist?: string
  ) => { success: boolean; error?: string };
  loadPlaylist: (tracks: MusicTrack[], startTrack?: MusicTrack) => void;
  /** Merge tracks managed by the Telegram bot (ids start with `music-`). */
  syncServerTracks: (tracks: MusicTrack[]) => void;
}

/** Daftar lagu awal kosong. Lagu hanya berasal dari Supabase atau bot. */
export const TRACK_LIST: MusicTrack[] = [];

/** Lagu kosong, dipakai sebelum data Supabase datang. */
export const EMPTY_TRACK: MusicTrack = {
  id: '',
  title: '',
  artist: '',
  album: '',
  duration: 0,
  youtubeId: '',
  youtubeUrl: '',
  coverUrl: '',
  lyrics: [],
};

export const useAudioStore = create<AudioStoreState>((set, get) => ({
  currentTrack: EMPTY_TRACK,
  playlist: TRACK_LIST,
  isPlaying: false,
  isBuffering: false,
  isReady: false,
  progress: 0,
  currentTime: 0,
  duration: 0,
  volume: 0.8,
  isMuted: false,
  isShuffle: false,
  isRepeat: false,
  showVideoPiP: false,

  setPlayerReady: (ready) => set({ isReady: ready }),
  setPlaying: (playing) => set({ isPlaying: playing }),
  setShowVideoPiP: (show) => set({ showVideoPiP: show }),

  playTrack: (track) => {
    set({
      currentTrack: track,
      isPlaying: true,
      progress: 0,
      currentTime: 0,
      duration: track.duration,
    });

    if (youtubeAudioBridge.player && track.youtubeId) {
      try {
        youtubeAudioBridge.player.loadVideoById({
          videoId: track.youtubeId,
          startSeconds: 0,
        });
        youtubeAudioBridge.player.playVideo();
      } catch (err) {
        console.warn('Failed to load video in bridge:', err);
      }
    }
  },

  togglePlay: () => {
    const { isPlaying, currentTrack } = get();
    const nextState = !isPlaying;
    set({ isPlaying: nextState });

    if (youtubeAudioBridge.player) {
      try {
        if (nextState) {
          youtubeAudioBridge.player.playVideo();
        } else {
          youtubeAudioBridge.player.pauseVideo();
        }
      } catch (err) {
        console.warn('Bridge toggle play error:', err);
      }
    } else if (nextState && currentTrack.youtubeId) {
      // If player wasn't initialized yet, try to load
      console.info('Player warming up...');
    }
  },

  nextTrack: () => {
    const { playlist, currentTrack, isShuffle } = get();
    if (!playlist.length) return;
    let nextIndex = playlist.findIndex((t) => t.id === currentTrack.id) + 1;
    if (isShuffle) {
      nextIndex = Math.floor(Math.random() * playlist.length);
    } else if (nextIndex >= playlist.length) {
      nextIndex = 0;
    }
    const next = playlist[nextIndex];
    get().playTrack(next);
  },

  prevTrack: () => {
    const { playlist, currentTrack } = get();
    if (!playlist.length) return;
    let prevIndex = playlist.findIndex((t) => t.id === currentTrack.id) - 1;
    if (prevIndex < 0) prevIndex = playlist.length - 1;
    const prev = playlist[prevIndex];
    get().playTrack(prev);
  },

  seek: (percent) => {
    const { currentTrack, duration } = get();
    const safeDuration = duration > 0 ? duration : currentTrack.duration;
    const targetSeconds = (percent / 100) * safeDuration;

    set({ progress: percent, currentTime: targetSeconds });

    if (youtubeAudioBridge.player && typeof youtubeAudioBridge.player.seekTo === 'function') {
      try {
        youtubeAudioBridge.player.seekTo(targetSeconds, true);
      } catch (err) {
        console.warn('Bridge seek error:', err);
      }
    }
  },

  setVolume: (val) => {
    const clamped = Math.max(0, Math.min(1, val));
    set({ volume: clamped, isMuted: clamped === 0 });

    if (youtubeAudioBridge.player && typeof youtubeAudioBridge.player.setVolume === 'function') {
      try {
        youtubeAudioBridge.player.setVolume(Math.round(clamped * 100));
        if (clamped === 0) {
          youtubeAudioBridge.player.mute();
        } else {
          youtubeAudioBridge.player.unMute();
        }
      } catch (err) {
        console.warn('Bridge volume error:', err);
      }
    }
  },

  toggleMute: () => {
    const nextMuted = !get().isMuted;
    set({ isMuted: nextMuted });

    if (youtubeAudioBridge.player) {
      try {
        if (nextMuted) {
          youtubeAudioBridge.player.mute();
        } else {
          youtubeAudioBridge.player.unMute();
          youtubeAudioBridge.player.setVolume(Math.round(get().volume * 100));
        }
      } catch (err) {
        console.warn('Bridge mute error:', err);
      }
    }
  },

  toggleShuffle: () => set((state) => ({ isShuffle: !state.isShuffle })),
  toggleRepeat: () => set((state) => ({ isRepeat: !state.isRepeat })),

  addTrackFromYouTube: (urlOrId, customTitle, customArtist) => {
    const videoId = extractYouTubeId(urlOrId);
    if (!videoId) {
      return { success: false, error: 'URL atau Video ID YouTube tidak valid!' };
    }

    const { playlist } = get();
    const existing = playlist.find((t) => t.youtubeId === videoId);
    if (existing) {
      get().playTrack(existing);
      return { success: true };
    }

    const newTrack: MusicTrack = {
      id: `custom-yt-${Date.now()}`,
      title: customTitle?.trim() || `YouTube Track (${videoId})`,
      artist: customArtist?.trim() || 'YouTube Music Stream',
      album: 'Custom Playlist',
      duration: 210, // will sync dynamically upon playback
      youtubeId: videoId,
      youtubeUrl: `https://music.youtube.com/watch?v=${videoId}`,
      coverUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
      lyrics: [
        { time: 0, text: '♪ Streaming live audio directly from YouTube Music ♪' },
      ],
    };

    set({ playlist: [newTrack, ...playlist] });
    get().playTrack(newTrack);
    return { success: true };
  },

  loadPlaylist: (tracks, startTrack) => {
    if (!tracks || tracks.length === 0) return;
    set({ playlist: tracks });
    const target = startTrack || tracks[0];
    get().playTrack(target);
  },

  syncServerTracks: (tracks) => {
    const { playlist, currentTrack, duration } = get();
    const serverIds = new Set(tracks.map((track) => track.id));
    const baseTracks = playlist.filter(
      (track) => !track.id.startsWith('music-') || serverIds.has(track.id)
    );
    const baseOnly = baseTracks.filter((track) => !track.id.startsWith('music-'));
    const nextPlaylist = [...tracks, ...baseOnly];
    if (nextPlaylist.length === 0) {
      set({ playlist: [], currentTrack: EMPTY_TRACK, isPlaying: false, duration: 0 });
      return;
    }

    const replacement = tracks.find((track) => track.id === currentTrack.id);
    if (replacement) {
      set({
        playlist: nextPlaylist,
        currentTrack: replacement,
        duration: replacement.duration || duration,
      });
      return;
    }

    const removedCurrent =
      currentTrack.id.startsWith('music-') && !serverIds.has(currentTrack.id);
    if (removedCurrent) {
      const fallback = nextPlaylist[0];
      set({
        playlist: nextPlaylist,
        currentTrack: fallback,
        isPlaying: false,
        duration: fallback.duration,
      });
      return;
    }

    set({ playlist: nextPlaylist });
  },
}));

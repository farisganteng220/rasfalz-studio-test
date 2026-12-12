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

export const TRACK_LIST: MusicTrack[] = [
  {
    id: 'track-resonance',
    title: 'Resonance',
    artist: 'HOME',
    album: 'Odyssey',
    duration: 212,
    youtubeId: '8GW6sLrK40k',
    youtubeUrl: 'https://music.youtube.com/watch?v=8GW6sLrK40k',
    coverUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=400&q=80',
    lyrics: [
      { time: 0, text: '♪ Dreamy synth chords flowing into the space ♪' },
      { time: 28, text: 'Warm analog nostalgia awakening the mind' },
      { time: 64, text: 'Midnight horizons glowing beneath the digital dusk' },
      { time: 110, text: 'Drifting freely through pure electronic resonance' },
      { time: 160, text: 'Harmonic echoes fading gently into twilight' },
    ],
  },
  {
    id: 'track-afterdark',
    title: 'After Dark',
    artist: 'Mr.Kitty',
    album: 'Time',
    duration: 257,
    youtubeId: 'waAlgFq9Xq8',
    youtubeUrl: 'https://music.youtube.com/watch?v=waAlgFq9Xq8',
    coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=400&q=80',
    lyrics: [
      { time: 4, text: 'I see you, you see me' },
      { time: 33, text: 'How pleasant, this feeling' },
      { time: 50, text: 'The moment you hold me, I miss you already' },
      { time: 75, text: 'As we dance until the morning light' },
      { time: 120, text: 'Another heartbeat racing in the dark' },
    ],
  },
  {
    id: 'track-midnightcity',
    title: 'Midnight City',
    artist: 'M83',
    album: "Hurry Up, We're Dreaming",
    duration: 244,
    youtubeId: 'dX3k_QDnzHE',
    youtubeUrl: 'https://music.youtube.com/watch?v=dX3k_QDnzHE',
    coverUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=400&q=80',
    lyrics: [
      { time: 10, text: 'Waiting in a car, waiting for a ride in the dark' },
      { time: 35, text: 'The night city grows, look and see her eyes, they glow' },
      { time: 70, text: 'Waiting in a car, waiting for a ride in the dark' },
      { time: 110, text: 'The city is my church, it wraps in the twilight' },
      { time: 180, text: '♪ Iconic saxophone climax echoing over the city ♪' },
    ],
  },
  {
    id: 'track-somethingaboutus',
    title: 'Something About Us',
    artist: 'Daft Punk',
    album: 'Discovery',
    duration: 232,
    youtubeId: 'em0MknB6wFo',
    youtubeUrl: 'https://music.youtube.com/watch?v=em0MknB6wFo',
    coverUrl: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&w=400&q=80',
    lyrics: [
      { time: 12, text: 'It might not be the right time' },
      { time: 28, text: 'I might not be the right one' },
      { time: 44, text: 'But there is something about us I want to say' },
      { time: 65, text: 'Because there is something between us anyway' },
      { time: 120, text: 'I need you more than anything in my life' },
    ],
  },
  {
    id: 'track-goldenhour',
    title: 'golden hour',
    artist: 'JVKE',
    album: 'this is what ____ feels like',
    duration: 209,
    youtubeId: 'PEM0Vs8jf1w',
    youtubeUrl: 'https://music.youtube.com/watch?v=PEM0Vs8jf1w',
    coverUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=400&q=80',
    lyrics: [
      { time: 10, text: 'It was just two lovers, sittin in the car, listenin to Blonde' },
      { time: 30, text: 'Fallin for each other, pink and orange skies' },
      { time: 50, text: 'Feelin super glitter, luv was in the air' },
      { time: 65, text: 'Shes got glitter for skin, my radiant golden hour' },
      { time: 115, text: 'I dont need no sleep, Im already dreamin' },
    ],
  },
  {
    id: 'track-lofisynth',
    title: 'Synthwave Radio (Chill Beats)',
    artist: 'Lofi Girl Sound Lab',
    album: 'Midnight Drive',
    duration: 280,
    youtubeId: '4xDzrJKXOOY',
    youtubeUrl: 'https://music.youtube.com/watch?v=4xDzrJKXOOY',
    coverUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=400&q=80',
    lyrics: [
      { time: 5, text: 'Relaxing retro synthesizer harmonies' },
      { time: 45, text: 'Coding flow and serene late-night ambient' },
      { time: 95, text: 'Smooth lofi kicks and mellow filters' },
      { time: 160, text: 'Subtle electronic bliss in loop' },
    ],
  },
];

export const useAudioStore = create<AudioStoreState>((set, get) => ({
  currentTrack: TRACK_LIST[0],
  playlist: TRACK_LIST,
  isPlaying: false,
  isBuffering: false,
  isReady: false,
  progress: 0,
  currentTime: 0,
  duration: TRACK_LIST[0].duration,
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
    if (nextPlaylist.length === 0) return;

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

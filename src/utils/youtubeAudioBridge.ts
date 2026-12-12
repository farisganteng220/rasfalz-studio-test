// Singleton bridge connecting React Zustand store with YouTube IFrame Player API

import type { MusicTrack } from '../types';

export interface YouTubePlayerRef {
  playVideo: () => void;
  pauseVideo: () => void;
  loadVideoById: (options: { videoId: string; startSeconds?: number } | string) => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  setVolume: (volume: number) => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  getVolume: () => number;
  getPlayerState: () => number;
  getCurrentTime: () => number;
  getDuration: () => number;
}

export interface YouTubeAudioBridge {
  player: YouTubePlayerRef | null;
  onPlayStateChange?: (shouldPlay: boolean) => void;
  onSeek?: (percent: number) => void;
  onVolumeChange?: (volume: number) => void;
  onLoadTrack?: (track: MusicTrack) => void;
}

export const youtubeAudioBridge: YouTubeAudioBridge = {
  player: null,
};

/**
 * Extracts YouTube video ID from various URL formats including:
 * - https://music.youtube.com/watch?v=VIDEO_ID
 * - https://www.youtube.com/watch?v=VIDEO_ID
 * - https://youtu.be/VIDEO_ID
 * - plain 11-char ID
 */
export function extractYouTubeId(urlOrId: string): string | null {
  if (!urlOrId) return null;
  const trimmed = urlOrId.trim();

  // Plain 11-char ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  // YouTube / YouTube Music URL
  const regExp = /^.*(?:youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = trimmed.match(regExp);

  if (match && match[1] && match[1].length === 11) {
    return match[1];
  }

  return null;
}

export type VideoQuality = "auto" | "2160p" | "1440p" | "1080p" | "720p" | "480p" | "360p" | "240p" | "144p";

export interface UserPreferences {
  isFavoritesPublic: boolean;
  showFullName: boolean;
  autoplayNextEpisode: boolean;
  defaultQuality: VideoQuality;
  notifyNewEpisodes: boolean;
}

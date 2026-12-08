export type SocialPlatform = "facebook" | "instagram" | "tiktok" | "twitter" | "x";

export interface SocialProfile {
  platform: SocialPlatform;
  href: string;
  label: string;
}

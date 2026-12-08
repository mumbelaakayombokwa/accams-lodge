export type SocialPlatform = "facebook" | "instagram" | "twitter" | "x";

export interface SocialProfile {
  platform: SocialPlatform;
  href: string;
  label: string;
}

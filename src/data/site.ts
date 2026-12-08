import type { SocialProfile } from "../types/site";

export const FACILITIES = [
  "Outside Catering",
  "Hosting of Events",
  "Conference Facilities",
  "Restaurant",
  "Bar Facility",
  "Swimming Pool",
  "Accommodation Facilities",
] as const;

export const SOCIAL_PROFILES = [
  {
    platform: "tiktok",
    href: "https://www.tiktok.com/@acamms.lodge",
    label: "Acamm's Lodge on TikTok",
  },
  {
    platform: "facebook",
    href: "https://web.facebook.com/p/Acamms-lodge-and-gardens-zambia-61592244339130/",
    label: "Acamm's Lodge and Gardens on Facebook",
  },
] satisfies SocialProfile[];

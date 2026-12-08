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

// Add only official profile URLs here; the footer renders icons from this list.
export const SOCIAL_PROFILES = [] satisfies SocialProfile[];

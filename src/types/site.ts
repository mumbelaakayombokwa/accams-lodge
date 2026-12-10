export type SocialPlatform = "facebook" | "instagram" | "tiktok" | "twitter" | "x";

export interface SocialProfile {
  platform: SocialPlatform;
  href: string;
  label: string;
}

export interface SiteNavigationItem {
  label: string;
  href: string;
  number?: string;
}

export interface SiteContent {
  eventTypes: readonly string[];
  brand: {
    name: string;
    tagline: string;
    accessibleName: string;
    logo: string;
  };
  header: {
    bookingLabel: string;
    menuLabel: string;
    closeMenuLabel: string;
    bookingMenuLabel: string;
    primaryNavigation: SiteNavigationItem[];
    chapterNavigation: SiteNavigationItem[];
    expandedNavigation: SiteNavigationItem[];
  };
  hero: {
    eyebrow: string;
    title: string;
    description: string;
    actionLabel: string;
    slidesLabel: string;
    slides: { src: string; alt: string }[];
    coordinates: [string, string];
  };
  lodge: {
    eyebrow: string;
    title: string;
    description: string;
    stats: { value: string; label: string }[];
    image: { src: string; alt: string; caption: string };
  };
  footer: {
    socialTitle: string;
    facilitiesTitle: string;
    backToTopLabel: string;
  };
}

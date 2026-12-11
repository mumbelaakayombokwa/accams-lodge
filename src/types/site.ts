import type { ImageSlide } from "./media";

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
  contact: {
    receptionPhone: string;
    whatsappNumber: string;
    email: string;
    receptionHours: string;
    checkIn: string;
    checkOut: string;
    stayNotes: readonly string[];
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
    slides: ImageSlide[];
    locationLabel: string;
  };
  lodge: {
    eyebrow: string;
    title: string;
    description: string;
    stats: { value: string; label: string }[];
    image: { src: string; alt: string; caption: string };
  };
  accommodation: {
    eyebrow: string;
    title: string;
    description: string;
    bookingNote: string;
    amenities: readonly string[];
  };
  residentFacilities: {
    eyebrow: string;
    title: string;
    description: string;
    benefits: readonly { name: string; description: string }[];
    additionalAmenities: readonly string[];
    availabilityNote: string;
    image: { src: string; alt: string; caption: string };
  };
  dining: {
    eyebrow: string;
    title: string;
    description: string;
    services: readonly string[];
    contactLabel: string;
    image: { src: string; alt: string; caption: string };
  };
  events: {
    eyebrow: string;
    title: string;
    offerings: readonly {
      type: string;
      eyebrow: string;
      title: string;
      description: string;
      actionLabel: string;
      image: { src: string; alt: string };
    }[];
  };
  services: readonly string[];
  footer: {
    socialTitle: string;
    facilitiesTitle: string;
    backToTopLabel: string;
  };
}

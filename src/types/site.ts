import type { ImageMetadata } from "astro";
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
    fullName: string;
    accessibleName: string;
    logo: ImageMetadata;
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
    expandedNavigation: SiteNavigationItem[];
  };
  lodge: {
    eyebrow: string;
    title: string;
    description: string;
    stats: { value: string; label: string }[];
    gallery: {
      label: string;
      images: ImageSlide[];
    };
  };
  accommodation: {
    eyebrow: string;
    title: string;
    description: string;
    bookingNote: string;
    amenities: readonly string[];
    image: { src: ImageMetadata; alt: string };
  };
  residentFacilities: {
    eyebrow: string;
    title: string;
    description: string;
    benefits: readonly { name: string; description: string }[];
    additionalAmenities: readonly string[];
    availabilityNote: string;
    image: { src: ImageMetadata; alt: string; caption: string };
  };
  dining: {
    eyebrow: string;
    title: string;
    description: string;
    services: readonly string[];
    contactLabel: string;
    image: { src: ImageMetadata; alt: string; caption: string };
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
      image: { src: ImageMetadata; alt: string };
    }[];
  };
  services: readonly string[];
  footer: {
    socialTitle: string;
    facilitiesTitle: string;
    backToTopLabel: string;
  };
}

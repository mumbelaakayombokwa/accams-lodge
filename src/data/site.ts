import type { SiteContent, SocialProfile } from "../types/site";
import logo from "../assets/images/acamm-logo.png";
import accommodationRoom from "../assets/images/reference/accommodation-room.jpg";
import accommodationSuite from "../assets/images/reference/accommodation-suite.jpg";
import outdoorPool from "../assets/images/reference/outdoor-pool.jpg";
import restaurantTable from "../assets/images/reference/restaurant-table.jpg";
import conferenceRoom from "../assets/images/acamms-conference.jpg";
import celebrationVenue from "../assets/images/reference/celebration-venue.jpg";
import gardenVilla from "../assets/images/reference/garden-villa.jpg";
import lodgeExterior from "../assets/images/reference/lodge-exterior.jpg";
import heroRoom from "../assets/images/hero-room.jpg";

const RECEPTION_HOURS = "6 AM–9 PM";
const CHECK_IN_TIME = "2 PM–11:30 PM";
const CHECK_OUT_TIME = "11 AM";
const BRAND_PRIMARY = "ACAMM'S LODGE";
const BRAND_TAGLINE = "& GARDENS";
const BRAND_NAME = `${BRAND_PRIMARY} ${BRAND_TAGLINE}`;

export const SITE_CONTENT = {
  eventTypes: [
    "Wedding",
    "Birthday party",
    "Tea party",
    "Bridal party",
    "Cooperative function",
    "Conference or boardroom",
    "Workshop",
    "Outside catering",
    "Other",
  ],
  brand: {
    name: BRAND_PRIMARY,
    tagline: BRAND_TAGLINE,
    fullName: BRAND_NAME,
    accessibleName: `${BRAND_NAME} home`,
    logo,
  },
  contact: {
    receptionPhone: "+260 979 569 759",
    whatsappNumber: "260979569759",
    email: "acamms1@gmail.com",
    receptionHours: `Daily, ${RECEPTION_HOURS}`,
    checkIn: CHECK_IN_TIME,
    checkOut: CHECK_OUT_TIME,
    stayNotes: ["24-hour airport shuttle available on request; fees may apply.", "Pets are not allowed.", "Cribs are not available."],
  },
  header: {
    bookingLabel: "Enquire",
    menuLabel: "Menu",
    closeMenuLabel: "Close",
    bookingMenuLabel: "Ask about a stay",
    primaryNavigation: [
      { label: "Lodge", href: "#lodge" },
      { label: "Accommodation", href: "#rooms" },
      { label: "Resident facilities", href: "#wellness" },
      { label: "Restaurant & bar", href: "#gastro" },
      { label: "Events", href: "#events" },
      { label: "Contact", href: "#info" },
    ],
    expandedNavigation: [
      { number: "I", label: "Lodge", href: "#lodge" },
      { number: "II", label: "Accommodation", href: "#rooms" },
      { number: "III", label: "Resident facilities", href: "#wellness" },
      { number: "IV", label: "Restaurant & bar", href: "#gastro" },
      { number: "V", label: "Events", href: "#events" },
      { number: "VI", label: "Contact", href: "#info" },
      { number: "VII", label: "Guest reviews", href: "#reviews" },
      { number: "VIII", label: "Sign up / sign in", href: "#signup-or-signin" },
    ],
  },
  lodge: {
    eyebrow: BRAND_NAME,
    title: "A family-owned lodge in Roma.",
    description:
      `Explore the lodge through this gallery. ${BRAND_NAME} is set in the quiet surroundings of Roma, about a 10-minute drive from Arcades and Manda Hill malls, with locations in Lusaka, Mongu, and Kalabo.`,
    stats: [
      { value: "03", label: "Lodge locations" },
      { value: RECEPTION_HOURS, label: "Daily reception hours" },
    ],
    gallery: {
      label: `${BRAND_NAME} photo gallery`,
      images: [
        {
          src: accommodationRoom,
          alt: "Comfortably furnished guest room",
          label: "Accommodation",
          description: "Air-conditioned accommodation. Ask reception about availability at your chosen location.",
        },
        {
          src: accommodationSuite,
          alt: "Guest room with a separate sitting area",
          label: "A place to settle in",
          description: "Contact reception to confirm room availability and current rates.",
        },
        {
          src: outdoorPool,
          alt: "Outdoor swimming pool bordered by a garden",
          label: "Swimming",
          description: "Swimming is free for residents. Confirm availability at your chosen location.",
        },
        {
          src: restaurantTable,
          alt: "Restaurant table prepared for dining",
          label: "Restaurant and bar",
          description: "Ask reception about menus, service times, and outside catering.",
        },
        {
          src: conferenceRoom,
          alt: `Conference room at ${BRAND_NAME} in Roma, Lusaka`,
          label: "Meetings",
          description: "The Roma lodge has an executive conference room.",
        },
        {
          src: celebrationVenue,
          alt: "Banquet tables arranged in an event venue",
          label: "Events and functions",
          description: "Contact reception to discuss venue availability and arrangements.",
        },
        {
          src: gardenVilla,
          alt: "A garden framed by tropical greenery",
          label: "Garden setting",
          description: "A quiet garden setting for a pause between plans.",
        },
        {
          src: lodgeExterior,
          alt: "A lodge building set among palm trees",
          label: "A warm welcome",
          description: "Contact reception for directions to your chosen Acamms location.",
        },
      ],
    },
  },
  accommodation: {
    eyebrow: "Stay with us",
    title: "A comfortable place to settle in.",
    description:
      "Each stay includes air-conditioned accommodation. Speak with reception to confirm room availability and current rates at your chosen location.",
    bookingNote: `Check-in: ${CHECK_IN_TIME} · Check-out: ${CHECK_OUT_TIME}`,
    amenities: ["Private bathroom", "Refrigerator", "Free toiletries", "LCD TV", "Daily housekeeping"],
    image: {
      src: heroRoom,
      alt: "Guest room with a double bed, seating area, and balcony doors",
    },
  },
  residentFacilities: {
    eyebrow: "For lodge residents",
    title: "Make yourself at home.",
    description: "The following facilities are free for residents:",
    benefits: [
      { name: "Swimming", description: "Free for residents" },
      { name: "Wi-Fi", description: "Free for residents" },
      { name: "Meeting rooms", description: "Free for residents" },
    ],
    additionalAmenities: [
      "Outdoor pool",
      "Garden",
      "Free English breakfast",
      "Free Wi-Fi in rooms and public areas",
      "Free parking",
      "Laundry service",
      "24-hour airport shuttle on request; fees may apply",
    ],
    availabilityNote: "Amenities can vary by location. Contact reception to confirm what is available at your chosen lodge.",
    image: {
      src: outdoorPool,
      alt: "Outdoor swimming pool bordered by a garden",
      caption: "Swimming is free for lodge residents.",
    },
  },
  dining: {
    eyebrow: "Food & hospitality",
    title: "Restaurant, bar & catering.",
    description:
      `${BRAND_NAME} offers restaurant and bar service, along with outside catering. Contact reception for menus, quotations, and availability at your chosen location.`,
    services: ["Restaurant", "Bar", "Outside catering"],
    contactLabel: "Ask reception",
    image: {
      src: restaurantTable,
      alt: "Restaurant table prepared for dining",
      caption: "Ask reception about dining and outside catering.",
    },
  },
  events: {
    eyebrow: "Bring everyone together",
    title: "Space for meetings and celebrations.",
    offerings: [
      {
        type: "Conference or boardroom",
        eyebrow: "Meet & work together",
        title: "Conference room & workshops",
        description:
          "Conference and boardroom facilities and workshops are offered. The Roma lodge has an executive conference room. Contact reception to confirm availability at your chosen location.",
        actionLabel: "Enquire about a meeting",
        image: {
          src: conferenceRoom,
          alt: `Conference room at ${BRAND_NAME} in Roma, Lusaka`,
        },
      },
      {
        type: "Other",
        eyebrow: "Celebrate together",
        title: "Functions & celebrations",
        description:
          "Venue is offered free for birthday parties, tea parties, weddings, bridal parties, and cooperative functions. Contact reception to confirm availability and arrangements.",
        actionLabel: "Plan an occasion",
        image: {
          src: celebrationVenue,
          alt: "Banquet tables arranged in an event venue",
        },
      },
    ],
  },
  services: [
    "Air-conditioned accommodation",
    "Restaurant & bar",
    "Conference / boardroom",
    "Workshops",
    "Outside catering",
    "Events & functions",
    "Free swimming, Wi-Fi & meeting rooms for residents",
  ],
  footer: {
    socialTitle: "Follow us",
    facilitiesTitle: "Services",
    backToTopLabel: "Back to top",
  },
} satisfies SiteContent;

export const FACILITIES = SITE_CONTENT.services;

export const SOCIAL_PROFILES = [
  {
    platform: "tiktok",
    href: "https://www.tiktok.com/@acamms.lodge",
    label: `${BRAND_NAME} on TikTok`,
  },
  {
    platform: "facebook",
    href: "https://web.facebook.com/p/Acamms-lodge-and-gardens-zambia-61592244339130/",
    label: `${BRAND_NAME} on Facebook`,
  },
] satisfies SocialProfile[];

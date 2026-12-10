import type { SiteContent, SocialProfile } from "../types/site";

export const SITE_CONTENT = {
  eventTypes: [
    "Wedding",
    "Wedding Reception",
    "Graduation Ceremony",
    "Graduation Party",
    "Birthday Celebration",
    "Anniversary Celebration",
    "Bridal Shower",
    "Baby Shower",
    "Engagement Party",
    "Corporate Event",
    "Conference or Workshop",
    "Team Building",
    "Private Party",
    "Stage Show or Live Entertainment",
    "Cultural Event",
    "Garden Event",
    "Family Reunion",
    "Church or Religious Gathering",
    "Funeral or Memorial Gathering",
    "School or Institution Event",
    "Product Launch",
    "Award Ceremony",
    "Other",
  ],
  brand: {
    name: "Acamm's Lodge",
    tagline: "& Gardens",
    accessibleName: "Acamm's Lodge and Gardens home",
    logo: "/images/acamm-logo.png",
  },
  header: {
    bookingLabel: "Booking",
    menuLabel: "Menu",
    closeMenuLabel: "Close",
    bookingMenuLabel: "Booking",
    primaryNavigation: [
      { label: "Rooms", href: "#rooms" },
      { label: "Wellness", href: "#wellness" },
      { label: "Gastronomy", href: "#gastro" },
      { label: "Hotel", href: "#hotel" },
      { label: "Events", href: "#events" },
      { label: "Info", href: "#info" },
    ],
    chapterNavigation: [
      { number: "I", label: "Rooms", href: "#rooms" },
      { number: "II", label: "Wellness", href: "#wellness" },
      { number: "III", label: "Gastro", href: "#gastro" },
      { number: "IV", label: "Hotel", href: "#hotel" },
      { number: "V", label: "Events", href: "#events" },
      { number: "VI", label: "Info", href: "#info" },
    ],
    expandedNavigation: [
      { number: "I", label: "Rooms", href: "#rooms" },
      { number: "II", label: "Wellness", href: "#wellness" },
      { number: "III", label: "Gastronomy", href: "#gastro" },
      { number: "IV", label: "Hotel", href: "#hotel" },
      { number: "V", label: "Events", href: "#events" },
      { number: "VI", label: "Information", href: "#info" },
      { number: "VII", label: "Guest reviews", href: "#reviews" },
      { number: "VIII", label: "Sign up / sign in", href: "#signup-or-signin" },
    ],
  },
  hero: {
    eyebrow: "Stay a little longer",
    title: "A place you like to return to.",
    description:
      "Warm Zambian hospitality, lush gardens, and restorative stays in Mongu, Lusaka, and Kalabo.",
    actionLabel: "Book your stay",
    slidesLabel: "Acamm's Lodge highlights",
    slides: [
      {
        src: "/images/hero-pool.jpg",
        alt: "The outdoor pool and gardens at Acamm's Lodge",
      },
      {
        src: "/images/hero-mongu.jpg",
        alt: "A lodge surrounded by the natural gardens of Mongu",
      },
      {
        src: "/images/hero-room.jpg",
        alt: "A comfortable Acamm's Lodge guest room",
      },
    ],
    coordinates: ["15°15' S", "23°08' E"],
  },
  hotel: {
    eyebrow: "A little space to breathe",
    title: "The stay is in the feeling.",
    description:
      "Slow mornings in the garden. An afternoon by the pool. A warm welcome that makes every visit feel familiar. Find your own pace across our three Zambian locations.",
    stats: [
      { value: "03", label: "Distinct locations" },
      { value: "Always", label: "A warm welcome" },
    ],
    image: {
      src: "/images/pool.jpg",
      alt: "Relax by the outdoor pool and garden",
      caption: "Acamm's Lodge & Gardens · Zambia",
    },
  },
  footer: {
    socialTitle: "Follow Us",
    facilitiesTitle: "Facilities",
    backToTopLabel: "Back to top",
  },
} satisfies SiteContent;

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

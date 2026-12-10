import type { Branch, BranchKey } from "../types/lodging";

export const BRANCH_ORDER = [
  "lusaka",
  "mongu",
  "kalabo",
] as const satisfies readonly BranchKey[];

const sharedSlowDownFeatures = [
  {
    eyebrow: "Breathe out",
    title: "Poolside afternoons",
    description: "Cool water, green views, and room to let the day unfold.",
    image: {
      src: "/images/pool.jpg",
      alt: "Outdoor pool surrounded by greenery",
    },
    linkLabel: "Explore day passes",
    linkHref: "#day-passes",
  },
  {
    eyebrow: "Gather together",
    title: "Room for everyone",
    description: "Make an easy day of it with family and friends.",
    image: {
      src: "/images/room-family.jpg",
      alt: "A welcoming garden retreat",
    },
    linkLabel: "Plan a visit",
    linkHref: "#day-passes",
  },
] as const;

const sharedTableContent = {
  eyebrow: "Gather around the table",
  title: "Good food, easy company.",
  image: {
    src: "/images/room-family.jpg",
    alt: "A place to gather and share a meal",
  },
  quote: "A good meal is part of feeling at home.",
  description:
    "Enjoy relaxed dining, local warmth, and thoughtful hospitality at each lodge. Contact your branch for menus, group dining, and current opening times.",
  linkLabel: "Ask your lodge",
  linkHref: "#info",
} as const;

const sharedEventOfferings = [
  {
    type: "Corporate Conference",
    eyebrow: "For teams",
    title: "Meetings & workshops",
    description:
      "Comfortable spaces, accommodation, and warm service for your next gathering.",
    actionLabel: "Plan a gathering",
  },
  {
    type: "Wedding & Reception",
    eyebrow: "For celebrations",
    title: "Weddings & celebrations",
    description:
      "Celebrate with family and friends in a garden setting made for sharing.",
    actionLabel: "Tell us your plans",
  },
] as const;

export const BRANCHES = {
  // Lusaka lodge data
  lusaka: {
    key: "lusaka",
    name: "Lusaka",
    address: "89 Mutobe Rd, Roma Township, Lusaka",
    phone: "260979569759",
    displayPhone: "0979 569 759",
    coords: [-15.3671, 28.3129],
    highlights: [
      "36 Guestrooms",
      "Poolside Bar & Rooftop Terrace",
      "84 m² Conference Space",
      "Free English Breakfast",
    ],
    sections: {
      // II. Rooms & suites
      rooms: {
        eyebrow: "Stay with us",
        title: "Rooms & suites",
        intro:
          "36 serene guestrooms in Roma Township—minutes from Arcades & Mulungushi Conference Centre, with poolside bar and 84 m² conference space.",
        rooms: [
          {
            id: "lsk-std-double",
            name: "Standard Double Room",
            category: "double",
            rate: 1100,
            beds: "1 Double Bed",
            guests: "2 Adults",
            size: "28 m²",
            image: {
              src: "/images/room-double.jpg",
              alt: "Standard double room",
            },
            desc: "Garden-view room with rainfall shower, laptop workspace, and English breakfast.",
            amenities: ["Workspace", "Rainfall Shower", "Free Breakfast"],
          },
          {
            id: "lsk-exec-double",
            name: "Executive Double Suite",
            category: "double",
            rate: 1450,
            beds: "1 King Bed",
            guests: "2 Adults",
            size: "34 m²",
            image: {
              src: "/images/room-double.jpg",
              alt: "Executive double suite",
            },
            desc: "Upgraded executive suite in Roma with private patio and poolside bar access.",
            amenities: ["King Bed", "Private Patio", "Poolside Bar"],
          },
          {
            id: "lsk-std-twin",
            name: "Standard Twin Room",
            category: "twin",
            rate: 1150,
            beds: "2 Twin Beds",
            guests: "2 Adults",
            size: "28 m²",
            image: {
              src: "/images/room-family.jpg",
              alt: "Standard twin room",
            },
            desc: "Twin-bedded room suited for conference delegates and NGO teams.",
            amenities: ["2 Twin Beds", "Free Wi-Fi", "Secure Parking"],
          },
          {
            id: "lsk-fam-chalet",
            name: "Roma Family Suite",
            category: "family",
            rate: 2100,
            beds: "1 King + 2 Singles",
            guests: "Family (4)",
            size: "52 m²",
            image: { src: "/images/room-family.jpg", alt: "Roma family suite" },
            desc: "Generous family accommodation with lounge seating and direct pool access.",
            amenities: ["Sleeps 4", "Lounge Area", "Outdoor Pool"],
          },
        ],
      },
      // II. Slow down
      slowDown: {
        eyebrow: "Slow down",
        title: "Find your own rhythm.",
        features: sharedSlowDownFeatures,
        dayPassDescription:
          "A pool day, a family afternoon, or a little time in the gardens. Ask your preferred branch about availability.",
      },
      // III. Gather around the table
      gatherAroundTheTable: { ...sharedTableContent },
      // V. Bring everyone together
      bringEveryoneTogether: {
        eyebrow: "Bring everyone together",
        title: "Make room for a moment.",
        offerings: sharedEventOfferings,
      },
    },
  },

  // Mongu lodge data
  mongu: {
    key: "mongu",
    name: "Mongu",
    address: "Along Limulunga Rd, Mongu",
    phone: "260770635332",
    displayPhone: "0770 635 332",
    coords: [-15.2484, 23.1274],
    highlights: [
      "2 Outdoor Pools + Kids Pool",
      "Free English Breakfast",
      "Lush Wedding Lawns",
      "Free Wi-Fi & Parking",
    ],
    sections: {
      // II. Rooms & suites
      rooms: {
        eyebrow: "Stay with us",
        title: "Rooms & suites",
        intro:
          "Peaceful garden retreats along Limulunga Road with two outdoor pools, shaded dining terraces, and family event lawns.",
        rooms: [
          {
            id: "mng-std-double",
            name: "Standard Double Room",
            category: "double",
            rate: 950,
            beds: "1 Double Bed",
            guests: "2 Adults",
            size: "26 m²",
            image: {
              src: "/images/room-double.jpg",
              alt: "Standard double room",
            },
            desc: "Garden-facing room with air conditioning, rainfall shower, and daily English breakfast.",
            amenities: ["Free Breakfast", "Air Conditioning", "Free Wi-Fi"],
          },
          {
            id: "mng-std-twin",
            name: "Standard Twin Room",
            category: "twin",
            rate: 1050,
            beds: "2 Single Beds",
            guests: "2 Adults",
            size: "28 m²",
            image: {
              src: "/images/room-double.jpg",
              alt: "Standard twin room",
            },
            desc: "Ideal for colleagues or friends traveling together with poolside access.",
            amenities: ["Twin Beds", "Pool Access", "Free Wi-Fi"],
          },
          {
            id: "mng-fam-chalet",
            name: "Garden Family Chalet",
            category: "family",
            rate: 1750,
            beds: "1 King + 2 Singles",
            guests: "Family (4)",
            size: "48 m²",
            image: {
              src: "/images/room-family.jpg",
              alt: "Garden family chalet",
            },
            desc: "Spacious two-bedroom chalet with private lounge overlooking the manicured gardens.",
            amenities: ["2 Bedrooms", "Private Lounge", "Kids Pool Access"],
          },
        ],
      },
      // II. Slow down
      slowDown: {
        eyebrow: "Slow down",
        title: "Find your own rhythm.",
        features: sharedSlowDownFeatures,
        dayPassDescription:
          "A pool day, a family afternoon, or a little time in the gardens. Ask your preferred branch about availability.",
      },
      // III. Gather around the table
      gatherAroundTheTable: { ...sharedTableContent },
      // V. Bring everyone together
      bringEveryoneTogether: {
        eyebrow: "Bring everyone together",
        title: "Make room for a moment.",
        offerings: sharedEventOfferings,
      },
    },
  },

  // Kalabo lodge data
  kalabo: {
    key: "kalabo",
    name: "Kalabo",
    address: "Kalabo Town, Western Province",
    phone: "260973770046",
    displayPhone: "0973 770 046",
    coords: [-14.9911, 22.6789],
    highlights: [
      "Central Kalabo Town",
      "All-Day Dining",
      "Secure Parking",
      "Group Friendly",
    ],
    sections: {
      // II. Rooms & suites
      rooms: {
        eyebrow: "Stay with us",
        title: "Rooms & suites",
        intro:
          "Warm Western Province hospitality in Kalabo Town—an ideal base for Barotse Floodplain visits, NGO fieldwork, and relaxed retreats.",
        rooms: [
          {
            id: "klb-std-double",
            name: "Standard Double Room",
            category: "double",
            rate: 850,
            beds: "1 Double Bed",
            guests: "2 Adults",
            size: "24 m²",
            image: {
              src: "/images/room-double.jpg",
              alt: "Standard double room",
            },
            desc: "Quiet AC double room with en-suite bathroom, Wi-Fi, and hearty breakfast.",
            amenities: ["Free Breakfast", "Air Conditioning", "Free Wi-Fi"],
          },
          {
            id: "klb-std-twin",
            name: "Standard Twin Room",
            category: "twin",
            rate: 950,
            beds: "2 Single Beds",
            guests: "2 Adults",
            size: "26 m²",
            image: {
              src: "/images/room-double.jpg",
              alt: "Standard twin room",
            },
            desc: "Practical twin room tailored for NGO teams and regional visitors.",
            amenities: ["2 Single Beds", "Work Desk", "Secure Parking"],
          },
          {
            id: "klb-fam-chalet",
            name: "Kalabo Family Chalet",
            category: "family",
            rate: 1600,
            beds: "1 King + 2 Singles",
            guests: "Family (4)",
            size: "44 m²",
            image: {
              src: "/images/room-family.jpg",
              alt: "Kalabo family chalet",
            },
            desc: "Spacious family chalet with garden terrace in Kalabo Town.",
            amenities: ["Sleeps 4", "Garden Terrace", "Free Breakfast"],
          },
        ],
      },
      // II. Slow down
      slowDown: {
        eyebrow: "Slow down",
        title: "Find your own rhythm.",
        features: sharedSlowDownFeatures,
        dayPassDescription:
          "A pool day, a family afternoon, or a little time in the gardens. Ask your preferred branch about availability.",
      },
      // III. Gather around the table
      gatherAroundTheTable: { ...sharedTableContent },
      // V. Bring everyone together
      bringEveryoneTogether: {
        eyebrow: "Bring everyone together",
        title: "Make room for a moment.",
        offerings: sharedEventOfferings,
      },
    },
  },
} satisfies Record<BranchKey, Branch>;

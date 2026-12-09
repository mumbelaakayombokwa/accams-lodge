export type BranchKey = "mongu" | "lusaka" | "kalabo";

export type RoomCategory = "double" | "twin" | "family";

export type DayPassKey = "individual" | "couples" | "family" | "playpark";

export interface ImageAsset {
  src: string;
  alt: string;
}

export interface Room {
  id: string;
  name: string;
  category: RoomCategory;
  rate: number;
  beds: string;
  guests: string;
  size: string;
  image: ImageAsset;
  desc: string;
  amenities: string[];
}

export interface RoomsSectionData {
  eyebrow: string;
  title: string;
  intro: string;
  rooms: Room[];
}

export interface SlowDownFeature {
  eyebrow: string;
  title: string;
  description: string;
  image: ImageAsset;
  linkLabel: string;
  linkHref: string;
}

export interface SlowDownSectionData {
  eyebrow: string;
  title: string;
  features: readonly [SlowDownFeature, SlowDownFeature];
  dayPassDescription: string;
}

export interface GatherAroundTheTableSectionData {
  eyebrow: string;
  title: string;
  image: ImageAsset;
  quote: string;
  description: string;
  linkLabel: string;
  linkHref: string;
}

export interface EventOffering {
  type: string;
  eyebrow: string;
  title: string;
  description: string;
  actionLabel: string;
}

export interface BringEveryoneTogetherSectionData {
  eyebrow: string;
  title: string;
  offerings: readonly [EventOffering, EventOffering];
}

export interface BranchSections {
  rooms: RoomsSectionData;
  slowDown: SlowDownSectionData;
  gatherAroundTheTable: GatherAroundTheTableSectionData;
  bringEveryoneTogether: BringEveryoneTogetherSectionData;
}

export interface Branch {
  key: BranchKey;
  name: string;
  address: string;
  phone: string;
  displayPhone: string;
  coords: [latitude: number, longitude: number];
  highlights: string[];
  sections: BranchSections;
}

export interface DayPass {
  label: string;
  price: number;
}

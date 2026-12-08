export type BranchKey = "mongu" | "lusaka" | "kalabo";

export type RoomCategory = "double" | "twin" | "family";

export type DayPassKey = "individual" | "couples" | "family" | "playpark";

export interface Room {
  id: string;
  name: string;
  category: RoomCategory;
  rate: number;
  beds: string;
  guests: string;
  size: string;
  img: string;
  desc: string;
  amenities: string[];
}

export interface Branch {
  key: BranchKey;
  name: string;
  address: string;
  phone: string;
  displayPhone: string;
  coords: [latitude: number, longitude: number];
  subtitle: string;
  highlights: string[];
  rooms: Room[];
}

export interface DayPass {
  label: string;
  price: number;
}

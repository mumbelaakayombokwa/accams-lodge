export type BranchKey = "lusaka" | "mongu" | "kalabo";

export interface Branch {
  key: BranchKey;
  name: string;
  address?: string;
  locationNote: string;
}

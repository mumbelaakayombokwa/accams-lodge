import type { Branch, BranchKey } from "../types/lodging";

/** Keep location identity and ordering in one place for every location selector. */
export const BRANCH_ORDER = ["lusaka", "mongu", "kalabo"] as const satisfies readonly BranchKey[];

export const BRANCHES = {
  lusaka: {
    key: "lusaka",
    name: "Lusaka",
    address: "89 Mutobe Road, Roma Township, Lusaka, E835, Zambia",
    locationNote: "In Roma, about a 10-minute drive from Arcades and Manda Hill malls.",
  },
  mongu: {
    key: "mongu",
    name: "Mongu",
    address: "Along Limulunga Road, Mongu",
    locationNote: "Contact reception for directions and location details.",
  },
  kalabo: {
    key: "kalabo",
    name: "Kalabo",
    locationNote: "Contact reception for directions and location details.",
  },
} satisfies Record<BranchKey, Branch>;

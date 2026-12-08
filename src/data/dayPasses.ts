import type { DayPass, DayPassKey } from "../types/lodging";

export const DAY_PASSES = {
  individual: { label: "Individual Pass", price: 1500 },
  couples: { label: "Couples Pass", price: 2750 },
  family: { label: "Family of 4 Pass", price: 5000 },
  playpark: { label: "Kids' Play Park Access", price: 50 },
} satisfies Record<DayPassKey, DayPass>;

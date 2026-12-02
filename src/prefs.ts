// Preferences ▸ Black & White. Balance's direction only turns the slider
// round: the stored value keeps one meaning (positive moves the split toward
// the highlights, so the Shadows colour covers more of the tones), so an edit
// renders the same on every machine and in export.

import { api } from "./runtime";
import type { SettingsContribution } from "./safelight";

export const BALANCE_KEY = "balanceDirection";

export type BalanceDirection = "shadows" | "highlights";

export const BALANCE_DEFAULT: BalanceDirection = "shadows";

export const SETTINGS: SettingsContribution = {
  title: "Black & White",
  keywords: ["split toning", "balance", "toning"],
  fields: [
    {
      key: BALANCE_KEY,
      label: "Split-toning Balance",
      hint: "Which colour moving Balance to the right spreads across more of the tones. Only the slider's direction changes; edits keep their look.",
      type: "select",
      default: BALANCE_DEFAULT,
      options: [
        { value: "shadows", label: "Right favours Shadows" },
        { value: "highlights", label: "Right favours Highlights" },
      ],
    },
  ],
};

export function asBalanceDirection(value: unknown): BalanceDirection | null {
  return value === "shadows" || value === "highlights" ? value : null;
}

export function readBalanceDirection(): BalanceDirection {
  return asBalanceDirection(api().settings.get<unknown>(BALANCE_KEY, BALANCE_DEFAULT)) ?? BALANCE_DEFAULT;
}

export function balanceTitle(direction: BalanceDirection): string {
  return direction === "shadows"
    ? "Right spreads the Shadows colour into lighter tones; left spreads the Highlights colour into darker tones"
    : "Right spreads the Highlights colour into darker tones; left spreads the Shadows colour into lighter tones";
}

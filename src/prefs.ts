// Preferences ▸ Black & White. The Mix layout is which of the two views of the
// same eight colour weights the panel opens on. Balance's direction only turns the slider
// round: the stored value keeps one meaning (positive moves the split toward
// the highlights, so the Shadows colour covers more of the tones), so an edit
// renders the same on every machine and in export.

import { api } from "./runtime";
import type { SettingsContribution } from "./safelight";

export const BALANCE_KEY = "balanceDirection";

export type BalanceDirection = "shadows" | "highlights";

export const BALANCE_DEFAULT: BalanceDirection = "shadows";

export const MIX_VIEW_KEY = "mixView";

/** "full": a slider for each of the eight colours. "simple": a row of colour
 *  swatches and one Weight slider, in stops, for the colour picked. */
export type MixView = "full" | "simple";

export const MIX_VIEW_DEFAULT: MixView = "full";

export const SETTINGS: SettingsContribution = {
  title: "Black & White",
  keywords: ["split toning", "balance", "toning", "mix", "colour mix"],
  fields: [
    {
      key: MIX_VIEW_KEY,
      label: "Mix layout",
      hint: "Full shows a slider for each of the eight colours; Simple shows a row of colour swatches and one Weight slider, in stops, for the colour picked. Both edit the same mix.",
      type: "select",
      default: MIX_VIEW_DEFAULT,
      options: [
        { value: "full", label: "Full" },
        { value: "simple", label: "Simple" },
      ],
    },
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

export function asMixView(value: unknown): MixView | null {
  return value === "full" || value === "simple" ? value : null;
}

export function readMixView(): MixView {
  return asMixView(api().settings.get<unknown>(MIX_VIEW_KEY, MIX_VIEW_DEFAULT)) ?? MIX_VIEW_DEFAULT;
}

export function readBalanceDirection(): BalanceDirection {
  return asBalanceDirection(api().settings.get<unknown>(BALANCE_KEY, BALANCE_DEFAULT)) ?? BALANCE_DEFAULT;
}

export function balanceTitle(direction: BalanceDirection): string {
  return direction === "shadows"
    ? "Right spreads the Shadows colour into lighter tones; left spreads the Highlights colour into darker tones"
    : "Right spreads the Highlights colour into darker tones; left spreads the Shadows colour into lighter tones";
}

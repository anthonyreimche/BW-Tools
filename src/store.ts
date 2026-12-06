// Session state shared by the panel and the target tool: whether the target
// tool is on, Auto's status, the Balance direction preference, and the Mix
// layout (Preferences' choice, and the one picked in the panel this session,
// which wins until the preference changes) with the colour the Simple layout
// shows. Built on the host's zustand `create` so components subscribe like core's.

import { BALANCE_DEFAULT, MIX_VIEW_DEFAULT, type BalanceDirection, type MixView } from "./prefs";
import { api } from "./runtime";
import type { AppStore } from "./safelight";

export type AutoStatus = "idle" | "busy";

export interface Session {
  target: boolean;
  auto: AutoStatus;
  balanceDirection: BalanceDirection;
  mixViewPref: MixView;
  mixViewPick: MixView | null;
  /** The index of the colour the Simple layout shows, 0 (red) to 7 (magenta). */
  mixColour: number;
  setTarget(on: boolean): void;
  setAuto(status: AutoStatus): void;
  setBalanceDirection(direction: BalanceDirection): void;
  /** Follows Preferences; a change replaces a layout picked earlier. */
  setMixViewPref(view: MixView): void;
  pickMixView(view: MixView): void;
  setMixColour(index: number): void;
}

let session: AppStore<Session> | null = null;

export function initStore(): void {
  session = api().stores.create<Session>((set) => ({
    target: false,
    auto: "idle",
    balanceDirection: BALANCE_DEFAULT,
    mixViewPref: MIX_VIEW_DEFAULT,
    mixViewPick: null,
    mixColour: 0,
    setTarget: (target) => set({ target }),
    setAuto: (auto) => set({ auto }),
    setBalanceDirection: (balanceDirection) => set({ balanceDirection }),
    setMixViewPref: (mixViewPref) => set({ mixViewPref, mixViewPick: null }),
    pickMixView: (mixViewPick) => set({ mixViewPick }),
    setMixColour: (mixColour) => set({ mixColour }),
  }));
}

export function store(): AppStore<Session> {
  if (!session) throw new Error("[black-and-white] store() called before activate()");
  return session;
}

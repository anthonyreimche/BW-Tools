// Session state shared by the panel and the target tool: whether the target
// tool is on, Auto's status, and the Balance direction preference. Built on the host's zustand `create` so
// components subscribe like core's.

import { BALANCE_DEFAULT, type BalanceDirection } from "./prefs";
import { api } from "./runtime";
import type { AppStore } from "./safelight";

export type AutoStatus = "idle" | "busy";

export interface Session {
  target: boolean;
  auto: AutoStatus;
  balanceDirection: BalanceDirection;
  setTarget(on: boolean): void;
  setAuto(status: AutoStatus): void;
  setBalanceDirection(direction: BalanceDirection): void;
}

let session: AppStore<Session> | null = null;

export function initStore(): void {
  session = api().stores.create<Session>((set) => ({
    target: false,
    auto: "idle",
    balanceDirection: BALANCE_DEFAULT,
    setTarget: (target) => set({ target }),
    setAuto: (auto) => set({ auto }),
    setBalanceDirection: (balanceDirection) => set({ balanceDirection }),
  }));
}

export function store(): AppStore<Session> {
  if (!session) throw new Error("[black-and-white] store() called before activate()");
  return session;
}

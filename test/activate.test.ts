import { afterEach, describe, expect, it } from "vitest";
import { LABEL_BW } from "../src/actions";
import { activate, deactivate } from "../src/index";
import { BwPanel } from "../src/Panel";
import { CONVERT_ID, DEFAULTS, KEY, OVERLAY_ID, PANEL_ID, TOGGLE_ACTION, TONE_ID, isOn, paramsPatch, readParams } from "../src/params";
import type {
  CatalogState,
  GridMenuItemContribution,
  KeyActionContribution,
  PanelContribution,
  PickDragTool,
  ProcessingStageContribution,
  SafelightAPI,
  SettingsContribution,
  SlotContribution,
} from "../src/safelight";
import { store } from "../src/store";
import { fakeDevelop, fakeI18n, fakeStore } from "./support/fake-api";

function fakeApi() {
  const registered = {
    stages: [] as ProcessingStageContribution[],
    panels: [] as PanelContribution[],
    slots: [] as SlotContribution[],
    keys: [] as KeyActionContribution[],
    items: [] as GridMenuItemContribution[],
    unregisteredStages: [] as string[],
    unregisteredSlots: [] as string[],
    picks: [] as (PickDragTool | null)[],
    settings: [] as SettingsContribution[],
  };
  const prefs = new Map<string, unknown>();
  const prefListeners = new Set<(key: string, value: unknown) => void>();
  const setPref = (key: string, value: unknown) => {
    prefs.set(key, value);
    for (const cb of prefListeners) cb(key, value);
  };
  const dev = fakeDevelop(new Map([["p", {}]]));
  const nav = { module: "develop" };
  const catalog = fakeStore<CatalogState>({ photos: [], activePhotoId: null });
  const host = {
    version: 1,
    extensionId: "black-and-white",
    registerProcessingStage: (c: ProcessingStageContribution) => void registered.stages.push(c),
    unregisterProcessingStage: (id: string) => void registered.unregisteredStages.push(id),
    registerPanel: (c: PanelContribution) => void registered.panels.push(c),
    registerSlot: (c: SlotContribution) => void registered.slots.push(c),
    unregisterSlot: (id: string) => void registered.unregisteredSlots.push(id),
    registerKeybinding: (c: KeyActionContribution) => void registered.keys.push(c),
    registerGridMenuItem: (c: GridMenuItemContribution) => void registered.items.push(c),
    registerSettings: (c: SettingsContribution) => void registered.settings.push(c),
    settings: {
      get: <T,>(key: string, fallback: T): T => (prefs.has(key) ? (prefs.get(key) as T) : fallback),
      set: setPref,
      onChange: (cb: (key: string, value: unknown) => void) => {
        prefListeners.add(cb);
        return () => void prefListeners.delete(cb);
      },
    },
    navigation: { current: () => nav.module },
    stores: { create: fakeStore, useDevelopStore: dev.store, useCatalogStore: catalog },
    develop: { setPickDrag: (tool: PickDragTool | null) => void registered.picks.push(tool) },
    i18n: fakeI18n(),
  } as unknown as SafelightAPI;
  return { host, registered, dev, nav, prefs, setPref, prefListeners };
}

describe("activate", () => {
  afterEach(() => {
    deactivate();
  });

  it("registers both stages, the panel, the overlay, the shortcut and two Library items", () => {
    const { host, registered } = fakeApi();
    activate(host);
    expect(registered.stages.map((s) => s.id)).toEqual([CONVERT_ID, TONE_ID]);
    expect(registered.panels).toHaveLength(1);
    expect(registered.panels[0]).toMatchObject({
      id: PANEL_ID,
      title: "Black & White",
      defaultDock: { module: "develop", direction: "right", order: 12, width: 280 },
    });
    expect(typeof registered.panels[0].onReset).toBe("function");
    expect(registered.slots).toMatchObject([{ id: OVERLAY_ID, slot: "develop-canvas-overlay" }]);
    expect(registered.keys).toMatchObject([
      { id: TOGGLE_ACTION, label: "Toggle Black & White", category: "Develop", defaultCombo: "V" },
    ]);
    expect(registered.items.map((i) => i.id)).toEqual(["black-and-white.to-bw", "black-and-white.to-colour"]);
    const label = registered.items[0].label;
    expect(typeof label === "function" ? label(["a", "b"]) : label).toBe("Convert to Black & White (2)");
  });

  it("declares the panel header's switch on the conversion flag, writing the tone flag with it", () => {
    const { host, registered } = fakeApi();
    activate(host);
    const sw = registered.panels[0].switch;
    expect(sw?.param).toBe(KEY.convertOn);
    expect(sw?.patch?.(true, {})).toEqual({ [KEY.toneOn]: 1 });
    expect(sw?.patch?.(false, {})).toEqual({ [KEY.toneOn]: 0 });
  });

  // A key left out of `owns` would stay in a mask's bag after the panel is
  // removed, and keep that stage's copy running.
  it("offers the panel in masks, owning every key of both stages", () => {
    const { host, registered } = fakeApi();
    activate(host);
    const mask = registered.panels[0].mask;
    expect(mask?.component).toBe(BwPanel);
    const keys = registered.stages.flatMap((s) => s.uniforms.map((u) => `${s.id}.${u.key}`));
    expect([...(mask?.owns ?? [])].sort()).toEqual(keys.sort());
  });

  it("toggles the open photo from the shortcut", async () => {
    const { host, registered, dev } = fakeApi();
    activate(host);
    await dev.store.getState().loadEdit("p");
    registered.keys[0].handler();
    expect(isOn(dev.store.getState().paramBag)).toBe(true);
    expect(dev.commits.map((c) => c.label)).toEqual([LABEL_BW]);
  });

  // A window popped out of Develop gets the key action whatever the main
  // window shows; navigation says which module this window is.
  it("toggles in Develop, in the main window or popped out, and not from another module's window", async () => {
    const { host, registered, dev, nav } = fakeApi();
    activate(host);
    await dev.store.getState().loadEdit("p");
    nav.module = "library";
    registered.keys[0].handler();
    expect(dev.commits).toEqual([]);
    nav.module = "develop";
    registered.keys[0].handler();
    expect(dev.commits.map((c) => c.label)).toEqual([LABEL_BW]);
  });

  it("resets every value from the dock header as one step", () => {
    const { host, registered, dev } = fakeApi();
    activate(host);
    dev.store.setState({ paramBag: paramsPatch({ ...DEFAULTS, on: true, bands: [50, 0, 0, 0, 0, 0, 0, 0], toner: 3 }) });
    registered.panels[0].onReset?.();
    expect(readParams(dev.store.getState().paramBag)).toEqual(DEFAULTS);
    expect(dev.commits.map((c) => c.label)).toEqual(["Black & White reset"]);
  });

  it("repairs a bag whose two treatment flags disagree", () => {
    const { host, dev } = fakeApi();
    activate(host);
    dev.store.setState({ paramBag: { [KEY.convertOn]: 1 } });
    expect(dev.store.getState().paramBag[KEY.toneOn]).toBe(1);
  });

  // Which way Balance runs is a matter of habit, so it's a preference, and
  // today's direction (right favours Shadows) is the default.
  it("registers the Balance direction preference, defaulting to right favouring Shadows", () => {
    const { host, registered } = fakeApi();
    activate(host);
    expect(registered.settings).toHaveLength(1);
    const field = registered.settings[0].fields.find((f) => f.key === "balanceDirection");
    expect(field).toMatchObject({
      type: "select",
      default: "shadows",
      options: [
        { value: "shadows", label: "Right favours Shadows" },
        { value: "highlights", label: "Right favours Highlights" },
      ],
    });
    expect(store().getState().balanceDirection).toBe("shadows");
  });

  it("reads the stored Balance direction and follows changes to it until deactivate", () => {
    const { host, prefs, setPref, prefListeners } = fakeApi();
    prefs.set("balanceDirection", "highlights");
    activate(host);
    expect(store().getState().balanceDirection).toBe("highlights");
    setPref("balanceDirection", "shadows");
    expect(store().getState().balanceDirection).toBe("shadows");
    setPref("balanceDirection", "sideways");
    expect(store().getState().balanceDirection).toBe("shadows");
    deactivate();
    expect(prefListeners.size).toBe(0);
  });

  it("registers the Mix layout preference, opening on the full eight sliders", () => {
    const { host, registered } = fakeApi();
    activate(host);
    const field = registered.settings[0].fields.find((f) => f.key === "mixView");
    expect(field).toMatchObject({
      type: "select",
      default: "full",
      options: [
        { value: "full", label: "Full" },
        { value: "simple", label: "Simple" },
      ],
    });
    expect(store().getState().mixViewPref).toBe("full");
  });

  it("reads the stored Mix layout, follows changes, and a change replaces a layout picked earlier", () => {
    const { host, prefs, setPref } = fakeApi();
    prefs.set("mixView", "simple");
    activate(host);
    expect(store().getState().mixViewPref).toBe("simple");
    store().getState().pickMixView("full");
    setPref("mixView", "full");
    expect(store().getState().mixViewPref).toBe("full");
    expect(store().getState().mixViewPick).toBeNull();
    setPref("mixView", "sideways");
    expect(store().getState().mixViewPref).toBe("full");
  });

  it("drops the stages and the overlay, ends the target tool, and stops repairing on deactivate", () => {
    const { host, registered, dev } = fakeApi();
    activate(host);
    store().getState().setTarget(true);
    deactivate();
    expect(store().getState().target).toBe(false);
    expect(registered.picks[registered.picks.length - 1]).toBeNull();
    expect(registered.unregisteredStages).toEqual([CONVERT_ID, TONE_ID]);
    expect(registered.unregisteredSlots).toEqual([OVERLAY_ID]);
    dev.store.setState({ paramBag: { [KEY.convertOn]: 1 } });
    expect(dev.store.getState().paramBag[KEY.toneOn]).toBeUndefined();
  });
});

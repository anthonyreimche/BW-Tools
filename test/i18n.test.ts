// Black & White in the interface's language (Safelight 3.2.11, #326). Its text
// is keyed by the English: the panel and its notices read it through api.i18n,
// and what it registers (the panel's title, the V shortcut, the Library items,
// Preferences ▸ Black & White) Safelight translates under the same keys. Every
// locale file translates every key the extension shows.

/// <reference types="vite/client" />

import { afterEach, describe, expect, it } from "vitest";
import { convertPhotos, type ConvertDeps } from "../src/actions";
import { activate, deactivate } from "../src/index";
import { paramsPatch, type BwParams } from "../src/params";
import { BwPanel, pressAuto } from "../src/Panel";
import { initRuntime } from "../src/runtime";
import type { CatalogState, SafelightAPI } from "../src/safelight";
import { initStore, store } from "../src/store";
import manifest from "../safelight.json";
import { elements, fakeDevelop, fakePanelApi, fakeStore, type FakeElement, type PanelRig } from "./support/fake-api";

/** A message as a locale file holds it: text, or text per plural category. */
type Message = string | Readonly<Record<string, string>>;

/** The shipped locale files, by language code. */
const LOCALES: Record<string, Record<string, Message>> = Object.fromEntries(
  Object.entries(import.meta.glob<Record<string, Message>>("../locales/*.json", { eager: true, import: "default" })).map(
    ([path, table]) => [path.replace(/^.*\/|\.json$/g, ""), table],
  ),
);
const locale = (code: string): Record<string, Message> => LOCALES[code] ?? {};
/** The plain-text messages, for a fake that fills placeholders only. */
const texts = (table: Record<string, Message>): Record<string, string> =>
  Object.fromEntries(Object.entries(table).filter((entry): entry is [string, string] => typeof entry[1] === "string"));
const placeholders = (text: string) => [...new Set([...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]))].sort();
const forms = (message: Message): string[] => (typeof message === "string" ? [message] : Object.values(message));

afterEach(() => deactivate());

/** Everything activate registers, on the panel's fake host. */
function register(rig: PanelRig) {
  const registered = {
    panels: [] as Parameters<SafelightAPI["registerPanel"]>[0][],
    settings: [] as Parameters<SafelightAPI["registerSettings"]>[0][],
    keys: [] as Parameters<SafelightAPI["registerKeybinding"]>[0][],
    items: [] as Parameters<SafelightAPI["registerGridMenuItem"]>[0][],
  };
  const host: SafelightAPI = {
    ...rig.api,
    registerProcessingStage: () => undefined,
    unregisterProcessingStage: () => undefined,
    registerPanel: (c) => void registered.panels.push(c),
    registerSettings: (c) => void registered.settings.push(c),
    registerSlot: () => undefined,
    unregisterSlot: () => undefined,
    registerKeybinding: (c) => void registered.keys.push(c),
    registerGridMenuItem: (c) => void registered.items.push(c),
    settings: { get: <T>(_key: string, fallback: T): T => fallback, set: () => undefined, onChange: () => () => undefined },
    navigation: { goTo: () => undefined, current: () => "develop", useCurrent: () => "develop", ownModule: () => null },
    develop: { ...rig.api.develop, setPickDrag: () => undefined },
    stores: { ...rig.api.stores, useCatalogStore: fakeStore<CatalogState>({ photos: [], activePhotoId: null }) },
  };
  activate(host);
  return registered;
}

const draw = (): FakeElement[] => elements(BwPanel());

/** Every key the extension shows: what it registers, what its panel asks for
 *  in every state it has, and the notices Auto and the Library convert post. */
async function shownKeys(): Promise<Set<string>> {
  const keys = new Set<string>([manifest.name]);
  const rig = fakePanelApi({});
  const registered = register(rig);
  for (const p of registered.panels) keys.add(p.title);
  for (const k of registered.keys) keys.add(k.label);
  for (const item of registered.items) {
    if (typeof item.label === "string") keys.add(item.label);
    else for (const ids of [["a"], ["a", "b"]]) item.label(ids);
  }
  for (const s of registered.settings) {
    if (s.title) keys.add(s.title);
    for (const f of s.fields) {
      keys.add(f.label);
      if (f.hint) keys.add(f.hint);
      if (f.type === "select") for (const o of f.options) keys.add(o.label);
    }
  }

  const states: Partial<BwParams>[] = [{}, { response: 6 }, { filterType: 2, toner: 1 }];
  for (const state of states) {
    const panel = fakePanelApi(paramsPatch(state));
    initRuntime(panel.api);
    initStore();
    draw();
    store().getState().pickMixView("simple");
    store().getState().setBalanceDirection("highlights");
    draw();
    panel.inMask();
    draw();
    for (const k of panel.asked) keys.add(k);
  }

  initRuntime({ ...rig.api, ui: { ...rig.api.ui, notify: () => ({ update: () => undefined, close: () => undefined }) } });
  initStore();
  await pressAuto(async () => false);
  const develop = fakeDevelop(new Map(), new Set(["bad"]));
  const deps: ConvertDeps = {
    develop: develop.store,
    asShot: () => undefined,
    restoreId: null,
    inDevelop: () => false,
    photoName: (id) => id,
    warn: () => undefined,
    yieldToUi: async () => undefined,
    t: rig.api.i18n.t,
  };
  const first = convertPhotos(["bad"], true, deps);
  await convertPhotos(["bad"], true, deps);
  await first;
  for (const k of rig.asked) keys.add(k);
  return keys;
}

describe("Black & White in other languages", () => {
  it("declares the languages it ships, and needs the Safelight that reads them", () => {
    const files = Object.keys(LOCALES).sort();
    expect([...manifest.languages.available].sort()).toEqual(files);
    expect(manifest.minAppVersion).toBe("3.2.11");
  });

  it("translates every key it shows, in every language, with the same placeholders", async () => {
    const keys = [...(await shownKeys())].sort();
    for (const code of manifest.languages.available) {
      const table = locale(code);
      expect(keys.filter((k) => !(k in table)), `${code} is missing`).toEqual([]);
      expect(Object.keys(table).filter((k) => !keys.includes(k)), `${code} has unused`).toEqual([]);
      for (const k of keys) for (const form of forms(table[k])) expect(placeholders(form), `${code} ${k}`).toEqual(placeholders(k));
    }
  });

  it("labels the panel in the language in use, and keeps Undo's step names in English", () => {
    const fr = texts(locale("fr"));
    const rig = fakePanelApi({}, { language: "fr", messages: fr });
    initRuntime(rig.api);
    initStore();
    const tree = draw();
    const titles = tree.filter((el) => el.type === "Section").map((el) => el.props.title);
    expect(titles).toEqual([fr.Response, fr.Filter, fr.Mix, fr["Selective colour"], fr.Toning]);
    const balance = tree.find((el) => el.type === "Slider" && el.props.label === fr.Balance);
    expect(balance).toBeDefined();
    const commit = balance?.props.onCommit;
    if (typeof commit === "function") commit();
    expect(rig.develop.commits.map((c) => c.label)).toEqual(["Black & White balance"]);
  });

  it("counts the photos it couldn't convert in the language's plural forms", () => {
    const de = locale("de");
    const plural = de["{count} photo(s) couldn't be converted: {names}"];
    expect(typeof plural === "string" ? null : Object.keys(plural).sort()).toEqual(["one", "other"]);
  });
});

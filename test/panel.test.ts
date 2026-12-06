import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LABEL_BW } from "../src/actions";
import { BwPanel, colourHint, pressAuto, weightsReadout } from "../src/Panel";
import { DEFAULTS, KEY, paramsPatch, readParams, treatmentPatch, type BwParams } from "../src/params";
import { initRuntime } from "../src/runtime";
import type { SafelightAPI } from "../src/safelight";
import { initStore, store, type AutoStatus } from "../src/store";
import { BAND_COLOURS, BAND_LABELS } from "../src/tables";
import { elements, fakePanelApi, fakeStore, type FakeElement, type MaskStore, type PanelRig } from "./support/fake-api";

describe("panel text", () => {
  it("names the live shortcut in Colour, or just the switch when it's unbound", () => {
    expect(colourHint("V")).toBe("Press V or choose Black & White.");
    expect(colourHint("Shift+B")).toBe("Press Shift+B or choose Black & White.");
    expect(colourHint("")).toBe("Choose Black & White to convert this photo.");
  });

  it("shows the Custom response's normalized weights", () => {
    expect(weightsReadout({ ...DEFAULTS, response: 6, mixR: 100, mixG: 60, mixB: 40 })).toBe(
      "Normalized: R 0.50 · G 0.30 · B 0.20",
    );
  });
});

describe("pressAuto", () => {
  const status = (): AutoStatus => store().getState().auto;
  const failedNotice = { message: "Auto couldn't read the photo", tone: "warning" };
  let notify: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    notify = vi.fn();
    initRuntime({ stores: { create: fakeStore }, ui: { notify } } as unknown as SafelightAPI);
    initStore();
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("is busy while it runs and idle after a run that worked", async () => {
    let finish!: (ok: boolean) => void;
    const running = pressAuto(() => new Promise<boolean>((resolve) => (finish = resolve)));
    expect(status()).toBe("busy");
    finish(true);
    await running;
    expect(status()).toBe("idle");
    expect(notify).not.toHaveBeenCalled();
  });

  it("goes idle and posts a warning when there was nothing to read", async () => {
    await pressAuto(async () => false);
    expect(status()).toBe("idle");
    expect(notify).toHaveBeenCalledExactlyOnceWith(failedNotice);
  });

  // A commit that can't reach storage rejects runAuto. Busy used to stay set,
  // and with it Auto stayed disabled until the app restarted.
  it("clears busy, posts a warning and logs the error when the run rejects", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const boom = new Error("disk full");
    await pressAuto(() => Promise.reject(boom));
    expect(status()).toBe("idle");
    expect(notify).toHaveBeenCalledExactlyOnceWith(failedNotice);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toMatch(/^\[black-and-white\] /);
    expect(warn.mock.calls[0]).toContain(boom);
  });
});

const bwBag = (over: Partial<BwParams> = {}) => paramsPatch({ ...DEFAULTS, on: true, ...over });

function find(tree: FakeElement[], type: string, match: (props: Record<string, unknown>) => boolean): FakeElement {
  const found = tree.find((el) => el.type === type && match(el.props));
  if (!found) throw new Error(`no ${type} matched`);
  return found;
}

const call = (el: FakeElement, handler: string, ...args: unknown[]): unknown => {
  const fn = el.props[handler];
  if (typeof fn !== "function") throw new Error(`${String(el.type)} has no ${handler}`);
  return (fn as (...a: unknown[]) => unknown)(...args);
};

const slider = (tree: FakeElement[], label: string) => find(tree, "Slider", (p) => p.label === label);
const sliderFor = (tree: FakeElement[], key: string) => find(tree, "Slider", (p) => p.key === key);
const buttons = (tree: FakeElement[], text: string) =>
  tree.filter((el) => el.type === "Button" && el.children.includes(text));
const autoButtons = (tree: FakeElement[]) => tree.filter((el) => el.type === "AutoButton");
const blackAndWhiteTitle = (tree: FakeElement[]): unknown => {
  const options = find(tree, "SegmentedControl", () => true).props.options as { value: string; title?: string }[];
  return options.find((o) => o.value === "bw")?.title;
};
const texts = (tree: FakeElement[]) => tree.flatMap((el) => el.children.filter((c) => typeof c === "string"));

describe("BwPanel in the dock", () => {
  let rig: PanelRig;
  const render = () => elements(BwPanel());

  beforeEach(() => {
    rig = fakePanelApi(bwBag({ hiSat: 10 }));
    initRuntime(rig.api);
    initStore();
  });

  it("names the shortcut in the Black & White option's tooltip in Colour, not in panel text", () => {
    rig = fakePanelApi({});
    initRuntime(rig.api);
    initStore();
    const tree = render();
    expect(texts(tree).filter((t) => t.includes("Black & White"))).toEqual([]);
    expect(blackAndWhiteTitle(tree)).toBe("Press V or choose Black & White.");
  });

  it("shows the Custom response's normalized weights in a tooltip, not in panel text", () => {
    rig = fakePanelApi(bwBag({ response: 6, mixR: 100, mixG: 60, mixB: 40 }));
    initRuntime(rig.api);
    initStore();
    const tree = render();
    expect(texts(tree).filter((t) => t.startsWith("Normalized"))).toEqual([]);
    const readout = "Normalized: R 0.50 · G 0.30 · B 0.20";
    for (const key of ["mixR", "mixG", "mixB"] as const) expect(sliderFor(tree, key).props.title).toBe(readout);
    expect(tree.filter((el) => el.props.title === readout)).toHaveLength(3);
    expect(tree.some((el) => el.type === "div" && "title" in el.props)).toBe(false);
  });

  it("edits the photo's own values", () => {
    const tree = render();
    call(sliderFor(tree, "hiSat"), "onChange", 40);
    call(sliderFor(tree, "hiSat"), "onCommit");
    expect(readParams(rig.develop.store.getState().paramBag).hiSat).toBe(40);
    expect(rig.develop.commits.map((c) => c.label)).toEqual(["Black & White highlights saturation"]);
  });

  // A Field label under a Section title is a second heading in the same look,
  // so each choice opens a Section of its own and that title is its only label.
  it("heads each choice with one Section title and no Field label under it", () => {
    const tree = render();
    expect(tree.filter((el) => el.type === "Field")).toEqual([]);
    for (const [title, label] of [["Response", "Response"], ["Filter", "Filter"], ["Toning", "Toner"]]) {
      const section = find(tree, "Section", (p) => p.title === title);
      const first = elements(section.children)[0];
      expect(first.type, title).toBe("Stack");
      expect(first.children[0], title).toMatchObject({ type: "Select", props: { ariaLabel: label } });
    }
    expect(tree.filter((el) => el.type === "span")).toEqual([]);
  });

  // A tooltip that only repeats the heading above it tells the reader nothing.
  it("explains each choice in its tooltip rather than repeating its name", () => {
    const tree = render();
    const titles = Object.fromEntries(
      ["Response", "Filter", "Toner"].map((label) => [label, find(tree, "Select", (p) => p.ariaLabel === label).props.title]),
    );
    expect(titles).toEqual({
      Response: "How the film turns each colour into grey",
      Filter: "A coloured filter over the lens: it lightens its own colour and darkens the opposite",
      Toner: "A toner recipe that tints the print by tone",
    });
  });

  // The Toning Section also holds split toning and paper, so its title doesn't
  // name the Select; at rest the Select says what it chooses.
  it("names the toner Select's empty choice as no toner", () => {
    const toner = find(render(), "Select", (p) => p.ariaLabel === "Toner");
    expect((toner.props.options as { label: string }[])[0]).toEqual({ value: "0", label: "No toner" });
  });

  // An unstored default reads as the option shown; picking it again only added
  // the explicit key, an undo step that changed nothing.
  it("commits no step when a choice re-picks the option it already shows", () => {
    rig = fakePanelApi(treatmentPatch(true));
    initRuntime(rig.api);
    initStore();
    const before = { ...rig.develop.store.getState().paramBag };
    const tree = render();
    call(find(tree, "Select", (p) => p.ariaLabel === "Response"), "onChange", "0");
    call(find(tree, "Select", (p) => p.ariaLabel === "Filter"), "onChange", "0");
    call(find(tree, "Select", (p) => p.ariaLabel === "Toner"), "onChange", "0");
    expect(rig.develop.commits).toEqual([]);
    expect(rig.develop.store.getState().paramBag).toEqual(before);
  });

  it("tells the filter's Strength from the toner's in history", () => {
    rig = fakePanelApi(bwBag({ filterType: 4, toner: 1 }));
    initRuntime(rig.api);
    initStore();
    const tree = render();
    call(sliderFor(tree, "filterStrength"), "onCommit");
    call(sliderFor(tree, "tonerStrength"), "onCommit");
    expect(rig.develop.commits.map((c) => c.label)).toEqual(["Black & White filter strength", "Black & White toner strength"]);
  });

  // Core's AutoButton wraps its button in a div with a bottom margin, so
  // centring the row set Auto 4px above Target; both sit at the row's top.
  it("lines Target and Auto up along the top of their row", () => {
    const row = find(render(), "Row", (p) => p.key === "tools");
    expect(row.props.align).toBe("flex-start");
  });

  it("names the chosen option in a choice's history step", () => {
    const tree = render();
    call(find(tree, "Select", (p) => p.ariaLabel === "Response"), "onChange", "3");
    call(find(tree, "Select", (p) => p.ariaLabel === "Filter"), "onChange", "4");
    call(find(tree, "Select", (p) => p.ariaLabel === "Toner"), "onChange", "7");
    expect(readParams(rig.develop.store.getState().paramBag)).toMatchObject({ response: 3, filterType: 4, toner: 7 });
    expect(rig.develop.commits.map((c) => c.label)).toEqual([
      "Black & White response: Orthochromatic",
      "Black & White filter: Red (#25)",
      "Black & White toner: Split (selenium + sepia)",
    ]);
  });

  // Core's panels inset their body 12px in the dock, so labels, tracks and
  // values line up down the column.
  it("insets its body 12px in the dock, in Colour and in Black & White", () => {
    expect(elements(BwPanel())[0].props.style).toEqual({ padding: 12 });
    rig = fakePanelApi({});
    initRuntime(rig.api);
    initStore();
    expect(elements(BwPanel())[0].props.style).toEqual({ padding: 12 });
  });

  // Core Basic's Auto, and White Balance's pattern for a tool button beside it.
  it("uses core's Auto button and a Target toggle announced as pressed", () => {
    const tree = render();
    expect(buttons(tree, "Auto")).toEqual([]);
    const auto = autoButtons(tree);
    expect(auto).toHaveLength(1);
    expect(auto[0].props.title).toBe("Set the eight colours so the photo's colour contrast survives in grey");
    const [target] = buttons(tree, "Target");
    expect(target.props).toMatchObject({ size: "sm", active: false, "aria-pressed": false });
    // HSL's Target, the panel above in the dock, leads with core's eyedropper.
    expect(target.children[0]).toMatchObject({ type: "PickerIcon" });
    call(target, "onClick");
    expect(buttons(render(), "Target")[0].props).toMatchObject({ active: true, "aria-pressed": true });
  });

  // Each sits under a colour field that already names its tone, so the slider
  // labels stay short; the history step still says which one moved.
  it("labels the toning sliders briefly and names the tone in history", () => {
    const tree = render();
    const toning = { hiHue: "Hue", hiSat: "Saturation", shHue: "Hue", shSat: "Saturation", paperHue: "Hue", paperSat: "Saturation" };
    for (const [key, label] of Object.entries(toning)) expect(sliderFor(tree, key).props.label).toBe(label);
    call(sliderFor(tree, "shHue"), "onCommit");
    call(sliderFor(tree, "paperSat"), "onCommit");
    expect(rig.develop.commits.map((c) => c.label)).toEqual(["Black & White shadows hue", "Black & White paper saturation"]);
  });

  // The positive control for the mask's version: the same search finds both
  // tools here, and they reach the photo.
  it("offers Auto, which renders the photo, and the target tool", () => {
    const tree = render();
    expect(autoButtons(tree)).toHaveLength(1);
    call(buttons(tree, "Target")[0], "onClick");
    expect(store().getState().target).toBe(true);
    call(autoButtons(tree)[0], "onClick");
    expect(rig.renders).toEqual(["p"]);
  });
});

describe("the Mix layouts", () => {
  let rig: PanelRig;
  const render = () => elements(BwPanel());
  const swatches = (tree: FakeElement[]) => tree.filter((el) => el.type === "ColourSwatches");
  const pick = (i: number) => call(find(render(), "ColourSwatches", () => true), "onChange", String(i));
  const bandSliders = (tree: FakeElement[]) => tree.filter((el) => el.type === "Slider" && String(el.props.key).startsWith("band"));
  const weight = (tree: FakeElement[]) => find(tree, "Slider", (p) => p.label === "Weight (EV)");
  const mixHeader = (tree: FakeElement[]) => elements(find(tree, "Section", (p) => p.title === "Mix").props.right);
  const mixLayout = (tree: FakeElement[]) => find(mixHeader(tree), "SegmentedControl", () => true);

  function mount(bag: Record<string, unknown>, mixViewPref: "full" | "simple" = "simple") {
    rig = fakePanelApi(bag);
    initRuntime(rig.api);
    initStore();
    store().getState().setMixViewPref(mixViewPref);
  }

  it("opens on the full eight sliders, with no swatches, until Preferences says otherwise", () => {
    mount(bwBag(), "full");
    const tree = render();
    expect(bandSliders(tree)).toHaveLength(8);
    expect(swatches(tree)).toEqual([]);
    expect(tree.filter((el) => el.type === "Slider" && el.props.label === "Weight (EV)")).toEqual([]);
  });

  it("offers Full and Simple in the Mix header, each explained in a tooltip", () => {
    mount(bwBag());
    const control = mixLayout(render());
    expect(control.props.value).toBe("simple");
    expect(control.props.options).toEqual([
      { value: "full", label: "Full", title: expect.any(String) },
      { value: "simple", label: "Simple", title: expect.any(String) },
    ]);
    expect(find(mixHeader(render()), "div", (p) => p.role === "group").props["aria-label"]).toBe("Mix layout");
  });

  it("shows eight named colour swatches with red marked, and one Weight slider", () => {
    mount(bwBag({ bands: [20, 0, 0, 0, 0, 50, 0, 0] }));
    const tree = render();
    const [row] = swatches(tree);
    const items = row.props.items as { label: string; colour: string }[];
    expect(items.map((it) => it.label)).toEqual([...BAND_LABELS]);
    expect(items.map((it) => it.colour)).toEqual([...BAND_COLOURS]);
    expect(row.props).toMatchObject({ value: "0", ariaLabel: "Colour" });
    expect(bandSliders(tree)).toEqual([]);
    expect(weight(tree).props).toMatchObject({ min: -2, max: 2, step: 0.02, defaultValue: 0, value: 0.4 });
    expect(tree.filter((el) => el.type === "Slider" && el.props.label === "Strength")).toEqual([]);
  });

  it("names the chosen colour in the Weight slider's accessible name", () => {
    mount(bwBag());
    expect(weight(render()).props.ariaLabel).toBe("Red weight");
    pick(5);
    expect(weight(render()).props.ariaLabel).toBe(`${BAND_LABELS[5]} weight`);
  });

  it("picks a colour with its swatch and shows that colour's weight in stops", () => {
    mount(bwBag({ bands: [20, 0, 0, 0, 0, 50, 0, -100] }));
    pick(5);
    expect(store().getState().mixColour).toBe(5);
    const tree = render();
    expect(swatches(tree)[0].props.value).toBe("5");
    expect(weight(tree).props.value).toBe(1);
    pick(7);
    expect(weight(render()).props.value).toBe(-2);
  });

  it("writes the weight as the colour's mix value, 1 EV being 50, and commits under the colour", () => {
    mount(bwBag({ bands: [10, 0, 0, 0, 0, 0, 0, 0] }));
    pick(2);
    const tree = render();
    call(weight(tree), "onChange", 1.5);
    call(weight(tree), "onCommit");
    expect(readParams(rig.develop.store.getState().paramBag).bands).toEqual([10, 0, 75, 0, 0, 0, 0, 0]);
    expect(rig.develop.commits.map((c) => c.label)).toEqual(["Black & White yellow mix"]);
  });

  it("never stores a negative zero, and keeps whole mix steps for an off-step weight", () => {
    mount(bwBag());
    const tree = render();
    call(weight(tree), "onChange", -0.004);
    expect(Object.is(readParams(rig.develop.store.getState().paramBag).bands[0], -0)).toBe(false);
    call(weight(tree), "onChange", 0.61);
    expect(readParams(rig.develop.store.getState().paramBag).bands[0]).toBe(31);
  });

  it("shows the same mix in both layouts", () => {
    mount(bwBag({ bands: [0, 0, 0, 0, 0, 0, 0, 40] }));
    pick(7);
    expect(weight(render()).props.value).toBe(0.8);
    call(mixLayout(render()), "onChange", "full");
    expect(bandSliders(render())[7].props.value).toBe(40);
  });

  it("switches layout from the header for the session, and follows Preferences until then", () => {
    mount(bwBag());
    call(mixLayout(render()), "onChange", "full");
    expect(bandSliders(render())).toHaveLength(8);
    store().getState().setMixViewPref("simple");
    expect(swatches(render())).toHaveLength(1);
    call(mixLayout(render()), "onChange", "full");
    store().getState().setMixViewPref("full");
    store().getState().setMixViewPref("simple");
    expect(swatches(render())).toHaveLength(1);
  });

  it("keeps Auto and Target above the simple view, in the dock only", () => {
    mount(bwBag());
    expect(autoButtons(render())).toHaveLength(1);
    expect(buttons(render(), "Target")).toHaveLength(1);
    rig.inMask(bwBag());
    expect(autoButtons(render())).toEqual([]);
    expect(swatches(render())).toHaveLength(1);
  });

  it("edits a mask's own mix from the simple view", () => {
    mount(bwBag({ bands: [5, 5, 5, 5, 5, 5, 5, 5] }));
    const mask = rig.inMask(bwBag());
    const tree = render();
    call(weight(tree), "onChange", -1);
    call(weight(tree), "onCommit");
    expect(readParams(mask.getState().bag).bands[0]).toBe(-50);
    expect(readParams(rig.develop.store.getState().paramBag).bands[0]).toBe(5);
    expect(rig.maskCommits).toEqual(["Black & White red mix"]);
  });
});

/** Each slider's accessible name, qualified by the groups around it, as a
 *  screen reader announces them on the way in. */
function sliderNames(node: unknown, groups: string[] = []): string[] {
  if (Array.isArray(node)) return node.flatMap((n) => sliderNames(n, groups));
  if (typeof node !== "object" || node === null || !("props" in node) || !("children" in node)) return [];
  const el = node as FakeElement;
  const label = el.props["aria-label"];
  const inner = el.props.role === "group" && typeof label === "string" ? [...groups, label] : groups;
  const own = el.type === "Slider" ? [[...inner, String(el.props.label || el.props.ariaLabel)].join(" > ")] : [];
  return [...own, ...el.children.flatMap((c) => sliderNames(c, inner))];
}

describe("slider names", () => {
  const everything = bwBag({ response: 6, filterType: 4, toner: 1 });

  // Four Hues, three Saturations, two Strengths and two sets of Red, Green and
  // Blue read the same to a screen reader unless a named group sets them apart.
  it("tells every slider apart by the groups it sits in, in the dock and in a mask", () => {
    for (const masked of [false, true]) {
      const rig = fakePanelApi(everything);
      if (masked) rig.inMask(everything);
      initRuntime(rig.api);
      initStore();
      const names = sliderNames(BwPanel());
      expect(names).toHaveLength(23);
      expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
    }
  });

  it("keeps the visible labels short", () => {
    const rig = fakePanelApi(everything);
    initRuntime(rig.api);
    initStore();
    const names = sliderNames(BwPanel());
    expect(names).toContain("Highlights > Hue");
    expect(names).toContain("Toner > Strength");
    expect(names).toContain("Custom response > Red");
    expect(names).toContain("Mix > Red");
  });
});

describe("split-toning Balance", () => {
  let rig: PanelRig;
  const balance = () => find(elements(BwPanel()), "Slider", (p) => p.key === "balance");
  const stored = () => readParams(rig.develop.store.getState().paramBag).balance;

  beforeEach(() => {
    rig = fakePanelApi(bwBag({ balance: 30 }));
    initRuntime(rig.api);
    initStore();
  });

  // Today's direction: right moves the pivot up, so the Shadows colour reaches
  // lighter tones.
  it("by default reads the stored value and says which way right goes", () => {
    expect(store().getState().balanceDirection).toBe("shadows");
    expect(balance().props.value).toBe(30);
    expect(balance().props.title).toBe(
      "Right spreads the Shadows colour into lighter tones; left spreads the Highlights colour into darker tones",
    );
    call(balance(), "onChange", 50);
    expect(stored()).toBe(50);
  });

  // The preference turns the slider round, not the stored value: the same edit
  // renders the same on every machine and in export.
  it("runs the other way when the preference favours Highlights, keeping the stored meaning", () => {
    store().getState().setBalanceDirection("highlights");
    expect(balance().props.value).toBe(-30);
    expect(balance().props.title).toBe(
      "Right spreads the Highlights colour into darker tones; left spreads the Shadows colour into lighter tones",
    );
    call(balance(), "onChange", 50);
    expect(stored()).toBe(-50);
    call(balance(), "onChange", 0);
    expect(Object.is(stored(), -0)).toBe(false);
  });
});

// The same panel edits a mask in the Masking panel's Adjust tab. Auto and the
// target tool read the whole photo and write the photo's own mix, so they
// aren't there.
describe("BwPanel in a mask", () => {
  let rig: PanelRig;
  let mask: MaskStore;
  const render = () => elements(BwPanel());

  function mount(photoBag: Record<string, unknown>, maskBag: Record<string, unknown>) {
    rig = fakePanelApi(photoBag);
    mask = rig.inMask(maskBag);
    initRuntime(rig.api);
    initStore();
  }

  it("shows the mask's values, not the photo's", () => {
    mount(bwBag({ response: 1 }), bwBag({ response: 5 }));
    expect(find(render(), "Select", (p) => p.ariaLabel === "Response").props.value).toBe("5");
    mount(bwBag(), {});
    expect(find(render(), "SegmentedControl", () => true).props.value).toBe("colour");
  });

  it("writes a slider to the mask and commits it there, leaving the photo alone", () => {
    const photo = bwBag({ hiSat: 10 });
    mount(photo, bwBag());
    const tree = render();
    call(sliderFor(tree, "hiSat"), "onChange", 40);
    call(sliderFor(tree, "hiSat"), "onCommit");
    expect(readParams(mask.getState().bag).hiSat).toBe(40);
    expect(rig.develop.store.getState().paramBag).toEqual(photo);
    expect(rig.develop.commits).toEqual([]);
    expect(rig.maskCommits).toEqual(["Black & White highlights saturation"]);
  });

  // Moves outrun renders, so each starts from the mask's bands as they are now.
  it("moves a band from the mask's own mix as it stands", () => {
    const photo = bwBag({ bands: [50, 50, 50, 50, 50, 50, 50, 50] });
    mount(photo, bwBag({ bands: [10, 0, 0, 0, 0, 0, 0, 0] }));
    const tree = render();
    call(slider(tree, BAND_LABELS[2]), "onChange", 30);
    call(slider(tree, BAND_LABELS[3]), "onChange", -20);
    expect(readParams(mask.getState().bag).bands).toEqual([10, 0, 30, -20, 0, 0, 0, 0]);
    expect(rig.develop.store.getState().paramBag).toEqual(photo);
  });

  it("switches the mask's treatment, both stages' flags, as one step", () => {
    const photo = bwBag();
    mount(photo, {});
    const treatment = find(render(), "SegmentedControl", () => true);
    call(treatment, "onChange", "bw");
    call(treatment, "onChange", "bw");
    expect(mask.getState().bag).toMatchObject({ [KEY.convertOn]: 1, [KEY.toneOn]: 1 });
    expect(rig.develop.store.getState().paramBag).toEqual(photo);
    expect(rig.maskCommits).toEqual([LABEL_BW]);
  });

  // The mask card insets its body already; a second inset narrowed every track
  // and wrapped the treatment switch.
  it("adds no inset of its own inside the mask card, in Colour or in Black & White", () => {
    mount(bwBag(), bwBag());
    expect(elements(BwPanel())[0].props.style).toBeUndefined();
    mount(bwBag(), {});
    expect(elements(BwPanel())[0].props.style).toBeUndefined();
  });

  it("says how to convert inside the mask in a tooltip, without the photo's shortcut", () => {
    mount(bwBag(), {});
    const tree = render();
    expect(texts(tree).filter((t) => t.includes("Black & White"))).toEqual([]);
    expect(blackAndWhiteTitle(tree)).toBe("Choose Black & White to convert inside this mask.");
  });

  it("leaves out Auto and the target tool, so nothing in it reads the photo or arms a canvas tool", () => {
    const photo = bwBag();
    mount(photo, bwBag());
    const tree = render();
    expect(autoButtons(tree)).toEqual([]);
    expect(buttons(tree, "Target")).toEqual([]);
    for (const el of tree) if (typeof el.props.onClick === "function") call(el, "onClick");
    expect(store().getState().target).toBe(false);
    expect(rig.renders).toEqual([]);
    expect(rig.develop.store.getState().paramBag).toEqual(photo);
    expect(rig.develop.commits).toEqual([]);
  });
});

describe("colour fields", () => {
  let rig: PanelRig;
  const render = () => elements(BwPanel());
  const field = (tree: FakeElement[], label: string) => find(tree, "ColourField", (p) => p.label === label);
  const off = { [KEY.convertOn]: 0, [KEY.toneOn]: 0 };

  beforeEach(() => {
    rig = fakePanelApi(bwBag({ keepHue: 120, hiHue: 30, hiSat: 20, shHue: 200, shSat: 35, paperHue: 50, paperSat: 5 }));
    initRuntime(rig.api);
    initStore();
  });

  it("offers a hue-only Colour field for selective colour, showing the kept hue", () => {
    const f = field(render(), "Colour");
    expect(f.props.hue).toBe(120);
    expect("saturation" in f.props).toBe(false);
  });

  it("moves the kept hue live and commits it as one step", () => {
    const f = field(render(), "Colour");
    call(f, "onChange", { hue: 250 });
    call(field(render(), "Colour"), "onChange", { hue: 260 });
    expect(rig.develop.commits).toEqual([]);
    call(f, "onCommit");
    expect(readParams(rig.develop.store.getState().paramBag).keepHue).toBe(260);
    expect(rig.develop.commits.map((c) => c.label)).toEqual(["Black & White hue"]);
  });

  it("offers Highlights, Shadows and Paper fields with their own hue and saturation", () => {
    const tree = render();
    expect(field(tree, "Highlights").props).toMatchObject({ hue: 30, saturation: 20 });
    expect(field(tree, "Shadows").props).toMatchObject({ hue: 200, saturation: 35 });
    expect(field(tree, "Paper").props).toMatchObject({ hue: 50, saturation: 5 });
  });

  it("writes a toning colour's hue and saturation together, one undo step", () => {
    const f = field(render(), "Shadows");
    call(f, "onChange", { hue: 210, saturation: 50 });
    call(f, "onCommit");
    expect(readParams(rig.develop.store.getState().paramBag)).toMatchObject({ shHue: 210, shSat: 50, hiHue: 30, hiSat: 20 });
    expect(rig.develop.commits.map((c) => c.label)).toEqual(["Black & White shadows colour"]);
  });

  it("writes a paper colour to the paper's own keys", () => {
    const f = field(render(), "Paper");
    call(f, "onChange", { hue: 70, saturation: 8 });
    call(f, "onCommit");
    expect(readParams(rig.develop.store.getState().paramBag)).toMatchObject({ paperHue: 70, paperSat: 8 });
    expect(rig.develop.commits.map((c) => c.label)).toEqual(["Black & White paper colour"]);
  });

  it("samples the photo with the treatment off, so the pick isn't grey", () => {
    const tree = render();
    for (const label of ["Colour", "Highlights", "Shadows", "Paper"]) {
      expect(field(tree, label).props.pick).toEqual({ paramBag: off });
    }
  });

  it("edits the mask's own bag through the fields", () => {
    const photo = bwBag();
    const mask = rig.inMask(bwBag());
    const f = field(render(), "Highlights");
    call(f, "onChange", { hue: 15, saturation: 40 });
    call(f, "onCommit");
    expect(readParams(mask.getState().bag)).toMatchObject({ hiHue: 15, hiSat: 40 });
    expect(rig.develop.store.getState().paramBag).not.toEqual(photo);
    expect(rig.maskCommits).toEqual(["Black & White highlights colour"]);
    expect(rig.develop.commits).toEqual([]);
  });
});

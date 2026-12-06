// The Develop panel. In Colour treatment it shows the treatment switch (the
// shortcut is in its tooltip); in Black & White, the conversion, the eight-colour mix
// (with Auto and the target tool), selective colour and toning. Sliders write
// the bag live and commit one undo step on release.
//
// It edits whatever useParamScope hands it: the photo's bag in the dock, a
// mask's in the Masking panel's Adjust tab. Auto and the target tool read the
// whole photo and write the photo's own mix, so they show only in the dock.

import type { HTMLAttributes, ReactElement } from "react";
import { LABEL_BW, LABEL_COLOUR, runAuto } from "./actions";
import { conversionWeights } from "./model";
import {
  DEFAULTS,
  TOGGLE_ACTION,
  fieldPatch,
  paramsPatch,
  readParams,
  treatmentPatch,
  type BwParams,
  type NumericKey,
} from "./params";
import { balanceTitle, type MixView } from "./prefs";
import { api, h } from "./runtime";
import { store } from "./store";
import { BAND_COLOURS, BAND_LABELS, CUSTOM_RESPONSE, FILTERS, MIX_EV, RESPONSES, TONERS } from "./tables";

/** A hue slider's track: the colour wheel unrolled. */
export const HUE_TRACK =
  "linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)";

export function colourHint(combo: string): string {
  return combo ? `Press ${combo} or choose Black & White.` : "Choose Black & White to convert this photo.";
}

/** A mask's Colour hint: the shortcut toggles the photo, not the mask. */
export const MASK_COLOUR_HINT = "Choose Black & White to convert inside this mask.";

export function weightsReadout(p: BwParams): string {
  const [r, g, b] = conversionWeights(p);
  return `Normalized: R ${r.toFixed(2)} · G ${g.toFixed(2)} · B ${b.toFixed(2)}`;
}

/** Runs Auto and keeps the session's status in step. A run that throws (a
 *  commit that can't reach storage) counts as a failed one: busy always clears,
 *  or Auto would stay disabled until the app restarts. */
export async function pressAuto(run: () => Promise<boolean> = runAuto): Promise<void> {
  store().getState().setAuto("busy");
  let ok = false;
  try {
    ok = await run();
  } catch (err) {
    console.warn("[black-and-white] Auto failed:", err);
  } finally {
    store().getState().setAuto("idle");
  }
  if (!ok) api().ui.notify({ message: "Auto couldn't read the photo", tone: "warning" });
}

type Choice = "response" | "filterType" | "toner";

export function BwPanel(): ReactElement {
  const { Slider, AutoButton, PickerIcon } = api().components;
  const { Button, Select, SegmentedControl, Section, Row, Stack, ColourField, ColourSwatches } = api().ui;
  const scope = api().develop.useParamScope();
  const inMask = scope.maskId !== null;
  const photoId = api().stores.useDevelopStore((s) => s.photoId);
  const target = store()((s) => s.target);
  const auto = store()((s) => s.auto);
  const balanceDirection = store()((s) => s.balanceDirection);
  const mixView = store()((s) => s.mixViewPick ?? s.mixViewPref);
  const mixColour = store()((s) => s.mixColour);
  const p = readParams(scope.getParams());

  // Drags outrun React's renders, so a change that builds on the current
  // values starts from the bag the scope holds now, not this render's snapshot.
  const live = (): BwParams => readParams(scope.getParams());
  const write = (patch: Record<string, number>) => scope.setParams(patch);
  const commit = (what: string) => scope.commit(`Black & White ${what}`);

  const slider = (
    label: string,
    key: NumericKey,
    min: number,
    max: number,
    {
      track,
      history = label.toLowerCase(),
      title,
      reversed = false,
    }: { track?: string; history?: string; title?: string; reversed?: boolean } = {},
  ) => {
    // `|| 0` keeps a reversed zero from showing or storing as -0.
    const shown = (v: number) => (reversed ? -v : v) || 0;
    return h(Slider, {
      key,
      label,
      value: shown(p[key]),
      min,
      max,
      step: 1,
      defaultValue: shown(DEFAULTS[key]),
      trackBackground: track,
      title,
      onChange: (v: number) => write(fieldPatch(key, shown(v))),
      onCommit: () => commit(history),
    });
  };

  // Sliders that share a short label (four Hues, two Strengths, two sets of
  // Red, Green and Blue) are told apart by the named group around them; core's
  // Slider takes its accessible name from the visible label.
  const group = (key: string, name: string, child: ReactElement | null) =>
    child && h<HTMLAttributes<HTMLDivElement>>("div", { key, role: "group", "aria-label": name }, child);

  // The eyedropper samples the photo as it was before the conversion: the
  // treatment off, so the pick is the colour the stages receive, not grey.
  const pick = { paramBag: treatmentPatch(false) };

  const colourField = (label: string, hueKey: NumericKey, satKey?: NumericKey) =>
    h(ColourField, {
      key: `colour-${hueKey}`,
      label,
      hue: p[hueKey],
      ...(satKey ? { saturation: p[satKey] } : {}),
      pick,
      title: satKey ? `Choose the ${label.toLowerCase()} colour, or pick it from the photo` : "Choose the colour to keep, or pick it from the photo",
      onChange: (v: { hue: number; saturation?: number }) =>
        write({
          ...fieldPatch(hueKey, v.hue),
          ...(satKey && v.saturation !== undefined ? fieldPatch(satKey, v.saturation) : {}),
        }),
      onCommit: () => commit(satKey ? `${label.toLowerCase()} colour` : "hue"),
    });

  const tone = (key: string, label: string, hueKey: NumericKey, satKey: NumericKey) => {
    const name = label.toLowerCase();
    return group(
      key,
      label,
      h(
        Stack,
        { gap: 2 },
        colourField(label, hueKey, satKey),
        slider("Hue", hueKey, 0, 360, { track: HUE_TRACK, history: `${name} hue` }),
        slider("Saturation", satKey, 0, 100, { history: `${name} saturation` }),
      ),
    );
  };

  const writeBand = (i: number, v: number) => {
    const bands = [...live().bands];
    bands[i] = v;
    write(paramsPatch({ bands }));
  };

  const bandSlider = (label: string, i: number) =>
    h(Slider, {
      key: `band${i}`,
      label,
      value: p.bands[i],
      min: -100,
      max: 100,
      step: 1,
      defaultValue: 0,
      onChange: (v: number) => writeBand(i, v),
      onCommit: () => commit(`${label.toLowerCase()} mix`),
    });

  // A band's value is stops at full chroma in hundredths of MIX_EV; the
  // slider shows the stops, rounded so a value off the step never shows a
  // float's tail, and a zero is never -0.
  const bandStops = (i: number) => Math.round(p.bands[i] * MIX_EV) / 100 || 0;

  const swatches = h(ColourSwatches, {
    key: "swatches",
    ariaLabel: "Colour",
    items: BAND_LABELS.map((label, i) => ({ id: String(i), label, colour: BAND_COLOURS[i] })),
    value: String(mixColour),
    onChange: (id: string) => store().getState().setMixColour(Number(id)),
  });

  const weightSlider = h(Slider, {
    key: "weight",
    label: "Weight (EV)",
    ariaLabel: `${BAND_LABELS[mixColour]} weight`,
    title: "How many stops this colour lightens (positive) or darkens (negative) in grey, at full saturation",
    value: bandStops(mixColour),
    min: -MIX_EV,
    max: MIX_EV,
    step: MIX_EV / 100,
    defaultValue: 0,
    onChange: (v: number) => writeBand(mixColour, Math.round((v / MIX_EV) * 100) || 0),
    onCommit: () => commit(`${BAND_LABELS[mixColour].toLowerCase()} mix`),
  });

  const mixLayoutOptions: { value: MixView; label: string; title: string }[] = [
    { value: "full", label: "Full", title: "A slider for each of the eight colours" },
    { value: "simple", label: "Simple", title: "Pick a colour, then set its weight in stops" },
  ];

  const mixLayout = h<HTMLAttributes<HTMLDivElement>>(
    "div",
    { role: "group", "aria-label": "Mix layout" },
    h(SegmentedControl, {
      size: "sm",
      value: mixView,
      options: mixLayoutOptions,
      onChange: (v: string) => {
        const picked = mixLayoutOptions.find((o) => o.value === v);
        if (picked) store().getState().pickMixView(picked.value);
      },
    }),
  );

  // The Section a choice opens is its heading; a Field label would stack a
  // second heading in the same look right under it.
  const choice = (label: string, key: Choice, title: string, options: readonly { label: string }[]) =>
    h(Select, {
      key,
      value: String(p[key]),
      ariaLabel: label,
      title,
      options: options.map((o, i) => ({ value: String(i), label: o.label })),
      onChange: (v: string) => {
        const i = Number(v);
        // An unstored default shows as chosen; storing it would be a step that changes nothing.
        if (i === live()[key]) return;
        write(fieldPatch(key, i));
        commit(`${label.toLowerCase()}: ${options[i]?.label ?? v}`);
      },
    });

  const setTreatment = (on: boolean) => {
    if (on === live().on) return;
    write(treatmentPatch(on));
    scope.commit(on ? LABEL_BW : LABEL_COLOUR);
  };

  const treatment = h(SegmentedControl, {
    key: "treatment",
    value: p.on ? "bw" : "colour",
    size: "sm",
    options: [
      { value: "colour", label: "Colour" },
      {
        value: "bw",
        label: "Black & White",
        title: inMask ? MASK_COLOUR_HINT : colourHint(api().keybindings.getBinding(TOGGLE_ACTION)),
      },
    ],
    onChange: (v: string) => setTreatment(v === "bw"),
  });

  // Inset as core's panels are in the dock; a mask's card insets its own.
  const inset = inMask ? undefined : { padding: 12 };

  if (!p.on) return h(Stack, { gap: 6, style: inset }, treatment);

  const custom = p.response === CUSTOM_RESPONSE;
  const weights = custom ? weightsReadout(p) : undefined;
  const mixTools = inMask
    ? null
    : h(
        Row,
        // Core's AutoButton carries a bottom margin, so a centred row sets it
        // above Target; their tops line up instead.
        { key: "tools", justify: "space-between", align: "flex-start" },
        h(
          Button,
          {
            size: "sm",
            active: target,
            "aria-pressed": target,
            disabled: !photoId,
            title: "Drag up or down over a colour in the photo to lighten or darken it (Esc ends)",
            onClick: () => store().getState().setTarget(!target),
          },
          h(PickerIcon, {}),
          "Target",
        ),
        h(AutoButton, {
          disabled: !photoId || auto === "busy",
          title: "Set the eight colours so the photo's colour contrast survives in grey",
          onClick: () => void pressAuto(),
        }),
      );

  return h(
    Stack,
    { gap: 6, style: inset },
    treatment,
    h(
      Section,
      { key: "response", title: "Response" },
      h(
        Stack,
        { gap: 4 },
        choice("Response", "response", "How the film turns each colour into grey", RESPONSES),
        custom
          ? group(
              "weights",
              "Custom response",
              h(
                Stack,
                { gap: 2 },
                slider("Red", "mixR", -200, 200, { title: weights }),
                slider("Green", "mixG", -200, 200, { title: weights }),
                slider("Blue", "mixB", -200, 200, { title: weights }),
              ),
            )
          : null,
      ),
    ),
    h(
      Section,
      { key: "filter", title: "Filter" },
      h(
        Stack,
        { gap: 4 },
        choice("Filter", "filterType", "A coloured filter over the lens: it lightens its own colour and darkens the opposite", FILTERS),
        p.filterType !== 0
          ? group("strength", "Filter", slider("Strength", "filterStrength", 0, 100, { history: "filter strength" }))
          : null,
      ),
    ),
    h(
      Section,
      { key: "mix", title: "Mix", right: mixLayout },
      h(
        Stack,
        { gap: 4 },
        mixTools,
        mixView === "simple"
          ? h(Stack, { gap: 4 }, swatches, group("bands", "Mix", weightSlider))
          : group("bands", "Mix", h(Stack, { gap: 2 }, ...BAND_LABELS.map((label, i) => bandSlider(label, i)))),
      ),
    ),
    h(
      Section,
      { key: "keep", title: "Selective colour" },
      group(
        "keep",
        "Selective colour",
        h(
          Stack,
          { gap: 2 },
          colourField("Colour", "keepHue"),
          slider("Hue", "keepHue", 0, 360, { track: HUE_TRACK }),
          slider("Range", "keepRange", 5, 90),
          slider("Amount", "keepAmount", 0, 100),
        ),
      ),
    ),
    h(
      Section,
      { key: "toning", title: "Toning" },
      h(
        Stack,
        { gap: 4 },
        choice("Toner", "toner", "A toner recipe that tints the print by tone", TONERS),
        p.toner !== 0
          ? group("strength", "Toner", slider("Strength", "tonerStrength", 0, 100, { history: "toner strength" }))
          : null,
        tone("hi", "Highlights", "hiHue", "hiSat"),
        tone("sh", "Shadows", "shHue", "shSat"),
        slider("Balance", "balance", -100, 100, {
          title: balanceTitle(balanceDirection),
          reversed: balanceDirection === "highlights",
        }),
        tone("paper", "Paper", "paperHue", "paperSat"),
      ),
    ),
  );
}

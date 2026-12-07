// The two processing stages. No passes: both are per-pixel point operations,
// so they cost no texture fetches and the host never runs a prepass for them.

import { CONVERT_GLSL, CONVERT_HELPERS, TONE_GLSL, TONE_HELPERS } from "./glsl";
import { CONVERT_ID, FIELDS, TONE_ID, type FieldSpec } from "./params";
import type { ProcessingStageContribution, UniformDeclaration } from "./safelight";

export function stageUniforms(stage: FieldSpec["stage"]): UniformDeclaration[] {
  return FIELDS.filter((f) => f.stage === stage).map((f) => ({
    key: f.key,
    glslType: f.type,
    default: f.def,
    range: { min: f.min, max: f.max, step: 1 },
    label: f.label,
    ...(f.display ? { display: f.display } : {}),
  }));
}

export function convertStage(): ProcessingStageContribution {
  return {
    id: CONVERT_ID,
    name: "Black & White",
    // Late in scene-linear: colour extensions in this phase act as
    // pre-conversion filters, and tone-map stages see the mono image.
    phase: "scene-linear",
    priority: 900,
    glsl: CONVERT_GLSL,
    helpers: CONVERT_HELPERS,
    uniforms: stageUniforms("convert"),
    presetScope: "global",
    dormantWhen: { on: 0 },
    // A mask's copy runs right after this one, on the colours it hands on: on
    // a photo in Colour it converts inside the mask; on one already in Black &
    // White it gets greys, which the mix and selective colour can't act on.
    mask: { maskable: true },
  };
}

export function toneStage(): ProcessingStageContribution {
  return {
    id: TONE_ID,
    name: "Black & White toning",
    // After the core's display tools, so toning tints the finished print.
    phase: "display-adjust",
    priority: 100,
    glsl: TONE_GLSL,
    helpers: TONE_HELPERS,
    uniforms: stageUniforms("tone"),
    presetScope: "global",
    dormantWhen: { on: 0 },
    // Declared so the host adds no clip: on process version 2 a display stage
    // without a space is clipped ahead of its block, outside its `on` gate,
    // which would clip every Colour photo before the core Vignette and Grain.
    // The display's own space converts and clips nothing; the block clips its
    // input itself, once it is on and a toner, split tone or paper tint is set.
    space: { encoding: "perceptual" },
    // A mask's copy tones the print inside the mask. Like this stage it hands
    // its input on untouched until its own treatment and a toning control are set.
    mask: { maskable: true },
  };
}

export function allStages(): ProcessingStageContribution[] {
  return [convertStage(), toneStage()];
}

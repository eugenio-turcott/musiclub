import {LEGACY_DENSITIES,LEGACY_PIXEL_MODES,NUMBERED_OPTIONS,NUMBERED_SETTINGS,PIXEL_OPTIONS,PIXEL_MODES} from './pintadiscoParameters.mjs';
import {numberedDensity} from './pintadiscoGuides.mjs';
import {PINTADISCO_CURRENT_RULESET,paintingModeXP} from './pintudiscoRules.mjs';

export const DRAWING_ID = /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i;
export const DRAWING_BODY_LIMIT = 4750000;
export const isDrawingMode = value => Object.hasOwn(paintingModeXP(PINTADISCO_CURRENT_RULESET),value);
export const editableDrawingMode = mode => mode === 'easy' ? 'medium' : mode;
const drawingModeLabels = {easy:'Fácil',medium:'Difícil',hard:'Extremo',
  ...Object.fromEntries(NUMBERED_OPTIONS.map(mode=>[mode.id,`Fácil · ${mode.title}`])),
  ...Object.fromEntries(PIXEL_OPTIONS.map(mode=>[mode.id,`Medio · ${mode.title}`]))};
export const drawingModeLabel = (mode,ruleset) => ruleset && ruleset<3 && mode==='medium' ? 'Medio' :
  ruleset && ruleset<3 && mode==='hard' ? 'Difícil' : drawingModeLabels[mode];
const shade = /^#[a-f\d]{6}$/i;
const payload = /^[A-Za-z0-9+/]+={0,2}$/;

function imageData(value, mime, maxBytes) {
  const prefix = `data:image/${mime};base64,`;
  return typeof value === 'string' && value.length <= maxBytes &&
    value.startsWith(prefix) && payload.test(value.slice(prefix.length));
}

function validLayout({palette, regions, fills}, mode) {
  const pixel = PIXEL_MODES[mode];
  const sample = pixel ? regions?.width : NUMBERED_SETTINGS.sample;
  if (!Array.isArray(palette) || palette.length < 1 || palette.length > 96 || !palette.every(color => shade.test(color))) return false;
  if (pixel && sample!==pixel.side && sample!==LEGACY_PIXEL_MODES[mode].side) return false;
  const count = regions?.count;
  const validCount = pixel ? count === sample ** 2 :
    count === palette.length * numberedDensity(mode) || count === palette.length * LEGACY_DENSITIES[mode];
  if (regions?.width !== sample || regions?.height !== sample || !validCount ||
      !Array.isArray(regions.spans) || regions.spans.length % 2 || regions.spans.length > sample ** 2 * 2 ||
      !Array.isArray(regions.anchors) || regions.anchors.length !== count ||
      !Array.isArray(fills) || fills.length !== count + 1 || fills[0] !== 0) return false;
  if (!regions.anchors.every(point => point && Number.isFinite(point.x) && point.x >= 0 && point.x < 1 &&
      Number.isFinite(point.y) && point.y >= 0 && point.y < 1 && Number.isInteger(point.number) &&
      point.number >= 1 && point.number <= palette.length && Number.isInteger(point.radius) && point.radius >= 0 && point.radius <= sample) ||
      !fills.every(color => Number.isInteger(color) && color >= 0 && color <= palette.length)) return false;
  const covered = new Set();
  let pixels = 0;
  for (let index = 0; index < regions.spans.length; index += 2) {
    const id = regions.spans[index];
    const size = regions.spans[index + 1];
    if (!Number.isInteger(id) || id < 1 || id > count || !Number.isInteger(size) || size < 1) return false;
    if (pixel && (size !== 1 || id !== index/2 + 1)) return false;
    covered.add(id);
    pixels += size;
    if (pixels > sample ** 2) return false;
  }
  return pixels === sample ** 2 && covered.size === count;
}

export function drawingDraftInput(value) {
  if (!value || typeof value !== 'object') return null;
  const {id,writeId,owner,albumId,roundId,mode,revision,completed,progress,preview,drawing,assessment,revisionSeconds} = value;
  if (!DRAWING_ID.test(id) || !DRAWING_ID.test(writeId) || !DRAWING_ID.test(owner) || !DRAWING_ID.test(albumId) ||
      (roundId != null && !DRAWING_ID.test(roundId)) ||
      !isDrawingMode(mode) || !Number.isInteger(revision) || revision < 0 || revision >= 2147483647 ||
      typeof completed !== 'boolean' || !Number.isFinite(progress) || progress < 0 || progress > 100 ||
      !(imageData(preview, 'webp', 131072) || imageData(preview, 'png', 131072)) ||
      !drawing || typeof drawing !== 'object' || (revisionSeconds!=null &&
        (!Number.isInteger(revisionSeconds) || revisionSeconds<1 || revisionSeconds>2147483647)) || (assessment != null &&
        (!completed || !roundId || typeof assessment !== 'string' || assessment.length !== 21848 || !payload.test(assessment)))) return null;

  const numbered = numberedDensity(mode) > 0 || Boolean(PIXEL_MODES[mode]);
  if (numbered ? !validLayout(drawing, mode) : !imageData(drawing.image, 'png', 4400000)) return null;
  return {id,writeId,owner,albumId,roundId:roundId ?? null,mode,revision,completed,progress,preview,assessment,revisionSeconds,
    drawing:numbered ? {palette:drawing.palette,regions:drawing.regions,fills:drawing.fills} : {image:drawing.image}};
}

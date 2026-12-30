export const NUMBERED_OPTIONS = Object.freeze([
  {id:'easy-a', title:'Surco', multiplier:5},
  {id:'easy-b', title:'Doble surco', multiplier:15},
  {id:'easy-c', title:'Microsurco', multiplier:25},
]);

export const PALETTE_SETTINGS = Object.freeze({sample:128, maximum:96, mergeDistance:.028, minimumShare:.0012, minimumPixels:3});
export const NUMBERED_SETTINGS = Object.freeze({sample:176, fineZoneShare:.001, thinLabelMin:4.5,
  edgeWeight:45, toneWeight:17, detailEdgeWeight:57, detailToneWeight:26});
export const MONO_SETTINGS = Object.freeze({contrast:.48, exponent:.74, alpha:229});

export const MASK_SETTINGS = Object.freeze({
  baseSize:320,
  detailStep:32,
  contourPercentile:.79,
  finePercentile:.62,
  minimumContrast:22,
  fineMinimumContrast:15,
  weakRatio:.48,
  fragment:5,
  rawWeight:.74,
  edgeBoost:1.65,
  seamPercentile:.72,
  seamGain:2.3,
  seamOffset:2.2,
  maximumSeam:9,
  minimumSeam:3.5,
  zoneScale:.32,
  zoneScaleStep:.04,
  speckShare:.00017,
  tinyShare:.00052,
  tinyShareStep:.00008,
  smallJoinRatio:.65,
  meanJoinRatio:.82,
  meanColorLimit:7.5,
  meanColorStep:1.1,
  inkSize:448,
  inkAlpha:148,
  fineAlpha:76,
  seamWidth:.0028,
  seamOpacity:.73,
});

export const maskResolution = (detail, settings = MASK_SETTINGS) => settings.baseSize + detail * settings.detailStep;

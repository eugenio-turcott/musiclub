import {MASK_SETTINGS, MONO_SETTINGS, NUMBERED_SETTINGS} from './pintadiscoParameters.mjs';

const groups = {
  gray: MONO_SETTINGS,
  ink: MASK_SETTINGS,
  numbered: NUMBERED_SETTINGS,
};

// Integers and small bounded steps keep browser trials and the catalog job on the same settings.
const range = (label, min, max, step, help) => ({label, min, max, step, help});
export const GUIDE_CONTROLS = {
  gray: {
    contrast: range('Contraste local', 0, 1.5, .01, 'Realza las transiciones entre zonas claras y oscuras.'),
    exponent: range('Claridad de sombras', .35, 1.35, .01, 'Cuanto menor sea el valor, más claras se ven las sombras.'),
    alpha: range('Opacidad máxima', 90, 255, 1, 'Controla la fuerza con la que se ve la guía sobre el lienzo.'),
  },
  ink: {
    contourPercentile: range('Percentil de contorno', .60, .96, .01, 'Un valor mayor conserva menos bordes principales.'),
    minimumContrast: range('Contraste mínimo del contorno', 8, 55, 1, 'Descarta contornos demasiado suaves, incluso en portadas de bajo contraste.'),
    weakRatio: range('Continuidad de contornos', .25, .85, .01, 'Un valor menor permite conectar trazos más suaves a los fuertes.'),
    fragment: range('Tamaño mínimo del trazo', 2, 18, 1, 'Descarta trazos aislados de menos píxeles que este valor.'),
    zoneScale: range('Escala de las zonas', .16, .64, .01, 'Un valor mayor permite unir más áreas de color en una sola zona.'),
    edgeBoost: range('Protección de bordes', 1, 3, .05, 'Reduce las uniones que cruzan un contorno detectado.'),
    finePercentile: range('Percentil de tinta fina', .40, .90, .01, 'Un valor mayor conserva menos detalles finos.'),
    fineMinimumContrast: range('Contraste mínimo del detalle', 5, 42, 1, 'Descarta los detalles de poco contraste.'),
    fineAlpha: range('Opacidad de tinta fina', 0, 170, 1, 'Baja hasta cero para ocultar los detalles finos sin cambiar las zonas.'),
    seamWidth: range('Grosor del borde de zona', .001, .006, .0001, 'Fracción del lado mayor de la portada.'),
  },
  numbered: {
    edgeWeight: range('Peso de los bordes', 15, 100, 1, 'Un valor mayor dificulta que una zona cruce un borde de la portada.'),
    toneWeight: range('Peso del color', 5, 75, 1, 'Un valor mayor da preferencia a tonos cercanos al color de la zona.'),
    detailEdgeWeight: range('Bordes en la propuesta detallada', 15, 120, 1, 'Peso de los bordes en la segunda propuesta que evalúa el algoritmo.'),
    detailToneWeight: range('Color en la propuesta detallada', 5, 85, 1, 'Peso del color en la segunda propuesta. Se conserva la que mejor reconstruye la portada.'),
    thinLabelMin: range('Tamaño mínimo del número', 3, 8, .1, 'Aumenta el tamaño de los números en las regiones más pequeñas.'),
  },
};

export const DEFAULT_GUIDE_TUNING = Object.fromEntries(Object.entries(GUIDE_CONTROLS).map(([group, controls]) => [
  group, Object.fromEntries(Object.keys(controls).map(key => [key, groups[group][key]])),
]));

export function validateGuideTuning(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Ajustes inválidos.');
  if (Object.keys(input).some(group => !Object.hasOwn(GUIDE_CONTROLS, group))) throw new Error('Grupo de ajustes inválido.');
  return Object.fromEntries(Object.entries(GUIDE_CONTROLS).map(([group, controls]) => {
    const values = input[group] ?? {};
    if (typeof values !== 'object' || Array.isArray(values) || Object.keys(values).some(key => !Object.hasOwn(controls, key))) {
      throw new Error('Parámetro de guía inválido.');
    }
    return [group, Object.fromEntries(Object.entries(controls).map(([key, {min, max, step, label}]) => {
      const value = Object.hasOwn(values, key) ? values[key] : DEFAULT_GUIDE_TUNING[group][key];
      const steps = (value - min) / step;
      if (!Number.isFinite(value) || value < min || value > max || Math.abs(steps - Math.round(steps)) > 1e-6) {
        throw new Error(`Valor fuera del rango para ${label}.`);
      }
      return [key, value];
    }))];
  }));
}

export function guideTuningSettings(input) {
  const values = validateGuideTuning(input);
  return Object.fromEntries(Object.entries(groups).map(([name, defaults]) => [name, {...defaults, ...values[name]}]));
}

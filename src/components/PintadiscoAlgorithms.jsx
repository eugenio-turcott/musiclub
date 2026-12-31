import {NUMBERED_OPTIONS,PIXEL_OPTIONS,PALETTE_SETTINGS as palette} from '../utils/pintadiscoParameters.mjs';
import {guideTuningSettings} from '../utils/pintadiscoTuning.mjs';
import model from '../data/coverDrawingModel.json';
import {useDialogFocus} from '../hooks/useDialogFocus';
import {UiIcon} from './UiIcon';
import styles from './PintadiscoAdmin.module.css';

const format=new Intl.NumberFormat('es-MX',{maximumFractionDigits:4});
const percent=value=>`${format.format(value*100)}%`;
const asText=value=>Array.isArray(value)?value.join('–'):format.format(value);

function Parameters({items}){
  return <dl>{items.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{typeof value==='number'?asText(value):value}</dd></div>)}</dl>;
}

export function PintadiscoAlgorithms({onClose,tuning}){
  const dialog=useDialogFocus(true,onClose);
  const {gray:mono,ink:mask,numbered}=guideTuningSettings(tuning||{});
  return <div className={styles.overlay} onClick={event=>{if(event.target===event.currentTarget)onClose();}}>
    <section ref={dialog} role="dialog" aria-modal="true" aria-labelledby="pintadisco-algorithms" className={`${styles.dialog} ${styles.algorithms}`}>
      <header><div><h2 id="pintadisco-algorithms">Algoritmos y parámetros</h2><p>Consulta los valores configurados para crear las guías y calcular su parecido.</p></div>
        <button type="button" onClick={onClose} aria-label="Cerrar algoritmos"><UiIcon name="close"/></button></header>
      <div className={styles.results}>
        <details open><summary tabIndex={0}>Máscaras guiadas, zonas y tinta</summary>
          <p>Detecta contornos de luminancia y color con Sobel. Conserva los máximos locales y conecta los bordes débiles que prolongan un borde fuerte. Las zonas se forman al unir píxeles vecinos de tonos cercanos. Los bordes confirmados refuerzan la separación. El contorno de cada zona también delimita el relleno.</p>
          <Parameters items={[
            ['Resolución de las zonas',`${mask.baseSize} / ${mask.baseSize+mask.detailStep} / ${mask.baseSize+2*mask.detailStep} px según nivel`],
            ['Umbral fuerte',`Percentil ${percent(mask.contourPercentile)} de los máximos, mínimo ${mask.minimumContrast} Sobel`],
            ['Umbral débil',`${percent(mask.weakRatio)} del umbral fuerte`],
            ['Fragmento mínimo',`${mask.fragment} px conectados`],
            ['Límite de unión',`${mask.minimumSeam}–${mask.maximumSeam} en distancia de color Oklab escalada`],
            ['Referencia del límite',`Percentil ${percent(mask.seamPercentile)} × ${mask.seamGain} + ${mask.seamOffset}`],
            ['Peso del color original',percent(mask.rawWeight)],
            ['Refuerzo de contorno confirmado',`×${mask.edgeBoost}`],
            ['Distancia máxima de color medio',`${mask.meanColorLimit} / ${mask.meanColorLimit-mask.meanColorStep} / ${mask.meanColorLimit-2*mask.meanColorStep}`],
            ['Fragmentos absorbidos',`Menos de ${percent(mask.speckShare)} de la superficie, con mínimo de 4 px`],
            ['Región pequeña',`${percent(mask.tinyShare)} de la superficie, baja ${percent(mask.tinyShareStep)} por nivel`],
            ['Tinta fina',`Percentil ${percent(mask.finePercentile)}, mínimo ${mask.fineMinimumContrast} Sobel a ${mask.inkSize} px`],
            ['Trazo de la zona',`${percent(mask.seamWidth)} del lado más largo`],
          ]}/>
          <p>El desglose de cada guía muestra sus umbrales efectivos. La intensidad del juego ajusta la opacidad de la capa.</p>
        </details>
        <details><summary tabIndex={0}>Paleta y nivel de portada</summary>
          <p>Agrupa tonos de la portada, conserva ejemplos representativos y fusiona los que se perciben demasiado parecidos en Oklab.</p>
          <Parameters items={[
            ['Muestra inicial',`${palette.sample} × ${palette.sample} px`], ['Máximo de colores',palette.maximum],
            ['Distancia para fusionar tonos',palette.mergeDistance],['Presencia mínima',`${percent(palette.minimumShare)} y ${palette.minimumPixels} px`],
            ['Nivel 1','Hasta 10 colores'], ['Nivel 2','11 a 50 colores'], ['Nivel 3','51 colores o más'],
          ]}/>
        </details>
        <details><summary tabIndex={0}>Fácil por números</summary>
          <p>Las tres variantes usan la misma paleta. Las zonas adicionales se concentran donde importa recuperar formas y colores. Las propuestas se comparan por error perceptual y diferencias en los bordes.</p>
          <Parameters items={[['Mapa',`${numbered.sample} × ${numbered.sample} px`],...NUMBERED_OPTIONS.map(option=>[option.title,`×${option.multiplier} zonas por color`]),
            ['Peso del borde y el tono',`${numbered.edgeWeight} y ${numbered.toneWeight}`],
            ['Peso en la propuesta detallada',`${numbered.detailEdgeWeight} y ${numbered.detailToneWeight}`],
            ['Zona pequeña',`Menos de ${percent(numbered.fineZoneShare)} del mapa, con mínimo de 4 px`]]}/>
        </details>
        <details><summary tabIndex={0}>Medio en pixel art</summary>
          <p>Cada celda usa el tono de la paleta más cercano en Oklab. Bloques promedia toda la celda. Detalle y Precisión dan más peso al color del centro para conservar bordes y trazos finos.</p>
          <Parameters items={PIXEL_OPTIONS.map(({title,side,centerWeight,targetSeconds})=>[title,
            `${side} × ${side} celdas · ${percent(centerWeight)} de peso central · ${targetSeconds/60} min de meta`])}/>
        </details>
        <details><summary tabIndex={0}>Blanco y negro</summary>
          <p>Convierte el color a luminancia, realza el contraste local y levanta las sombras para dejar ver los detalles al pintar.</p>
          <Parameters items={[
            ['Luminancia RGB','21.26% rojo · 71.52% verde · 7.22% azul'], ['Contraste local',mono.contrast],
            ['Exponente de sombras',mono.exponent], ['Alfa máximo',`${mono.alpha} de 255`],
          ]}/>
        </details>
        <details><summary tabIndex={0}>Porcentaje de similitud</summary>
          <p>Compara una muestra de 64 × 64 px con la portada original. El porcentaje de la lista mide la reconstrucción a color de Microsurco. Cada guía tiene además sus propias cifras.</p>
          <Parameters items={['Estructura','Disposición general','Color local','Color a gran escala','Bordes','Paleta'].map((label,index)=>[label,percent(model.weights[index])])}/>
        </details>
      </div>
    </section>
  </div>;
}

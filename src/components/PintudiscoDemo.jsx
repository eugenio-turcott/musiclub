'use client';

import {useState} from 'react';
import {UiIcon} from './UiIcon';
import styles from './LandingExperience.module.css';

const cover = '/annual/2026/covers/ariana.webp';

export function PintudiscoDemo() {
  const [guide, setGuide] = useState(null);
  const [showGuide, setShowGuide] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  async function toggle() {
    if (guide) {setShowGuide(value => !value); return;}
    setLoading(true);
    setError(false);
    try {
      const image = new window.Image();
      image.src = cover;
      const [{renderCoverGuide}] = await Promise.all([import('../utils/coverDrawingCanvas.mjs'), image.decode()]);
      const ratio = Math.min(1, 512 / Math.max(image.naturalWidth, image.naturalHeight));
      const frame = {width: Math.round(image.naturalWidth * ratio), height: Math.round(image.naturalHeight * ratio)};
      setGuide(renderCoverGuide(image, frame, 240).toDataURL());
      setShowGuide(true);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  return <div className={styles.pintuDemo} data-pintudisco-demo="" aria-label="Demostración de Pintudisco">
    <div className={styles.pintuSheet}><img src={showGuide ? guide : cover} width={512} height={512}
      loading="lazy" alt={showGuide ? 'Calco de petal, de Ariana Grande' : 'Portada de petal, de Ariana Grande'}/></div>
    <div className={styles.pintuDemoControls}>
      <strong>petal</strong><span>Ariana Grande</span>
      <button type="button" aria-pressed={showGuide} disabled={loading} onClick={toggle}>
        <UiIcon name={showGuide ? 'image' : 'brush'} size={20} tone="inherit"/>
        {showGuide ? 'Ver portada' : 'Ver calco'}
      </button>
      {error && <span role="status">Intenta cargar el calco de nuevo.</span>}
    </div>
  </div>;
}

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
      const [{COVER_GUIDE_OPACITY,renderCoverGuide}] = await Promise.all([import('../utils/coverDrawingCanvas.mjs'), image.decode()]);
      const ratio = Math.min(1, 512 / Math.max(image.naturalWidth, image.naturalHeight));
      const frame = {width: Math.round(image.naturalWidth * ratio), height: Math.round(image.naturalHeight * ratio)};
      const preview = document.createElement('canvas');
      preview.width = frame.width;
      preview.height = frame.height;
      const ctx = preview.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, frame.width, frame.height);
      ctx.globalAlpha = COVER_GUIDE_OPACITY;
      ctx.drawImage(renderCoverGuide(image, frame), 0, 0);
      setGuide(preview.toDataURL());
      setShowGuide(true);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  return <div className={styles.pintuDemo} data-pintudisco-demo="" aria-label="Demostración de Pintudisco">
    <div className={styles.pintuSheet}><img src={showGuide ? guide : cover} width={512} height={512}
      loading="lazy" alt={showGuide ? 'Guía en blanco y negro de petal, de Ariana Grande' : 'Portada de petal, de Ariana Grande'}/></div>
    <div className={styles.pintuDemoControls}>
      <strong>petal</strong><span>Ariana Grande</span>
      <button type="button" aria-pressed={showGuide} disabled={loading} onClick={toggle}>
        <UiIcon name={showGuide ? 'image' : 'brush'} size={20} tone="inherit"/>
        {showGuide ? 'Ver portada' : 'Ver guía'}
      </button>
      {error && <span role="status">Intenta cargar la guía de nuevo.</span>}
    </div>
  </div>;
}

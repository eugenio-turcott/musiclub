'use client';

import {useEffect, useState} from 'react';
import {createPortal} from 'react-dom';
import {useDialogFocus} from '../hooks/useDialogFocus';
import {renderPintudiscoStory, STORY_WIDTH, STORY_HEIGHT} from '../utils/pintudiscoStory';
import {UiIcon} from './UiIcon';
import {usePintadiscoName} from './PintadiscoName';
import styles from './CoverDrawingGame.module.css';

const filename = 'pintadisco-musiclub-story.png';

export default function PintudiscoShare({release, reference, result, mode, onClose}) {
  const brand = usePintadiscoName();
  const dialog = useDialogFocus(true, onClose);
  const [preview, setPreview] = useState(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 760px) and (hover: hover) and (pointer: fine)');
    function closeOnNarrowScreen() {
      if (!desktop.matches) onClose();
    }
    desktop.addEventListener('change', closeOnNarrowScreen);
    closeOnNarrowScreen();
    return () => desktop.removeEventListener('change', closeOnNarrowScreen);
  }, [onClose]);

  useEffect(() => {
    let active = true;
    let url;
    renderPintudiscoStory({release, reference, result, mode, brand}).then(blob => {
      if (!active) return;
      url = URL.createObjectURL(blob);
      setPreview({url, file: new File([blob], filename, {type: 'image/png'})});
    }).catch(() => {if (active) setError('No se pudo preparar tu historia. Cierra esta ventana e inténtalo de nuevo.');});
    return () => {active = false; if (url) URL.revokeObjectURL(url);};
  }, [release, reference, result, mode, brand]);

  function download() {
    const anchor = document.createElement('a');
    anchor.href = preview.url;
    anchor.download = filename;
    anchor.click();
    setNotice('Historia lista para subir a tus redes.');
  }

  async function share() {
    const payload = {files: [preview.file], title: `Mi resultado en ${brand}`};
    if (!navigator.canShare?.(payload)) {
      download();
      return;
    }
    try {
      await navigator.share(payload);
      setNotice('Historia compartida.');
    } catch (error) {
      if (error.name !== 'AbortError') setNotice('Descarga el PNG para compartir tu historia.');
    }
  }

  return createPortal(<div className={styles.storyOverlay} onClick={event => {if (event.target === event.currentTarget) onClose();}}>
    <section ref={dialog} role="dialog" aria-modal="true" aria-label="Compartir resultado a stories" className={styles.storyDialog}>
      <header>
        <h2>Tu historia de <span translate="no">{brand}</span></h2>
        <button type="button" aria-label="Cerrar historia" onClick={onClose}><UiIcon name="close" size={24} tone="inherit"/></button>
      </header>
      <div className={styles.storyLayout}>
        <div className={styles.storyPreview}>
          {preview ? <img src={preview.url} width={STORY_WIDTH} height={STORY_HEIGHT}
            alt={`Historia con tu dibujo y la portada original de ${release.title}, modo ${mode}, ${result.total} de 100`}/>
            : <p role={error ? 'alert' : 'status'}>{error || 'Preparando tu historia…'}</p>}
        </div>
        <div className={styles.storyControls}>
          <p>Historia vertical · 1080 × 1920</p>
          <button type="button" className={styles.primary} disabled={!preview} onClick={share}><UiIcon name="share" size={20} tone="inherit"/>Compartir imagen</button>
          <button type="button" className={styles.secondary} disabled={!preview} onClick={download}><UiIcon name="download" size={20} tone="inherit"/>Descargar PNG</button>
          {notice && <p role="status">{notice}</p>}
        </div>
      </div>
    </section>
  </div>, document.body);
}

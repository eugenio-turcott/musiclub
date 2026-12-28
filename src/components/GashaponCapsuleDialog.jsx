'use client';

import {createPortal} from 'react-dom';
import {UiIcon} from './UiIcon';
import {GenreArtwork} from './GenreArtwork';
import {GashaponReveal} from './GashaponReveal';
import {GashaponReleaseActions} from './GashaponReleaseActions';
import {displayScore} from '../utils/displayScore.mjs';
import {getWeightedReviewScore} from '../utils/ratingUtils';
import {reviewXPLabel} from '../utils/xpConfig.mjs';
import styles from './GashaponCapsuleDialog.module.css';

const releaseTypes = {
  ALBUM:['Álbum','disc'],
  EP:['EP','disc'],
  SENCILLO:['Sencillo','music'],
  SINGLE:['Sencillo','music'],
  COMPILACION:['Compilación','disc'],
  'EN VIVO':['En vivo','mic'],
  SOUNDTRACK:['Soundtrack','film'],
  REMIX:['Remix','sliders'],
};

export function GashaponCapsuleDialog({
  capsule, stage, duration, startedAt, dialogRef, review,
  onClose, onOpen, onPress, onReview, onDiscard,
}) {
  const {album,theme,edition} = capsule;
  const revealed = stage === 'REVEALED';
  const releaseType = String(album.release_type || album.releaseType || 'ALBUM').toUpperCase();
  const [format, formatIcon] = releaseTypes[releaseType] || [releaseType,'disc'];
  const score = review ? getWeightedReviewScore(review) ?? review.rating_general : null;
  const trackCount = Array.isArray(album.tracks) ? album.tracks.length : album.total_tracks;
  const title = revealed ? 'Tu próxima escucha' : theme.name;

  return createPortal(
    <div className={styles.overlay} onClick={event => {
      if (event.target === event.currentTarget && stage !== 'OPENING') onClose();
    }}>
      <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="gashapon-capsule-title"
        data-gashapon-dialog data-revealed={revealed} className={styles.dialog} style={{'--capsule-glow':theme.glow}}>
        <header className={styles.header}>
          <h2 id="gashapon-capsule-title">{title}</h2>
          <span className={styles.genre}>
            <GenreArtwork genre={theme.genre} edition={edition} size={32}/>{theme.badge}
          </span>
          <button type="button" className={styles.close} onClick={onClose} aria-label="Cerrar cápsula" title="Cerrar cápsula">
            <UiIcon name="close" size={24} tone="inherit"/>
          </button>
        </header>

        <div className={styles.showcase}>
          <div className={styles.artwork}>
            <GashaponReveal key={capsule.pulledAt} genre={theme.genre} edition={edition} stage={stage}
              duration={duration} startedAt={startedAt} album={album} onOpen={onOpen} large/>
          </div>
          {revealed && <div className={styles.details}>
            <div className={styles.release}>
              <h3 translate="no" className="notranslate music-title">{album.album}</h3>
              <p translate="no" className="notranslate artist-name">{album.artista}</p>
            </div>
            <div className={styles.metadata}>
              <span><UiIcon name={formatIcon} size={20} tone="inherit"/>{format}</span>
              {trackCount > 0 && <span><UiIcon name="music" size={20} tone="inherit"/>{trackCount} {trackCount === 1 ? 'pista' : 'pistas'}</span>}
            </div>
            {review ? <div className={styles.score}>
              <UiIcon name="star" size={24} tone="inherit"/>
              {score != null && <strong>{displayScore(Number(score).toFixed(1))}<small> / 10</small></strong>}
              <span>Tu calificación</span>
            </div> : <div className={styles.pending}>
              <UiIcon name="bolt" size={22} tone="inherit"/><span>{reviewXPLabel(album)}</span>
            </div>}
            <div className={styles.primaryActions}>
              {onPress && <button type="button" onClick={onPress} className={styles.press} aria-label="Prensar en mi vinilo" title="Prensar en mi vinilo">
                <UiIcon name="vinyl" size={30} tone="inherit"/><span>Prensar</span>
              </button>}
              <button type="button" onClick={onReview} className={styles.review}>
                <UiIcon name="edit" size={24} tone="inherit"/><span>Reseñar release</span>
              </button>
            </div>
          </div>}
        </div>

        {stage === 'READY' && <div className={styles.openSlot}>
          <button type="button" onClick={onOpen} className={styles.open}>
            <UiIcon name="sparkles" size={25} tone="inherit"/>Abrir mi cápsula
          </button>
        </div>}
        {revealed && <GashaponReleaseActions album={album} onDiscard={onDiscard}/>}
        <p role="status" className="sr-only">
          {stage === 'OPENING' ? 'Abriendo cápsula' : revealed ? `Descubriste ${album.album}, de ${album.artista}` : ''}
        </p>
      </section>
    </div>, document.body,
  );
}

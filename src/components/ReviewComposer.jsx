import {useEffect, useId, useRef} from 'react';
import {UiIcon} from './UiIcon';
import discs from '../utils/trackDiscs.cjs';
import styles from './ReviewComposer.module.css';
import {REVIEW_CRITERIA} from '../utils/reviewCriteria.mjs';
import content from '../utils/releaseContent.cjs';

export function ReviewTrackNavigator({tracks, index, onSelect, getName, getKey, getRating, isFavorite}) {
  const units=content.releaseContent({tracks});
  const listRef = useRef(null);
  useEffect(() => {
    const list = listRef.current, active = list?.querySelector('[aria-current="step"]');
    if (!active || !list.clientHeight) return;
    const top = active.offsetTop, bottom = top + active.offsetHeight;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
  }, [index]);
  const sections = discs.trackDiscSections(tracks);
  const multiple = sections.length > 1;
  const optionLabel = (track, i) => `${multiple ? `Disco ${track.disc_number} · ` : ''}${track.track_number || i + 1}. ${getName(track, i)}${getRating(track, i) !== undefined ? ` · ${getRating(track, i)}/10` : ''}`;
  return <aside className={styles.trackNavigator} aria-label={units.nonMusic?`${units.plural} del release`:'Canciones del release'}>
    <label className={styles.mobilePicker}>
      <span>Elegir {units.singular}</span>
      <select value={index} onChange={event => onSelect(Number(event.target.value))}>
        {sections.map(section => <optgroup key={section.disc} label={`Disco ${section.disc}`}>
          {section.tracks.map(track => <option key={getKey(track, track.global_index)} value={track.global_index}>{optionLabel(track, track.global_index)}</option>)}
        </optgroup>)}
      </select>
    </label>
    <div className={styles.trackList} ref={listRef}>
      {sections.map(section => <section key={section.disc} aria-label={multiple ? `Disco ${section.disc}` : `Lista de ${units.plural}`}>
        <h5 className={styles.discLabel}><UiIcon name={units.icon} size={16}/>{multiple ? `Disco ${section.disc}` : units.nonMusic?units.plural:'Canciones'}</h5>
        {section.tracks.map(track => {
          const i = track.global_index, score = getRating(track, i), favorite = isFavorite(track, i);
          return <button key={getKey(track, i)} type="button" aria-label={`Ir a ${getName(track, i)}${multiple ? `, Disco ${section.disc}` : ''}`} aria-current={index === i ? 'step' : undefined} onClick={() => onSelect(i)} className={styles.trackItem} data-rated={score !== undefined}>
            <span className={styles.trackNumber}>{track.track_number || i + 1}</span>
            <span className={styles.trackName} translate="no">{getName(track, i)}</span>
            {favorite && <UiIcon name="star" size={14} className={styles.favoriteStar}/>}
            <span className={styles.trackNote}>{score ?? '—'}</span>
          </button>;
        })}
      </section>)}
    </div>
  </aside>;
}

export function ReviewCriteriaNavigator({criteria, index, ratings, onSelect}) {
  const listRef = useRef(null);
  useEffect(() => {
    const list = listRef.current, active = list?.querySelector('[aria-pressed="true"]');
    if (!active || list.scrollWidth <= list.clientWidth) return;
    const bounds = list.getBoundingClientRect(), item = active.getBoundingClientRect();
    if (item.left < bounds.left) list.scrollLeft += item.left - bounds.left;
    else if (item.right > bounds.right) list.scrollLeft += item.right - bounds.right;
  }, [index]);
  return <nav className={styles.criteriaList} aria-label="Criterios de la reseña" ref={listRef}>
    {criteria.map((criterion, i) => {
      const name = criterion.label.substring(criterion.label.indexOf(' ') + 1);
      return <button key={criterion.id} type="button" aria-label={`Ir a ${name}: ${ratings[criterion.id] ?? 'sin calificar'}${ratings[criterion.id] ? ` de ${criterion.max}` : ''}`} aria-pressed={index === i} className={styles.criterionItem} style={{'--criterion-color':REVIEW_CRITERIA[i][4]}} data-rated={ratings[criterion.id] !== undefined} onClick={() => onSelect(i)}>
        <span className={styles.criterionIcon}><UiIcon name={REVIEW_CRITERIA[i][2]} size={28} tone="inherit" style={{color:REVIEW_CRITERIA[i][4]}}/></span>
        <span className={styles.criterionName}>{name}</span>
        <span className={styles.trackNote}>{ratings[criterion.id] ?? '—'}<small>/{criterion.max}</small></span>
      </button>;
    })}
  </nav>;
}

// Presentation only: all answers, validation, navigation and persistence stay in ReviewSystem.
export function ReviewRatingStep({title, eyebrow, description, icon, accent='#f472b6', score, max, onChange, scoreLabel, navigation, favorite, onToggleFavorite, onPrevious, previousDisabled, onNext, nextDisabled, nextLabel, position,favoriteLabel='Canción Favorita'}) {
  const titleId = useId();
  return <div className={styles.workspace} data-has-navigation={Boolean(navigation)}>
    {navigation}
    <section className={styles.ratingPanel} aria-labelledby={titleId} style={{'--criterion-color':accent}}>
      <header className={styles.ratingHeading}>
        <div className={styles.ratingTitle}>
          <p className={styles.eyebrow}>{eyebrow}</p>
          <h4 id={titleId} translate="no"><UiIcon name={icon} size={34} tone="inherit" style={{color:accent}}/><span>{title}</span></h4>
          {description && <p className={styles.description}>{description}</p>}
        </div>
        <div className={styles.scoreReadout} data-rated={score !== undefined} aria-label={score === undefined ? 'Sin calificar' : `${score} de ${max}`}><strong>{score ?? '—'}</strong><span>/ {max}</span></div>
      </header>
      {onToggleFavorite && <button type="button" aria-pressed={favorite} className={styles.favoriteButton} onClick={onToggleFavorite}><UiIcon name="star" size={18}/>{favorite ? favoriteLabel : 'Favorita'}</button>}
      <fieldset className={styles.scoreField}>
        <legend>Tu calificación <span>{score === undefined ? 'Elige una nota para continuar' : 'Puedes cambiarla cuando quieras'}</span></legend>
        <div className={styles.scoreGrid} data-scale={max}>
          {Array.from({length: max}, (_, i) => i + 1).map(value => <button key={value} type="button" aria-label={scoreLabel ? `${scoreLabel}: ${value} de ${max}` : String(value)} aria-pressed={score === value} onClick={() => onChange(value)}>{value}</button>)}
        </div>
      </fieldset>
      <details className={styles.sliderDisclosure}>
        <summary><UiIcon name="sliders" size={16}/>Ajuste con deslizador</summary>
        <input type="range" min="1" max={max} step="1" value={score ?? 1} aria-label={`Puntaje de ${scoreLabel || title}`} aria-valuetext={score === undefined ? 'Sin calificar' : `${score} de ${max}`} onChange={event => onChange(Number(event.target.value))}/>
      </details>
      <footer className={styles.stepActions}>
        <button type="button" className={styles.previous} onClick={onPrevious} disabled={previousDisabled}><UiIcon name="arrowLeft" size={18}/><span>Anterior</span></button>
        <span className={styles.position}>{position}</span>
        <button type="button" className={styles.next} onClick={onNext} disabled={nextDisabled}><span>{nextLabel}</span><UiIcon name="arrow" size={18}/></button>
      </footer>
    </section>
  </div>;
}


import {displayScore} from '../utils/displayScore.mjs';
import {useId, useState} from 'react';
import {UiIcon} from './UiIcon';
import MoodIcon from './MoodIcon';
import {EMOTIONS, getEmotionForScore, isFavoriteTrackMatch} from '../utils/ratingUtils';
import styles from './ReviewSummary.module.css';
import {REVIEW_CRITERIA} from '../utils/reviewCriteria.mjs';
import releaseContents from '../utils/releaseContent.cjs';

export function ReviewSummary({album, singleTrack, showTracks, tracks, ratings, criteria, score, favorite, getKey, getName, getRating, onFavorite, selectedFeeling, onFeeling, comment, onComment, onEditTrack, onEditCriterion, onBack, onSubmit, submitDisabled, submitting, editing, onCancel, onReset, error, success, onShare}) {
  const content=releaseContents.releaseContent(album);
  const [showAllTracks, setShowAllTracks] = useState(false);
  const commentId = useId();
  const missingTracks = showTracks ? tracks.map((track,index)=>getRating(track,index)===undefined?index:-1).filter(index=>index!==-1) : [];
  const missingCriteria = singleTrack ? [] : criteria.map((criterion,index)=>Number.isInteger(ratings[criterion.id]) && ratings[criterion.id]>=1 && ratings[criterion.id]<=criterion.max ? -1 : index).filter(index=>index!==-1);
  const complete = !missingTracks.length && !missingCriteria.length;
  const hasScore = score!==null && score!==undefined && Number.isFinite(Number(score));
  const suggested = getEmotionForScore(score);
  const mood = EMOTIONS.find(emotion=>selectedFeeling && [emotion.text,emotion.label].some(text=>text.toLowerCase()===selectedFeeling.toLowerCase())) || suggested;
  const favoriteIndex = singleTrack ? -1 : tracks.findIndex((track,index)=>isFavoriteTrackMatch(track,favorite,tracks,index)||favorite===getKey(track,index));
  const previewTracks = showAllTracks ? tracks : tracks.slice(0,3);
  const moodColors={euforico:'#fbbf24',inspirado:'#34d399',relajado:'#22d3ee',intrigado:'#c084fc',melancolico:'#a5b4fc',indiferente:'#cbd5e1',asco:'#a3e635'};
  const moodNames = ['Eufórico','Feliz','Relajado','Reflexivo','Nostálgico','Indiferente','Desagrado'];

  return <section className={styles.summary} aria-label="Resumen de tu reseña">
    <header className={styles.overview}>
      <div className={styles.artwork} aria-hidden="true"><div className={styles.vinyl}><UiIcon name="star" size={22} tone="inherit"/></div><img src={album.image_url||album.imagen||'/musiclub_logo_corchea.png'} alt="" onError={event=>{event.currentTarget.onerror=null;event.currentTarget.src='/musiclub_logo_corchea.png';}}/></div>
      <div className={styles.overviewText}>
        <p className={styles.eyebrow}>{singleTrack?'2 / TU RESEÑA':'3 / TU RESEÑA'}</p>
        <h4>{complete?'Revisa tu reseña.':'Completa tu reseña.'}</h4>
        <p>Tus notas, tu favorita y cómo te hizo sentir.</p>
        <div className={styles.completion}>
          {showTracks && <span data-complete={!missingTracks.length}><UiIcon name={!missingTracks.length?'check':'music'} size={15}/>{tracks.length-missingTracks.length}/{tracks.length} {tracks.length===1?content.singular:content.plural}</span>}
          {!singleTrack && <span data-complete={!missingCriteria.length}><UiIcon name={!missingCriteria.length?'check':'sliders'} size={15}/>{criteria.length-missingCriteria.length}/{criteria.length} criterios</span>}
        </div>
      </div>
      <div className={styles.finalScore} aria-label={singleTrack?'Calificación de tu reseña':'Promedio ponderado de tu reseña'}>
        <span>{complete?'Tu nota final':'Nota provisional'}</span>
        <div><strong>{hasScore?displayScore(Number(score).toFixed(2)):'—'}</strong><small> / 10</small></div>
        <p>{singleTrack?(content.continuous?'La nota del especial completo.':'La nota de tu canción.'):'Promedio ponderado'}</p>
      </div>
    </header>

    {!complete && <div className={styles.pending} role="status"><UiIcon name="edit" size={18}/><span>Antes de publicar, completa lo que falta:</span>
      {missingTracks.length>0 && <button type="button" onClick={()=>onEditTrack(missingTracks[0])}>{missingTracks.length} {missingTracks.length===1?content.singular:content.plural}<UiIcon name="arrow" size={14}/></button>}
      {missingCriteria.length>0 && <button type="button" onClick={()=>onEditCriterion(missingCriteria[0])}>{missingCriteria.length} {missingCriteria.length===1?'criterio':'criterios'}<UiIcon name="arrow" size={14}/></button>}
    </div>}

        {!singleTrack && <section className={`${styles.card} ${styles.criteriaCard}`} aria-label="Criterios del Álbum">
          <div className={styles.sectionHeading}><h5><UiIcon name="sliders" size={28}/>Tus criterios</h5><button type="button" onClick={()=>onEditCriterion(missingCriteria[0]??0)}>Revisar<UiIcon name="edit" size={15}/></button></div>
          <div className={styles.criteria}>
            {criteria.map((criterion,index)=>{
              const label=criterion.label.substring(criterion.label.indexOf(' ')+1);
              return <button key={criterion.id} type="button" onClick={()=>onEditCriterion(index)} className={styles.criterion} style={{'--criterion-color':REVIEW_CRITERIA[index][4]}} data-pending={ratings[criterion.id]===undefined} aria-label={`Editar ${label}: ${ratings[criterion.id]??'sin calificar'} de ${criterion.max}`}><UiIcon name={REVIEW_CRITERIA[index][2]} size={32} tone="inherit" style={{color:REVIEW_CRITERIA[index][4]}}/><span>{criterion.id==='general'?'General':label}</span><strong>{ratings[criterion.id]??'—'}<small>/{criterion.max}</small></strong></button>;
            })}
          </div>
          <p className={styles.help}>Toca un criterio para ajustarlo.</p>
        </section>}

      <section className={`${styles.card} ${styles.moodCard}`} aria-label="Tu opinión y estado de ánimo">
        <div className={styles.sectionHeading}><h5><UiIcon name="heart" size={28}/>¿Cómo te hizo sentir?</h5></div>
        <p className={styles.help}>Elige la vibra que mejor describe esta escucha.</p>
        <div className={styles.moods} role="group" aria-label="Estado de ánimo">
          {EMOTIONS.map((emotion,index)=><button key={emotion.id} type="button" aria-label={emotion.label} aria-pressed={mood.id===emotion.id} onClick={()=>onFeeling(emotion.text)} title={emotion.description} style={{'--mood-color':moodColors[emotion.id]}}><MoodIcon mood={emotion.id} size={64}/><span>{moodNames[index]}</span></button>)}
        </div>
        <p className={styles.moodCaption}><MoodIcon mood={mood.id} size={36}/><strong>{mood.label}</strong><span>{selectedFeeling?'Tu elección':'Sugerido por tu nota'}</span></p>
      </section>

    <div className={styles.columns}>
      <div className={styles.listening}>
        {showTracks && tracks.length>0 && <section className={styles.card} aria-label={`Tus ${content.plural} con nota`}>
          <div className={styles.sectionHeading}><h5><UiIcon name="music" size={28}/>{content.nonMusic?(content.continuous?'Tu especial':`Tus ${content.plural}`):singleTrack?'Tu canción':'Tus canciones'}</h5><button type="button" onClick={()=>onEditTrack(missingTracks[0]??0)}>Editar notas<UiIcon name="edit" size={15}/></button></div>
          {!singleTrack && <p className={styles.help}>Pulsa la estrella de tu favorita. Toca una nota para cambiarla.</p>}
          {!singleTrack && favoriteIndex!==-1 && <div className={styles.favorite}><UiIcon name="star" size={24} tone="inherit"/><span>Tu favorita</span><strong translate="no">{getName(tracks[favoriteIndex],favoriteIndex)}</strong></div>}
          <div className={styles.trackList}>
            {previewTracks.map((track,index)=>{
              const note=getRating(track,index),isFavorite=index===favoriteIndex;
              return <div key={getKey(track,index)} className={styles.track} data-favorite={isFavorite}>
                <span className={styles.trackNumber}>{tracks.some(item=>item.disc_number>1)?`D${track.disc_number} · `:''}{track.track_number||index+1}</span>
                <button type="button" className={styles.trackTitle} onClick={()=>onEditTrack(index)} aria-label={`Editar nota de ${getName(track,index)}`}><span translate="no">{getName(track,index)}</span></button>
                <button type="button" className={styles.trackScore} onClick={()=>onEditTrack(index)} aria-label={`Editar ${getName(track,index)}: ${note??'sin calificar'}`} data-pending={note===undefined}>{note??'—'}<small>/10</small></button>
                {!singleTrack && <button type="button" className={styles.favoriteButton} aria-label={`Favorita: ${getName(track,index)}`} aria-pressed={isFavorite} onClick={()=>onFavorite(getKey(track,index))}><UiIcon name="star" size={19} tone="inherit"/></button>}
              </div>;
            })}
          </div>
          {tracks.length>3 && <button type="button" className={styles.showTracks} aria-expanded={showAllTracks} onClick={()=>setShowAllTracks(previous=>!previous)}>{showAllTracks?'Ver menos':`Ver ${tracks.length} ${content.plural}`}<UiIcon name={showAllTracks?'arrowUp':'arrowDown'} size={16}/></button>}
        </section>}


      </div>

      <section className={styles.card} aria-label="Tu comentario">
        <div className={styles.comment}>
          <label htmlFor={commentId}>Ponlo en palabras.<span>Opcional</span></label>
          <p>¿Qué destacarías de esta escucha?</p>
          <textarea id={commentId} value={comment} onChange={event=>onComment(event.target.value)} rows={4} placeholder={content.nonMusic?'Escribe tus impresiones de esta obra...':singleTrack?'Escribe tus impresiones de la canción...':'Escribe tus impresiones del álbum...'}/>
          <small>Tu comentario acompañará la reseña en el club.</small>
        </div>
      </section>
    </div>

    {error && <p className={styles.error} role="alert"><UiIcon name="info" size={18}/>{error}</p>}
    {success && <div className={styles.success} role="status"><UiIcon name="check" size={18}/>Tu reseña se guardó.<button type="button" onClick={onShare}>Compartir Story<UiIcon name="share" size={17}/></button></div>}

    <footer className={styles.footer}>
      <div className={styles.ready} data-complete={complete}><UiIcon name={complete?'check':'edit'} size={20}/><span>{complete?'Todo listo. Tu opinión ya tiene forma.':'Completa tus notas para publicar.'}</span></div>
      <div className={styles.actions}><button type="button" className={styles.back} onClick={onBack}><UiIcon name="arrowLeft" size={17}/>{singleTrack?'Volver a calificar':'Volver a criterios'}</button><button type="button" className={styles.submit} onClick={onSubmit} disabled={submitDisabled}><UiIcon name={submitting?'repeat':'send'} size={18} tone="inherit"/>{submitting?'Guardando…':editing?'Guardar cambios':'Publicar reseña'}</button></div>
    </footer>
    <div className={styles.secondaryActions}>{onCancel && <button type="button" onClick={onCancel}>{editing?'Cancelar Edición':'Cancelar'}</button>}<button type="button" onClick={onReset}><UiIcon name="delete" size={14}/>Reiniciar borrador</button></div>
  </section>;
}

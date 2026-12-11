
import {displayScore} from '../utils/displayScore.mjs';
import {UiIcon} from './UiIcon';
import MoodIcon from './MoodIcon';
import {reviewCriteriaFor} from '../utils/reviewCriteria.mjs';
import releaseContents from '../utils/releaseContent.cjs';
import {getWeightedReviewScore, getEmotionFromReview, getReviewFavoriteTrack, getTrackDisplayName, getSortedTrackRatings} from '../utils/ratingUtils';
import trackDiscs from '../utils/trackDiscs.cjs';
import {isSingleTrackRelease} from '../utils/releaseScoring.cjs';
import styles from './ReviewReceipt.module.css';

// Saved-review presentation only. Editing and sharing stay in ReviewSystem.
export function ReviewReceipt({album, review, user, tracks, onEdit, onShare}) {
  const content=releaseContents.releaseContent(album),REVIEW_CRITERIA=reviewCriteriaFor(album);
  const mood=getEmotionFromReview(review),score=getWeightedReviewScore(review);
  const single=isSingleTrackRelease(album),favorite=getReviewFavoriteTrack(review,album);
  const name=review.reviewer_name||user?.name||'Tu reseña';
  const avatar=review.reviewer_avatar||user?.user_metadata?.avatar_url||user?.avatar_url;
  const notes=getSortedTrackRatings(review.track_ratings,tracks,favorite);
  const numberedTracks=trackDiscs.normalizeTrackDiscs(tracks);
  const multipleDiscs=numberedTracks.some(track=>track.disc_number>1);
  return <section className={styles.receipt} aria-label="Tu reseña registrada">
    <header className={styles.header}>
      <div className={styles.saved}><span className={styles.check}><UiIcon name="check" size={24} tone="inherit"/></span><div><h4>Tu Review Registrada</h4><p>Tu escucha ya forma parte del club.</p></div></div>
      <div className={styles.actions}><button type="button" onClick={onShare}><UiIcon name="share" size={22}/>Compartir Story</button><button type="button" onClick={onEdit}><UiIcon name="edit" size={22}/>Editar Review</button></div>
    </header>
    <div className={styles.identity}>
      <img className={styles.cover} src={album.image_url||album.imagen||'/musiclub_logo_corchea.png'} alt="" onError={event=>{event.currentTarget.onerror=null;event.currentTarget.src='/musiclub_logo_corchea.png';}}/>
      <div className={styles.release}><h5 translate="no">{album.album_name||album.album}</h5><p translate="no">{album.artist_name||album.artista}</p><div className={styles.author}>{avatar?<img src={avatar} alt=""/>:<UiIcon name="user" size={22}/>}<span>{name}</span>{review.created_at&&<time dateTime={review.created_at}>{new Date(review.created_at).toLocaleDateString('es-MX',{day:'numeric',month:'short',year:'numeric'})}</time>}</div></div>
      {mood&&<div className={styles.mood}><MoodIcon mood={mood.id} size={64}/><span>{mood.label}</span></div>}
      <div className={styles.rating} aria-label="Promedio ponderado de tu reseña"><span>{single?'Tu calificación':'Tu nota ponderada'}</span><strong><UiIcon name="star" size={26} tone="inherit"/>{displayScore(score?.toFixed(2))??review.rating_general??'—'}<small>/10</small></strong></div>
    </div>
    {!single&&<div className={styles.criteria} aria-label="Criterios de la reseña">{REVIEW_CRITERIA.map(([key,label,icon,max,color])=><div key={key} className={styles.criterion} style={{'--criterion-color':color}} aria-label={`${label}: ${review[key]??'sin calificar'} de ${max}`}><UiIcon name={icon} size={32} tone="inherit" style={{color}}/><span>{label}</span><strong>{review[key]??'—'}<small>/{max}</small></strong></div>)}</div>}
    {review.comment&&<blockquote className={styles.comment}><UiIcon name="review" size={26}/><div><span>Tu comentario</span><p>“{review.comment}”</p></div></blockquote>}
    {favorite&&<div className={styles.favorite}><UiIcon name="star" size={24} tone="inherit"/><span>{content.narrated?'Capítulo favorito:':'Canción Favorita:'}</span><strong translate="no">{getTrackDisplayName(favorite,tracks)}</strong></div>}
    {notes.length>0&&<details className={styles.tracks}><summary><UiIcon name="music" size={24}/><strong>{notes.length} {content.nonMusic?(notes.length===1?content.singular:content.plural)+' con nota':notes.length===1?'canción calificada':'canciones calificadas'}</strong><span>Ver notas<UiIcon name="arrowDown" size={18}/></span></summary><ol className={styles.trackList} aria-label={content.nonMusic?`${content.plural} por calificación, después por orden original`:'Canciones ordenadas por calificación, después por tracklist'}>{notes.map(row=>{
      const fav=!single&&row.isFavorite,track=numberedTracks[row.index];
      return <li key={row.key} data-favorite={fav}><span className={styles.trackNumber}>{track?`${multipleDiscs?`D${track.disc_number} · `:''}#${track.track_number}`:'—'}</span><UiIcon name={fav?'star':'music'} size={21} tone="inherit"/><span translate="no">{row.name}</span><strong>{row.score}<small>/10</small></strong></li>;
    })}</ol></details>}
  </section>;
}

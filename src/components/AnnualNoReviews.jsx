'use client';
import {createPortal} from 'react-dom';
import Link from 'next/link';
import {useDialogFocus} from '../hooks/useDialogFocus';
import {GenreArtwork} from './GenreArtwork';
import {UiIcon} from './UiIcon';
import styles from './AnnualNoReviews.module.css';

export function AnnualNoReviews({name,onClose,onExplore}){
 const ref=useDialogFocus(true,onClose);
 return createPortal(<div className={styles.overlay} onClick={e=>{if(e.target===e.currentTarget)onClose();}}><section ref={ref} className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="annual-welcome-title" aria-describedby="annual-welcome-message" data-annual-icons="light">
  <button className={styles.close} type="button" onClick={onClose} aria-label="Cerrar bienvenida de Musiclub 2026"><UiIcon name="close" size={24}/></button>
  <div className={styles.art} aria-hidden="true"><span>20<br/>26</span><GenreArtwork genre="Pop" size={155} animated/><GenreArtwork genre="Rock" size={95} animated/><img src="/musiclub_logo_corchea.png" width="45" height="45" alt=""/></div>
  <div className={styles.copy}><span className={styles.eyebrow}><UiIcon name="heart" size={22}/>MUSICLUB 2026 · TAMBIÉN ES TU CLUB</span><h2 id="annual-welcome-title">Tu próxima escucha<br/>también cuenta.</h2>
   <div id="annual-welcome-message"><p><strong>{name?`${name}, gracias`:'Gracias'} por interesarte en esta edición.</strong> En 2026 no publicaste reseñas, así que todavía no tenemos un resumen personal para ti.</p><p>Eso no te deja fuera: descubre los favoritos del club, lee a la comunidad y comparte tu primera reseña. Siempre hay un disco y una conversación por descubrir.</p></div>
   <p className={styles.farewell}>Gracias por acompañarnos. <strong>Nos vemos en 2027.</strong></p>
   <div className={styles.actions}><Link href="/catalogo">Explorar y reseñar <UiIcon name="arrow" size={22}/></Link><button type="button" onClick={onExplore}>Ver la edición del club <UiIcon name="arrowDown" size={20}/></button></div>
  </div>
 </section></div>,document.body);
}

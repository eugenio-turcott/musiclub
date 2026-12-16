import { useId } from 'react';
import {MOOD_COLORS,moodFaceMarkup} from '../utils/moodArtwork.mjs';

// Purpose-made expressions share one silhouette and remain legible at badge size.
export default function MoodIcon({ mood = 'unknown', size = 36, className = '' }) {
  const id = useId().replace(/:/g, '');
  const color = MOOD_COLORS[mood] || MOOD_COLORS.unknown;
  return <svg viewBox="0 0 64 64" width={size} height={size} style={{width:size,height:size,color}} className={`mood-icon shrink-0 ${className}`} data-mood-icon={mood} aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
    <defs><radialGradient id={`mood-${id}`} cx="32%" cy="20%" r="85%"><stop stopColor={color} stopOpacity=".42"/><stop offset="1" stopColor={color} stopOpacity=".08"/></radialGradient></defs>
    <circle cx="32" cy="32" r="30" fill={color} opacity=".09" stroke="none"/>
    <circle cx="32" cy="32" r="25" fill={`url(#mood-${id})`} strokeWidth="2.2"/>
    <path d="M16 18q6-7 15-7" stroke="white" opacity=".35" strokeWidth="1.8"/>
    <g dangerouslySetInnerHTML={{__html:moodFaceMarkup(mood)}}/>
  </svg>;
}

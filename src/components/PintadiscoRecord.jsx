'use client';

import {useId} from 'react';
import styles from './PintadiscoRecord.module.css';

export function PintadiscoRecord({className='',label}) {
  const ringId = `pintadisco-ring-${useId().replace(/[^a-zA-Z0-9_-]/g,'')}`;
  return <span className={`${styles.record} ${className}`} data-pintadisco-record="" aria-hidden="true">
    <span className={styles.reflection}/>
    <svg className={styles.ring} viewBox="0 0 120 120" focusable="false">
      <defs><path id={ringId} d="M60 14a46 46 0 1 1 0 92a46 46 0 1 1 0-92"/></defs>
      <text textLength="278" lengthAdjust="spacing"><textPath href={`#${ringId}`}>{label}</textPath></text>
    </svg>
    <span className={styles.label}><img src="/musiclub_logo_corchea.png" alt="" width={56} height={56}/></span>
  </span>;
}

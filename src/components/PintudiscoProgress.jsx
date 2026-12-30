import {UiIcon} from './UiIcon';
import styles from './CoverDrawingGame.module.css';

export function PintudiscoProgress({value, label, name = 'Preparando Pintadisco'}) {
  const indeterminate = value == null;
  return <section className={styles.loading} aria-label={indeterminate ? name : 'Preparación de Pintadisco'}>
    <div className={styles.loadingRecord} role="progressbar" aria-label={name} data-indeterminate={indeterminate || undefined}
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} aria-valuetext={indeterminate ? undefined : `${value}% · ${label}`}
      style={indeterminate ? undefined : {'--vinyl-progress': `${value}%`}}>
      <div className={styles.loadingFill} aria-hidden="true"/>
      <div className={styles.loadingGrooves} aria-hidden="true"/>
      <span aria-hidden="true">{indeterminate ? <UiIcon name="sparkles" size={42} tone="inherit"/> : <>{value}<small>%</small></>}</span>
    </div>
    <p>{label}</p>
  </section>;
}

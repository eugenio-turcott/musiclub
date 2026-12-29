import styles from './CoverDrawingGame.module.css';

export function PintudiscoProgress({value, label}) {
  return <section className={styles.loading} aria-label="Preparación de Pintadisco">
    <div className={styles.loadingRecord} role="progressbar" aria-label="Preparando Pintadisco"
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} aria-valuetext={`${value}% · ${label}`}
      style={{'--vinyl-progress': `${value}%`}}>
      <div className={styles.loadingFill} aria-hidden="true"/>
      <div className={styles.loadingGrooves} aria-hidden="true"/>
      <span aria-hidden="true">{value}<small>%</small></span>
    </div>
    <p>{label}</p>
  </section>;
}

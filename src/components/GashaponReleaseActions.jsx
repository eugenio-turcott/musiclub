'use client';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ListenLaterButton } from './ListenLaterButton';
import { ReleaseStreamingLinks } from './ReleaseStreamingLinks';
import { useReleaseLibrary } from './ReleaseLibraryProvider';
import { UiIcon } from './UiIcon';
import helpers from '../utils/releaseLibrary.cjs';
import styles from './GashaponCapsuleDialog.module.css';

export function GashaponReleaseActions({ album, onDiscard }) {
  const library = useReleaseLibrary();
  const [error, setError] = useState('');
  const key = helpers.findPreference(album, library.rows)?.release_key || helpers.releaseKey(album);
  return <div className={styles.actions}>
    <ReleaseStreamingLinks album={album} className={styles.platforms}/>
    <div className={styles.utilities}>
      <ListenLaterButton album={album}/>
      <button type="button" disabled={library.loading || library.pending.includes(key)} onClick={async () => {
        setError('');
        if (!library.account) { library.requireLogin(); return; }
        try { if (await library.setPreference(album, 'gashapon_dismissed', true)) onDiscard?.(); }
        catch (failure) { setError(failure.message); }
      }} className={styles.discard}>
        <UiIcon name="ban" size={22} tone="inherit"/>{library.pending.includes(key) ? 'Guardando…' : 'Descartar release'}
      </button>
    </div>
    <p className={styles.hint}>Descartar lo excluye de tus sorteos hasta que lo reactives en el <Link to="/profile?tab=discarded">historial de descartes</Link>.</p>
    {error && <p role="alert" className="text-xs text-rose-200">{error}</p>}
  </div>;
}

'use client';
import {UiIcon} from './UiIcon';

// The count belongs to Musiclub, including when it is zero. Track counts and
// external popularity must never stand in for published reviews.
export function ReleaseCoverFooter({reviewCount = 0, year, trackCount, children}) {
  const count = Math.max(0, Math.trunc(Number(reviewCount) || 0));
  return <div data-release-cover-footer className="pointer-events-none absolute inset-x-0 bottom-0 flex min-h-16 items-end justify-between gap-2 bg-linear-to-t from-black/95 via-black/55 to-transparent p-2 text-[10px] text-slate-200">
    <span className="flex min-w-0 flex-wrap items-center gap-1">
      {year && <span className="rounded border border-white/10 bg-black/70 px-1.5 py-0.5 font-mono font-bold">{year}</span>}
      {Number(trackCount) > 0 && <span className="rounded border border-white/10 bg-black/70 px-1.5 py-0.5">{trackCount} {Number(trackCount) === 1 ? 'track' : 'tracks'}</span>}
      {children}
    </span>
    <span data-release-review-count aria-label={`${count} ${count === 1 ? 'reseña' : 'reseñas'}`} className="inline-flex shrink-0 items-center gap-1 rounded border border-white/20 bg-black/80 px-1.5 py-0.5 font-bold shadow-sm"><UiIcon name="edit" className="text-cyan-300"/><span>{count}</span></span>
  </div>;
}

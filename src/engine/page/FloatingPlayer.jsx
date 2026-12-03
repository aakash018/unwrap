// The small round button that stays in the bottom-right corner while the
// gift's song plays (page/music.js), so they can stop it from anywhere on the
// page, with the song's name beside it. It appears once a song has started
// and stays (as a play button) after it's paused, until the song ends.
// Drawn on the document itself (a portal), not inside the zoomed page.
'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { now, pause, play, watch } from './music';

export default function FloatingPlayer() {
  const [song, setSong] = useState(now);
  useEffect(() => watch(setSong), []);

  if (!song.src || song.ended || typeof document === 'undefined') return null;
  return createPortal(
    <div className="fixed right-4 bottom-5 z-[60] flex items-center gap-2.5" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      {song.title && <span className="max-w-[40vw] truncate rounded-md bg-black/25 px-2 py-1 text-[12px] text-white/90 backdrop-blur-sm">{song.title}</span>}
      <button
        type="button"
        onClick={() => (song.playing ? pause() : play(song))}
        aria-label={song.playing ? `Pause ${song.title || 'the song'}` : `Play ${song.title || 'the song'}`}
        className="grid size-12 cursor-pointer place-items-center rounded-full border border-white/30 bg-[rgba(16,28,52,0.55)] text-white shadow-lg backdrop-blur-md"
      >
        {song.playing ? (
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <rect x="3" y="2" width="3.6" height="12" rx="1" />
            <rect x="9.4" y="2" width="3.6" height="12" rx="1" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d="M4.5 2.5v11l9-5.5z" />
          </svg>
        )}
      </button>
    </div>,
    document.body,
  );
}

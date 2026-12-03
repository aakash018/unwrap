// Song — a little wooden music box (founder, 3 Dec 2026: "somewhere I can play
// a song"). Tap it and the gift's song plays: the lid lifts, a small brass
// tree turns, notes rise. The song keeps playing while they scroll, and a
// round button stays in the corner to stop it (page/music.js,
// page/FloatingPlayer.jsx).
//
// props:
//   src      – the song's address (uploaded in the editor: SongSettings.jsx)
//   title    – its name, under the box and by the corner button
//   withBox  – true: the gift box's first tap starts it too (browsers only
//              play sound after a tap, and a gift opens by itself)
//
// Until a song is chosen, receivers don't see it (like the voice note).
'use client';

import { useEffect, useState } from 'react';
import Hint from '../shared/Hint';
import { now, toggle, waiting, watch } from '../../page/music';

const BRASS = ['#8A6424', '#E8C77A', '#7A5418'];

export default function SongBlock({ props, preview }) {
  const { src, title = '', withBox = false } = props;
  const [playing, setPlaying] = useState(() => now().playing && now().src === src);
  useEffect(() => watch((song) => setPlaying(song.playing && song.src === src)), [src]);
  // leave it waiting for the gift box's first tap
  useEffect(() => {
    if (!preview || !withBox || !src) return;
    waiting({ src, title });
    return () => waiting(null);
  }, [preview, withBox, src, title]);

  if (preview && !src) return null;
  const play = () => src && toggle({ src, title });

  return (
    <div className="mx-auto flex w-[300px] flex-col items-center gap-2 pb-2">
      <button type="button" onClick={play} disabled={!src} aria-label={src ? `${playing ? 'Pause' : 'Play'} ${title || 'the song'}` : 'No song chosen yet'} className="block cursor-pointer disabled:cursor-default">
        <svg width="300" height="250" viewBox="0 0 300 250" aria-hidden="true">
          <defs>
            <linearGradient id="song-wood" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#4A2A1B" />
              <stop offset="0.45" stopColor="#7A4A2E" />
              <stop offset="1" stopColor="#43261A" />
            </linearGradient>
            <linearGradient id="song-brass" x1="0" y1="0" x2="1" y2="0">
              {BRASS.map((c, i) => (
                <stop key={c} offset={[0, 0.45, 1][i]} stopColor={c} />
              ))}
            </linearGradient>
            <radialGradient id="song-glow" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#FFD890" stopOpacity="0.55" />
              <stop offset="1" stopColor="#FFD890" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* warm light from inside while it plays */}
          {playing && <circle cx="150" cy="120" r="120" fill="url(#song-glow)" />}
          <ellipse cx="150" cy="236" rx="96" ry="8" fill="rgba(10,16,30,0.35)" />
          {/* the lid: shut, or lifted back to show its red velvet */}
          {playing ? (
            <g>
              <path d="M73 112 L 87 44 L 213 44 L 227 112 Z" fill="#6E1E22" />
              <path d="M81 108 L 93 52 L 207 52 L 219 108 Z" fill="#8A2A2E" opacity="0.7" />
              <path d="M73 112 L 87 44 L 213 44 L 227 112" fill="none" stroke="url(#song-brass)" strokeWidth="3" />
            </g>
          ) : (
            <g>
              <rect x="62" y="98" width="176" height="16" rx="2" fill="#5E3A26" />
              <rect x="62" y="98" width="176" height="16" rx="2" fill="none" stroke="url(#song-brass)" strokeWidth="2" />
            </g>
          )}
          {/* the box */}
          <rect x="65" y="112" width="170" height="20" fill="#5E3A26" />
          <rect x="65" y="132" width="170" height="96" fill="url(#song-wood)" />
          <rect x="65" y="132" width="170" height="96" fill="none" stroke="url(#song-brass)" strokeWidth="2.5" />
          <rect x="77" y="142" width="146" height="76" fill="none" stroke="#E8C77A" strokeWidth="1" opacity="0.6" />
          <path d="M135 180 q15 -16 30 0 q-15 16 -30 0 z" fill="none" stroke="#E8C77A" strokeWidth="1.2" opacity="0.8" />
          <circle cx="150" cy="180" r="3" fill="#E8C77A" />
          {/* its winding key, turning while it plays */}
          <rect x="235" y="174" width="10" height="5" fill="url(#song-brass)" />
          <g className={playing ? 'animate-[spin_2.4s_linear_infinite]' : ''} style={{ transformOrigin: '251px 176px', transformBox: 'view-box' }}>
            <path d="M245 168 q12 0 12 8 q0 8 -12 8 q6 -8 0 -16 z" fill="url(#song-brass)" />
          </g>
          {/* the little brass tree on top, turning */}
          <g className={playing ? 'animate-turn' : ''} style={{ transformOrigin: '150px 90px', transformBox: 'view-box' }}>
            <path d="M150 64 L 171 108 L 129 108 Z" fill="url(#song-brass)" />
            <path d="M150 50 L 165 80 L 135 80 Z" fill="url(#song-brass)" />
            <rect x="147" y="108" width="6" height="6" fill="#7A5418" />
            <path d="M150 42 l2 5 h5 l-4 3 l1.5 5 l-4.5 -3 l-4.5 3 l1.5 -5 l-4 -3 h5 z" fill="#FFE08A" />
          </g>
          {/* notes rising */}
          {playing &&
            [
              [104, 0],
              [196, 0.9],
              [128, 1.7],
            ].map(([x, delay]) => (
              <g key={x} className="animate-note" style={{ animationDelay: `${delay}s` }}>
                <path d={`M${x} 40 v-12 l8 -2 v12`} fill="none" stroke="#F3E7C8" strokeWidth="1.4" />
                <ellipse cx={x - 2} cy={40} rx="3" ry="2.2" fill="#F3E7C8" />
                <ellipse cx={x + 6} cy={38} rx="3" ry="2.2" fill="#F3E7C8" />
              </g>
            ))}
        </svg>
      </button>
      <Hint>{src ? `${playing ? 'playing' : 'tap to play'}${title ? ` · ${title}` : ''}` : 'choose a song on the right'}</Hint>
    </div>
  );
}

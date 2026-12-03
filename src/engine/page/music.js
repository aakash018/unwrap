// music — the one song a gift plays (founder, 3 Dec 2026: "somewhere I can
// play a song"). One player for the whole page, outside any element, so the
// song keeps going while they scroll; the Song element (blocks/song) starts
// and stops it, and a small round button (page/FloatingPlayer.jsx) stays in
// the corner while it plays.
//
// Browsers only play sound after a tap, and a gift opens by itself, so a song
// never starts on its own. It can start with the gift box: a Song element set
// to "start when the gift box opens" leaves its song `waiting()`, and the gift
// box's first tap (blocks/giftbox) calls `fromBox()`, which plays it inside
// that same tap.
//
//   play({ src, title })   start this song (or carry on with it)
//   pause()                stop where it is
//   toggle({ src, title }) play or pause
//   waiting({ src, title }) the song the gift box will start (null: none)
//   fromBox()              the gift box was tapped: start the waiting song
//   watch(fn)              fn(now) on every change; returns a way to stop
//   now()                  { src, title, playing, ended }

let audio = null; // made the first time it's needed (not on the server)
let state = { src: '', title: '', playing: false, ended: false };
let queued = null;
const watchers = new Set();

function set(change) {
  state = { ...state, ...change };
  for (const fn of watchers) fn(state);
}

function player() {
  if (audio) return audio;
  audio = new Audio();
  audio.preload = 'none';
  audio.addEventListener('play', () => set({ playing: true, ended: false }));
  audio.addEventListener('pause', () => set({ playing: false }));
  audio.addEventListener('ended', () => set({ playing: false, ended: true }));
  return audio;
}

export function play({ src, title = '' }) {
  if (!src) return;
  const a = player();
  if (state.src !== src) {
    a.src = src;
    set({ src, title });
  }
  queued = null; // (it's started now; the box needn't)
  a.play().catch(() => set({ playing: false })); // (a broken link, or no tap yet)
}

export const pause = () => audio?.pause();

export function toggle(song) {
  if (state.playing && state.src === song.src) pause();
  else play(song);
}

export const waiting = (song) => {
  queued = song?.src ? song : null;
};

export function fromBox() {
  if (queued && !state.playing) play(queued);
}

export function watch(fn) {
  watchers.add(fn);
  return () => watchers.delete(fn);
}

export const now = () => state;

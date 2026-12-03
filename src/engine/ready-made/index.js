// Ready-made gifts: a theme with its surprises and words already in place, to
// start from and change freely. (Once started it's a gift like any other: it
// doesn't remember where it came from.)
//
// To add one: write a file like love.js (a function giving the elements for
// `to` and `from`), add it here, and to READY_MADE in lib/projects.ts.

import { createBlock } from '../blocks';
import anniversary from './anniversary';
import birthday from './birthday';
import love from './love';
import sorry from './sorry';
import christmas from './christmas';

const READY_MADE = {
  'love-sky': { theme: 'love', elements: love },
  'birthday-garden': { theme: 'birthday', elements: birthday },
  'anniversary-lake': { theme: 'anniversary', elements: anniversary },
  'sorry-rain': { theme: 'sorry', elements: sorry },
  'christmas-night': { theme: 'christmas', elements: christmas },
};

// A place: [x, y, w], and perhaps { rotation, size, align }.
const place = ([x, y, w, more]) => ({ x, y, w, rotation: 0, ...more });

// Its theme, and its elements as they're saved. (Each is written { type, mobile,
// tablet, desktop, props }: its place in each layout, see page/layouts.js.)
export function readyMade(id, names) {
  const { theme, elements } = READY_MADE[id];
  return {
    theme,
    elements: elements(names).map(({ type, mobile, tablet, desktop, props }) => ({
      ...createBlock(type, undefined, props),
      frame: place(mobile),
      frames: { tablet: place(tablet), desktop: place(desktop) },
      first: { tablet: place(tablet), desktop: place(desktop) }, // (what "Arrange again" goes back to)
    })),
  };
}

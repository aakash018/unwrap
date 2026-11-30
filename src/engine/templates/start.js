// The first version of a new invitation or gift, as it's saved (see
// page/saved.js).

import { TEMPLATES } from './index';
import { createBlock } from '../blocks';
import { THEMES } from '../themes';
import { readyMade } from '../ready-made';
import { newId } from '../utils/newId';
import { FORMAT, withEventIds } from '../page/format';

// The sign-off at the end, with the families' names: "With love,\nthe Sharma &
// Thapa families" (or "the Sharma family"). With none, the template's own
// ("With love and gratitude,\nfrom both our families"; it can be changed on
// the page).
function signoffWith(signoff, families) {
  const [a, b] = (families ?? []).map((name) => name?.trim()).filter(Boolean);
  if (!a) return signoff;
  const greeting = signoff.split('\n')[0];
  return `${greeting}\nthe ${b ? `${a} & ${b} families` : `${a} family`}`;
}

// names: ['Soni', 'Aaku'], and families: ['Sharma', 'Thapa'], if they're
// already known (either may be missing)
export function startInvitation(template, names, families) {
  const [name1, name2] = names ?? [];
  const known = name1 && name2 && { hero: { name1, name2 }, gardenHero: { name1, name2 }, couple: { names: `${name1} & ${name2}` } };
  const chapters = TEMPLATES[template]
    .chapters()
    .map(({ type, props }) => {
      const filled = { ...props, ...(known ? known[type] : {}) };
      if (type === 'details') filled.signoff = signoffWith(filled.signoff, families);
      return withEventIds({ id: newId(), type, props: filled });
    });
  return { format: FORMAT, kind: 'invitation', template, chapters };
}

// From a ready-made gift (`readyMadeId`), or from just a theme. The names are
// who it's for and who it's from, if they're already known.
export function startGift({ theme, readyMadeId, toName, fromName }) {
  const gift = { format: FORMAT, kind: 'gift', background: '#fff8f0', ...(toName && { opening: { name: toName } }) };
  if (readyMadeId) return { ...gift, ...readyMade(readyMadeId, { to: toName, from: fromName }) };
  const { id, type, frame, props } = createBlock('heading', { x: 215, y: 480 }, {
    text: toName ? `For ${toName}` : 'For you',
    color: THEMES[theme].ink,
  });
  return { ...gift, theme, elements: [{ id, type, frame, props }] };
}

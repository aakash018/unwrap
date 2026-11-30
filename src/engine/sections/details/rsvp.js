// What the RSVP form needs from outside the chapter it's in:
//
//   CeremoniesContext – the invitation's ceremonies ({ id, name, when }),
//                       from its events chapter (GiftPage provides it)
//   RsvpContext       – how to send things back: { slug, send(reply),
//                       bless(name, message) }, given
//                       only on a published invitation (components/open);
//                       in a preview there's nothing to send to
//
// A reply: { name, phone, note, veg, nonVeg, answers: [{ event, coming, count }] }.
// The phone keeps what it sent (and the key to change it) in localStorage,
// so a guest who comes back sees their reply and can change it.

import { createContext } from 'react';

export const CeremoniesContext = createContext([]);
export const RsvpContext = createContext(null);

export { ceremoniesOf } from './ceremonies';

// The RSVP goes to a link of the couple's (WhatsApp, a form…) only when they
// chose that; older invitations with a link filled in keep it.
export const rsvpByLink = (props) => (props.rsvpMode ? props.rsvpMode === 'link' : Boolean(props.rsvpLink));

const keyOf = (slug) => `unwrap-rsvp:${slug}`;

export function readSent(slug) {
  try {
    return JSON.parse(localStorage.getItem(keyOf(slug)) ?? 'null');
  } catch {
    return null;
  }
}

export function keepSent(slug, sent) {
  try {
    localStorage.setItem(keyOf(slug), JSON.stringify(sent));
  } catch {
    // (private browsing: they just won't see it next time)
  }
}

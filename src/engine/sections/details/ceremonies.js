// An invitation's ceremonies ({ id, name, when }), for the RSVP: the form
// (rsvp.js, RsvpForm.jsx) and the couple's Replies page. Plain, so the
// server can use it too.

// The ceremonies in a page's blocks (or an invitation's chapters).
export function ceremoniesOf(blocks) {
  const events = blocks.find((block) => block.type === 'events')?.props.events ?? [];
  const words = (value) => (typeof value === 'string' ? value.trim() : '');
  return events.filter((event) => event.id).map(({ id, name, when }) => ({ id, name: words(name) || 'A ceremony', when: words(when) }));
}

// Blessings (आशीर्वाद) — the little "post box" between the blessing form
// and the lantern sky in the finale (chapter 4).
//
// A guest writes a blessing and their name; the form calls sendBlessing(),
// and the finale's lantern layer (which called listenForBlessings) sends a
// lantern up carrying it.
//
// On a published invitation the form also keeps the blessing for the couple
// (BlessingForm.jsx, through RsvpContext).

let listener = null;

// Send a blessing up: { name, text }.
export function sendBlessing(blessing) {
  listener?.(blessing);
}

// The lantern sky listens (only one at a time: the last one to ask).
export function listenForBlessings(fn) {
  listener = fn;
}

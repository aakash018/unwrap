// uploads — how the editor sends a big file somewhere and gets back its
// address, for things too big to keep inside the page (a song). The engine
// doesn't know where files go: whoever shows the editor gives it, as
// <Editor uploads={{ song }}> (components/editor/Edit.tsx: Supabase Storage).
//
//   song(file) → Promise<url>   (it throws, with words to show, if it fails)
//
// Without it (no one gave one), a song is kept inside the page, like a voice
// note: fine for a short one.

import { createContext } from 'react';

export const UploadsContext = createContext(null);

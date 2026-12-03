// A place to upload a gift's song (the Song element, founder 3 Dec 2026). A
// song is too big to save inside the draft, so the browser sends it straight
// to Storage, to a one-time link this makes, into the signed-in person's own
// folder of the `songs` bucket (supabase/migrations/20261203120000_songs.sql);
// the draft keeps only its address. (engine/blocks/song/SongSettings.jsx)
"use server";

import { randomUUID } from "node:crypto";
import { createSupabase } from "@/lib/supabase/server";
import { getUser } from "@/lib/user";

const MOST = 15 * 1024 * 1024; // bytes (the bucket's limit too)
const KINDS: Record<string, string> = {
  "audio/mpeg": "mp3",
  "audio/mp3": "mp3",
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
  "audio/aac": "aac",
  "audio/ogg": "ogg",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/webm": "webm",
};

type Result = { ok: true; uploadUrl: string; songUrl: string } | { ok: false; problem: string };

// Where to put a song of this `type` and `size` (bytes): a link to send it to
// once (PUT), and the address it will be played from.
export async function songUploadLink(type: string, size: number): Promise<Result> {
  const user = await getUser();
  if (!user) return { ok: false, problem: "You're signed out. Sign in again, then try once more." };
  const ext = KINDS[type];
  if (!ext) return { ok: false, problem: "That isn't a song file we can play. Try an MP3 or M4A." };
  if (!(size > 0) || size > MOST) return { ok: false, problem: "That song is too big. Up to 15 MB, please." };

  const path = `${user.id}/${randomUUID()}.${ext}`;
  const supabase = await createSupabase();
  const { data, error } = await supabase.storage.from("songs").createSignedUploadUrl(path);
  if (error || !data) {
    console.error("Making a song upload link failed:", error);
    return { ok: false, problem: "That didn't work. Please try again." };
  }
  const songUrl = supabase.storage.from("songs").getPublicUrl(path).data.publicUrl;
  return { ok: true, uploadUrl: data.signedUrl, songUrl };
}

// What guests send back from a published invitation: an RSVP
// (engine/sections/details/RsvpForm.jsx) and a blessing (BlessingForm.jsx).
// Guests aren't signed in: the database checks everything (send_rsvp,
// send_blessing).
"use server";

import { ReplyError, sendBlessing as keepBlessing, sendReply, type Answer } from "@/lib/rsvp-store";

type Sent = { ok: true; editKey: string } | { ok: false; problem: string };

const count = (n: unknown) => (Number.isInteger(n) && (n as number) >= 0 && (n as number) <= 30 ? (n as number) : null);
const words = (text: unknown, most: number) => (typeof text === "string" ? text.trim().slice(0, most) : "");

export async function sendRsvp(
  slug: string,
  reply: { name: string; phone: string; note: string; veg: number; nonVeg: number; answers: Answer[]; editKey?: string },
): Promise<Sent> {
  if (!/^[a-z0-9]{4,32}$/.test(slug)) return { ok: false, problem: "This invitation can't take replies." };
  const name = words(reply?.name, 80);
  if (!name) return { ok: false, problem: "Please add your name." };
  const answers = Array.isArray(reply.answers)
    ? reply.answers.filter((one) => typeof one?.event === "string" && count(one.count) !== null).map((one) => ({ event: one.event.slice(0, 80), coming: one.count > 0, count: one.count }))
    : [];
  const veg = count(reply.veg);
  const nonVeg = count(reply.nonVeg);
  if (!answers.length || veg === null || nonVeg === null) return { ok: false, problem: "Something's missing. Please try again." };
  const editKey = typeof reply.editKey === "string" && /^[A-Za-z0-9_-]{8,40}$/.test(reply.editKey) ? reply.editKey : undefined;

  try {
    return { ok: true, editKey: await sendReply(slug, { name, phone: words(reply.phone, 30), note: words(reply.note, 500), veg, nonVeg, answers, editKey }) };
  } catch (problem) {
    if (problem instanceof ReplyError) {
      if (problem.message === "closed") return { ok: false, problem: "Replies for this invitation have closed. Please call the family." };
      if (problem.message.startsWith("more")) return { ok: false, problem: "That's more people than this invitation is for." };
      console.error("An RSVP was refused:", problem.message);
      return { ok: false, problem: "That didn't go through. Please reload the invitation and try again." };
    }
    console.error("An RSVP failed:", problem);
    return { ok: false, problem: "That didn't go through. Please try again." };
  }
}

// A blessing (a lantern), kept for the couple. Never fails out loud: the
// lantern goes up on the guest's screen either way.
export async function sendBlessing(slug: string, name: string, message: string): Promise<void> {
  const who = words(name, 80);
  const what = words(message, 280);
  if (!/^[a-z0-9]{4,32}$/.test(slug) || !who || !what) return;
  try {
    await keepBlessing(slug, who, what);
  } catch (problem) {
    console.error("A blessing wasn't kept:", problem);
  }
}

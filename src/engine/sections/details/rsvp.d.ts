// What rsvp.js gives the site, for TypeScript.

import type { Context } from "react";

export type Ceremony = { id: string; name: string; when: string };
export type RsvpAnswer = { event: string; coming: boolean; count: number };
export type RsvpReply = { name: string; phone: string; note: string; veg: number; nonVeg: number; answers: RsvpAnswer[]; editKey?: string };
export type RsvpSender = {
  slug: string;
  send: (reply: RsvpReply) => Promise<{ ok: true; editKey: string } | { ok: false; problem: string }>;
  bless: (name: string, message: string) => Promise<void>; // a blessing, kept for the couple
};

export const CeremoniesContext: Context<Ceremony[]>;
export const RsvpContext: Context<RsvpSender | null>;
export { ceremoniesOf } from "./ceremonies";

// What an RSVP reply is, and totals worked out from replies. Used by the server
// (lib/rsvp-store.ts) and the browser (components/home/Replies.tsx).

export type Answer = { event: string; coming: boolean; count: number };
export type Reply = {
  id: string;
  name: string;
  phone?: string;
  note?: string;
  veg: number;
  nonVeg: number;
  answers: Answer[];
  updated: string; // ISO time
};
export type Totals = { replies: number; people: number; veg: number; nonVeg: number };

// People coming: for each reply, the most it brings to any one ceremony.
export const peopleIn = (reply: Reply) => Math.max(0, ...reply.answers.map((one) => one.count));

export function totalsOf(replies: Reply[]): Totals {
  return {
    replies: replies.length,
    people: replies.reduce((sum, one) => sum + peopleIn(one), 0),
    veg: replies.reduce((sum, one) => sum + one.veg, 0),
    nonVeg: replies.reduce((sum, one) => sum + one.nonVeg, 0),
  };
}


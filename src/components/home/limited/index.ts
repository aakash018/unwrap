// Limited-time banners on Home: a card under the greeting, above the other
// cards, for whatever is on for a while (founder, 4 Dec 2026: "in coming days
// we will be making more of these limited time … we must easily be able to
// pull and replace those"). (Making the top band itself the season's was
// tried, and the founder preferred the separate card.)
//
// An occasion can also give Home's top band (the one behind the greeting) a
// look of its own for its season (founder, 4 Dec 2026: "an architecture where
// we can give it a custom theme for special occasions"): its `Band`, drawn
// in place of the lantern band (Banner.tsx), at the same heights.
//
// Each entry is shown only while its season is on (engine/page/seasons.js:
// when it starts and ends, in Nepal's time). The first one on the list that's
// in season is used; it may have a banner, a band, or both. With none, Home is
// as before: the lantern band and no card.
//
//   to add one     make its components here (ChristmasBanner.tsx and
//                  ChristmasBand.tsx are the models: a banner gets the
//                  sender's first name and the days left, a band its
//                  heights), add its season to SEASONS if it's new, and add
//                  a line below
//   to pull one    delete its line (or its season's dates end it by themselves)
//   to see one     before its season: /home?banner=<its id>

import type { ComponentType } from "react";
import { daysLeft, inSeason } from "@/engine/page/seasons";
import ChristmasBand from "./ChristmasBand";
import ChristmasBanner from "./ChristmasBanner";

export type LimitedProps = { name: string; daysLeft: number };
export type BandProps = { phone?: string; desktop?: string }; // (Tailwind height classes, as Banner.tsx)

export const LIMITED: { id: string; season: string; Banner?: ComponentType<LimitedProps>; Band?: ComponentType<BandProps> }[] = [
  { id: "christmas", season: "christmas", Banner: ChristmasBanner, Band: ChristmasBand },
];

// The banner to show now (`show`: one asked for by id, whatever the date), and
// how many days its season has left.
export function limitedNow(show?: string, now = Date.now()) {
  const one = LIMITED.find((banner) => (show ? banner.id === show : inSeason(banner.season, now)));
  return one ? { ...one, daysLeft: daysLeft(one.season, now) } : null;
}

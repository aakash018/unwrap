// What ceremonies.js gives the site, for TypeScript.

import type { Ceremony } from "./rsvp";

export function ceremoniesOf(blocks: { type: string; props: Record<string, unknown> }[]): Ceremony[];

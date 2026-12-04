// Types for seasons.js (themes and ready-made gifts only startable for a while each year).
export const SEASONS: Record<string, { from: [number, number]; to: [number, number]; until: string }>;
export function inSeason(id: string, now?: number): boolean;
export function startableNow<T extends { id: string; season?: string }>(list: T[], now?: number, keep?: string | null): T[];
export function untilOf(one: { season?: string } | null | undefined): string;
export function daysLeft(id: string, now?: number): number;

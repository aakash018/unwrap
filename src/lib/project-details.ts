// Everything a sender's details page shows about one gift or invitation
// (app/(site)/gifts/[id], app/(site)/invitations/[id]): what it is and how it
// is, how often it was opened (each day of the last 30, in Nepal time), and
// for an invitation its RSVPs and blessings. Only the server uses this, as the
// signed-in sender, who only ever reaches their own.

import type { TemplateId, ThemeId } from "@/engine/page/types";
import { ceremoniesOf } from "@/engine/sections/details/ceremonies";
import { infoOf } from "@/engine/page/info";
import { upgrade } from "@/engine/page/format";
import { createSupabase } from "@/lib/supabase/server";
import { addDays, today } from "./dates";
import { statusOf, type Kind, type Status } from "./projects";
import { listReplies, type Reply } from "./rsvp-store";

export type Blessing = { id: string; name: string; message: string; at: string };
export type Ceremony = { id: string; name: string; when: string };

export type Details = {
  id: string;
  kind: Kind;
  title: string;
  status: Status;
  design: TemplateId | ThemeId;
  background?: string;
  toName?: string;
  slug?: string;
  changed: boolean; // edited since it was published
  createdAt: string;
  editedAt: string;
  publishedAt?: string;
  eventDay?: string;
  opens: {
    total: number;
    today: number;
    first?: string;
    last?: string;
    days: { day: string; count: number }[]; // the last 30 days, oldest first
    recent: string[]; // the latest opens (ISO times), newest first
  };
  ceremonies: Ceremony[];
  replies: Reply[];
  blessings: Blessing[];
};

const DAYS = 30;

export async function loadDetails(id: string): Promise<Details | null> {
  const supabase = await createSupabase();
  const { data: row, error } = await supabase
    .from("projects")
    .select("id, kind, title, to_name, draft, slug, created_at, updated_at, published_at, event_date")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (!row) return null;

  const saved = upgrade(row.draft);
  const now = today();
  const published = Boolean(row.published_at);

  const [opens, replies, blessings] = await Promise.all([
    published ? supabase.from("opens").select("opened_at").eq("project_id", id).order("opened_at", { ascending: false }).limit(5000) : Promise.resolve({ data: [], error: null }),
    published && row.kind === "invitation" ? listReplies(id) : Promise.resolve([]),
    published && row.kind === "invitation" ? supabase.from("blessings").select("id, name, message, created_at").eq("project_id", id).eq("hidden", false).order("created_at", { ascending: false }) : Promise.resolve({ data: [], error: null }),
  ]);
  if (opens.error) throw opens.error;
  if (blessings.error) throw blessings.error;

  const times = (opens.data ?? []).map((one: { opened_at: string }) => one.opened_at);
  const perDay = new Map<string, number>();
  for (const time of times) perDay.set(today(Date.parse(time)), (perDay.get(today(Date.parse(time))) ?? 0) + 1);
  const days = Array.from({ length: DAYS }, (_, i) => {
    const day = addDays(now, i - DAYS + 1);
    return { day, count: perDay.get(day) ?? 0 };
  });

  return {
    id: row.id,
    kind: row.kind,
    title: row.title || infoOf(saved).title,
    status: statusOf({ kind: row.kind, publishedAt: row.published_at ?? undefined, eventDay: row.event_date ?? undefined }, now),
    design: saved.kind === "gift" ? saved.theme : saved.template,
    background: saved.kind === "gift" ? saved.background : undefined,
    toName: row.to_name ?? undefined,
    slug: row.slug ?? undefined,
    changed: Boolean(row.published_at && row.updated_at > row.published_at),
    createdAt: row.created_at,
    editedAt: row.updated_at,
    publishedAt: row.published_at ?? undefined,
    eventDay: row.event_date ?? undefined,
    opens: { total: times.length, today: perDay.get(now) ?? 0, first: times.at(-1), last: times[0], days, recent: times.slice(0, 20) },
    ceremonies: saved.kind === "invitation" ? ceremoniesOf(saved.chapters) : [],
    replies,
    blessings: (blessings.data ?? []).map((one: { id: string; name: string; message: string; created_at: string }) => ({ id: one.id, name: one.name, message: one.message, at: one.created_at })),
  };
}

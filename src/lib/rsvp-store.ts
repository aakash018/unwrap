// RSVPs in the database (supabase/migrations/…_first_tables.sql: rsvps,
// rsvp_events, send_rsvp). Only the server uses this.
//
//   sendReply(slug, reply)   a guest's reply (not signed in), through send_rsvp
//   sendBlessing(slug, …)    a guest's blessing, through send_blessing
//   listReplies(projectId)   every reply to one of your invitations, newest first
//   replyTotals(projectIds)  for Home: how many replied, how many are coming, meals

import { createSupabase } from "@/lib/supabase/server";
import { totalsOf, type Answer, type Reply, type Totals } from "./rsvps";

export type { Answer, Reply, Totals };

export class ReplyError extends Error {}

export async function sendReply(
  slug: string,
  reply: { name: string; phone: string; note: string; veg: number; nonVeg: number; answers: Answer[]; editKey?: string },
): Promise<string> {
  const supabase = await createSupabase();
  const { data, error } = await supabase.rpc("send_rsvp", {
    slug,
    name: reply.name,
    answers: reply.answers,
    edit_key: reply.editKey ?? null,
    phone: reply.phone || null,
    veg: reply.veg,
    non_veg: reply.nonVeg,
    note: reply.note || null,
  });
  if (error) {
    if (error.hint === "closed") throw new ReplyError("closed");
    if (error.code === "22023" || error.code === "P0002") throw new ReplyError(error.message);
    throw error;
  }
  return data as string;
}

type Row = {
  id: string;
  project_id: string;
  name: string;
  phone: string | null;
  note: string | null;
  veg: number;
  non_veg: number;
  updated_at: string;
  rsvp_events: { event_id: string; coming: boolean; count: number }[];
};

const asReply = (row: Row): Reply => ({
  id: row.id,
  name: row.name,
  phone: row.phone ?? undefined,
  note: row.note ?? undefined,
  veg: row.veg,
  nonVeg: row.non_veg,
  answers: row.rsvp_events.map((one) => ({ event: one.event_id, coming: one.coming, count: one.count })),
  updated: row.updated_at,
});

const COLUMNS = "id, project_id, name, phone, note, veg, non_veg, updated_at, rsvp_events(event_id, coming, count)";

export async function sendBlessing(slug: string, name: string, message: string): Promise<void> {
  const supabase = await createSupabase();
  const { error } = await supabase.rpc("send_blessing", { slug, name, message });
  if (error) throw error;
}

export async function listReplies(projectId: string): Promise<Reply[]> {
  const supabase = await createSupabase();
  const { data, error } = await supabase.from("rsvps").select(COLUMNS).eq("project_id", projectId).order("updated_at", { ascending: false });
  if (error) throw error;
  return (data as Row[]).map(asReply);
}

export async function replyTotals(projectIds: string[]): Promise<Map<string, Totals>> {
  const totals = new Map<string, Totals>();
  if (!projectIds.length) return totals;
  const supabase = await createSupabase();
  const { data, error } = await supabase.from("rsvps").select(COLUMNS).in("project_id", projectIds);
  if (error) throw error;
  const byProject = new Map<string, Reply[]>();
  for (const row of data as Row[]) byProject.set(row.project_id, [...(byProject.get(row.project_id) ?? []), asReply(row)]);
  for (const [id, replies] of byProject) totals.set(id, totalsOf(replies));
  return totals;
}

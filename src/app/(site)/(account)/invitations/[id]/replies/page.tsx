// /invitations/…/replies : the RSVPs now live on the invitation's own page.

import { redirect } from "next/navigation";
import { repliesUrl } from "@/lib/projects";

export default async function RepliesPage({ params }: PageProps<"/invitations/[id]/replies">) {
  const { id } = await params;
  redirect(repliesUrl(id));
}

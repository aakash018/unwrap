// /invitations/… : one invitation's own page, for its sender (components/details/DetailsPage.tsx).

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DetailsPage from "@/components/details/DetailsPage";
import { loadDetails } from "@/lib/project-details";
import { detailsUrl, isProjectId } from "@/lib/projects";
import { requireUser } from "@/lib/user";

export async function generateMetadata({ params }: PageProps<"/invitations/[id]">): Promise<Metadata> {
  const { id } = await params;
  const details = isProjectId(id) ? await loadDetails(id).catch(() => null) : null;
  return { title: details?.title ?? "Invitation" };
}

export default async function InvitationPage({ params }: PageProps<"/invitations/[id]">) {
  const { id } = await params;
  if (!isProjectId(id)) notFound();
  await requireUser(detailsUrl("invitation", id));
  const details = await loadDetails(id);
  if (details?.kind !== "invitation") notFound();
  return <DetailsPage details={details} />;
}

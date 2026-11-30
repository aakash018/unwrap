// /gifts/… : one gift's own page, for its sender (components/details/DetailsPage.tsx).

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DetailsPage from "@/components/details/DetailsPage";
import { loadDetails } from "@/lib/project-details";
import { detailsUrl, isProjectId } from "@/lib/projects";
import { requireUser } from "@/lib/user";

export async function generateMetadata({ params }: PageProps<"/gifts/[id]">): Promise<Metadata> {
  const { id } = await params;
  const details = isProjectId(id) ? await loadDetails(id).catch(() => null) : null;
  return { title: details?.title ?? "Gift" };
}

export default async function GiftPage({ params }: PageProps<"/gifts/[id]">) {
  const { id } = await params;
  if (!isProjectId(id)) notFound();
  await requireUser(detailsUrl("gift", id));
  const details = await loadDetails(id);
  if (details?.kind !== "gift") notFound();
  return <DetailsPage details={details} />;
}

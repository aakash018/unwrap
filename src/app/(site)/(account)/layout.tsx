// The frame around the signed-in pages (Home, and each gift's and invitation's
// own page): the off-white page and the glass bar at the top. It stays put
// while a page loads and when moving between these pages, so the logo's
// opening (components/Logo.tsx) isn't started over when the loading screen
// gives way to the page (founder, 30 Nov 2026). Each page draws the lantern
// band behind it (components/home/Banner.tsx) and asks for sign-in itself.

import GlassBar from "@/components/home/GlassBar";
import { getUser } from "@/lib/user";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  return (
    <div className="relative isolate min-h-dvh bg-canvas">
      {user && <GlassBar user={user} />}
      {children}
    </div>
  );
}

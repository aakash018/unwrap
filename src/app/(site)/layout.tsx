// The frame around the site's pages: fonts and the site's name. (Gifts have
// their own: app/(invite)/layout.tsx.)

import type { Metadata } from "next";
import { Hanken_Grotesk } from "next/font/google";
import "./globals.css";
import PageProgress from "@/components/PageProgress";

const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"] });

// The logo's opening (components/Logo.tsx) plays on every page load,
// refreshes included, but not again when moving between pages inside the app:
// once it has played, <html data-logo-seen> makes later logos show still.
// "Played" is when कोसेली has finished writing itself in (its animation,
// logo-write, ends), not a fixed time: on Home the logo comes later than this
// script (the glass bar waits for Supabase to say who's signed in), and a
// 3.2 s timer cut कोसेली off mid-way, so on a phone it just appeared (founder,
// 1 Dec 2026).
const LOGO_SEEN = `document.addEventListener("animationend",function(e){if(e.animationName==="logo-write")document.documentElement.dataset.logoSeen="1"})`;

export const metadata: Metadata = {
  title: { default: "Unwrap कोसेली", template: "%s · Unwrap कोसेली" },
  description: "Invitations and gifts you open from one link.",
};

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${hanken.variable} antialiased`} suppressHydrationWarning>
      <body className="min-h-dvh font-sans">
        <script dangerouslySetInnerHTML={{ __html: LOGO_SEEN }} />
        <PageProgress />
        {children}
      </body>
    </html>
  );
}

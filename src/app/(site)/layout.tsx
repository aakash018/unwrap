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
const LOGO_SEEN = `setTimeout(function(){document.documentElement.dataset.logoSeen="1"},3200)`;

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

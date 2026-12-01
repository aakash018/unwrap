// The bar across the very top of Home: frosted glass over the lantern banner,
// edge to edge, square (founder, 29 Nov 2026: "fill the whole width, no
// roundness", nothing in it but the name and you). Raised above the page
// (`relative z-20`): the page's glass buttons make layers of their own, and
// would otherwise paint over the account menu that opens from here.

import type { User } from "@/lib/user";
import Logo from "../Logo";
import AccountMenu from "./AccountMenu";

export default function GlassBar({ user }: { user: User }) {
  return (
    <header className="relative z-20 border-b border-white/15 bg-white/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_8px_24px_-16px_rgba(0,0,0,0.5)] backdrop-blur-[18px] backdrop-saturate-150">
      <div className="mx-auto flex h-[68px] max-w-[1200px] items-center justify-between px-5 sm:px-8">
        <Logo light />
        <AccountMenu user={user} light />
      </div>
    </header>
  );
}

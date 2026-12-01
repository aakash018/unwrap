// You, in the corner: your Google photo, or the first letter of your name when
// there's none (or it doesn't load). `light`: on Home's dark band, with a thin
// white ring around it.
"use client";

import Image from "next/image";
import { useState } from "react";
import type { User } from "@/lib/user";

export default function Avatar({ user, light = false }: { user: User; light?: boolean }) {
  const [failed, setFailed] = useState(false);
  const initial = Array.from(user.name)[0]?.toUpperCase() ?? "?";
  const ring = light ? "ring-1 ring-white/40" : "ring-1 ring-ink/10";

  if (user.picture && !failed) {
    return <Image src={user.picture} alt="" width={40} height={40} onError={() => setFailed(true)} className={`size-10 rounded-full object-cover ${ring}`} />;
  }
  return <span className={`grid size-10 place-items-center rounded-full text-[15px] font-semibold ${light ? "bg-white/15 text-white ring-1 ring-white/30" : "bg-hover"}`}>{initial}</span>;
}

// You in the corner (Avatar.tsx: your Google photo, or your initial): who you
// are, and signing out (`light`: on Home's dark banner).

import { signOut } from "@/app/auth/actions";
import type { User } from "@/lib/user";
import Avatar from "./Avatar";
import Menu, { MENU_ITEM } from "./Menu";
import NotYetButton from "./NotYetButton";

export default function AccountMenu({ user, light = false }: { user: User; light?: boolean }) {
  return (
    <Menu
      label="Your account"
      button={<Avatar user={user} light={light} />}
      buttonClass={`grid size-10 cursor-pointer place-items-center rounded-full transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 ${light ? "focus-visible:outline-white" : "focus-visible:outline-wine"}`}
    >
      <div className="px-3 pt-2 pb-3">
        <p className="truncate font-medium">{user.name}</p>
        <p className="truncate text-sm text-soft">{user.email}</p>
      </div>
      <div className="border-t border-line pt-2">
        <NotYetButton what="Entering a code" className={MENU_ITEM}>
          Enter an activation code
        </NotYetButton>
        <form action={signOut} data-progress>
          <button type="submit" className={MENU_ITEM}>
            Sign out
          </button>
        </form>
      </div>
    </Menu>
  );
}

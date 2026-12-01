// "Add a special day": a button that opens a small box (what kind, whose, the
// date, and a name for a day of its own), saved as a special day
// (lib/special-days.ts) so Home brings it up before it comes round. Its button
// can be anything (`children`, `className`): "+ Add" in Coming up
// (ComingUp.tsx), "Remember a birthday or anniversary" on Home's first card
// when nothing is out (Mood.tsx).
"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { rememberDay } from "@/app/projects/special-days";
import Dialog from "./Dialog";
import { INPUT, PRIMARY } from "./styles";

export const KIND_NAMES = { birthday: "Birthday", anniversary: "Anniversary", day: "Special day" };

export default function AddDay({ children, className }: { children: ReactNode; className: string }) {
  const router = useRouter();
  const box = useRef<HTMLDialogElement>(null);
  const [kind, setKind] = useState<"birthday" | "anniversary" | "day">("birthday");
  const [problem, setProblem] = useState("");
  const [saving, setSaving] = useState(false);

  const add = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget; // (kept: the event is gone after the wait)
    const form = new FormData(formElement);
    setSaving(true);
    const done = await rememberDay({
      person: String(form.get("person") ?? ""),
      kind,
      label: String(form.get("label") ?? ""),
      date: String(form.get("date") ?? ""),
    }).catch(() => ({ ok: false, problem: "That didn't work. Check your connection." }) as const);
    setSaving(false);
    if (!done.ok) return setProblem(done.problem);
    setProblem("");
    formElement.reset();
    box.current?.close();
    router.refresh();
  };

  return (
    <>
      <button type="button" onClick={() => box.current?.showModal()} className={className}>
        {children}
      </button>
      <Dialog ref={box} title="Add a special day">
        <form onSubmit={add} className="flex flex-col gap-5 p-6">
          <fieldset className="flex gap-2">
            <legend className="mb-2 text-sm text-soft">What is it?</legend>
            {(["birthday", "anniversary", "day"] as const).map((one) => (
              <button
                key={one}
                type="button"
                onClick={() => setKind(one)}
                aria-pressed={kind === one}
                className={`h-9 cursor-pointer rounded-lg border px-4 text-sm ${kind === one ? "border-ink bg-ink text-white" : "border-line hover:bg-hover"}`}
              >
                {KIND_NAMES[one]}
              </button>
            ))}
          </fieldset>
          <div className="grid grid-cols-2 gap-3">
            <label>
              <span className="mb-2 block text-sm text-soft">{kind === "anniversary" ? "With" : "Whose"}</span>
              <input name="person" required maxLength={60} autoComplete="off" placeholder="Soni" className={INPUT} />
            </label>
            <label>
              <span className="mb-2 block text-sm text-soft">{kind === "birthday" ? "Birthday" : kind === "anniversary" ? "The day it began" : "Date"}</span>
              <input name="date" type="date" required className={INPUT} />
            </label>
          </div>
          {kind === "day" && (
            <label>
              <span className="mb-2 block text-sm text-soft">What&apos;s the day?</span>
              <input name="label" maxLength={60} autoComplete="off" placeholder="The day we met" className={INPUT} />
            </label>
          )}
          <div className="flex items-center justify-end gap-4">
            {problem && (
              <p role="alert" className="text-sm text-wine">
                {problem}
              </p>
            )}
            <button type="submit" disabled={saving} className={PRIMARY}>
              {saving ? "Saving…" : "Remember it"}
            </button>
          </div>
        </form>
      </Dialog>
    </>
  );
}

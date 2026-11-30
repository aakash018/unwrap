// The RSVP, on the invitation itself: the gold "RSVP" button at the end of
// "Things to know" opens this over the page (founder, 27 Nov 2026).
//
// Plain and clean (founder: "it doesn't have to be fancy, with fancy fonts"):
// one simple font, the invitation's colours (deep night blue, soft gold,
// ivory). Your name, Coming / Can't come, then how many of you for each
// ceremony, meals veg / non-veg (they follow the number of people), and a
// phone and a note, both optional.
//
// Sent through RsvpContext (rsvp.js) to the database, where the couple sees it
// (Home, and the Replies page). The guest's phone keeps the reply, so coming
// back shows the thank-you and lets them change it. In a preview there's
// nowhere to send it: it says so instead.

import { useContext, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CeremoniesContext, RsvpContext, keepSent, readSent } from './rsvp';

const MOST = 10; // people a reply can bring (the database allows 10 on the open link)

const LABEL = 'mb-2 block text-[13px] font-medium text-[#F7E9D2]/70';
const FIELD =
  'h-12 w-full rounded-xl border border-white/10 bg-white/[0.06] px-4 text-[16px] text-[#F7E9D2] outline-none placeholder:text-[#F7E9D2]/35 focus:border-[#E8C27A]/70 focus:bg-white/[0.09]';

// − 2 + : how many
function Count({ value, onChange, max, label }) {
  const step =
    'grid size-9 place-items-center rounded-full bg-white/[0.08] text-[18px] leading-none text-[#F7E9D2] transition-colors hover:bg-white/[0.14] disabled:opacity-30 disabled:hover:bg-white/[0.08]';
  return (
    <div className="flex shrink-0 items-center gap-1" role="group" aria-label={label}>
      <button type="button" className={step} onClick={() => onChange(value - 1)} disabled={value <= 0} aria-label={`Fewer: ${label}`}>
        −
      </button>
      <span className={`w-8 text-center text-[16px] font-semibold tabular-nums ${value ? 'text-[#F7E9D2]' : 'text-[#F7E9D2]/40'}`} aria-live="polite">
        {value}
      </span>
      <button type="button" className={step} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={`More: ${label}`}>
        +
      </button>
    </div>
  );
}

const blank = (ceremonies) => ({ name: '', phone: '', note: '', veg: 1, nonVeg: 0, counts: Object.fromEntries(ceremonies.map((c) => [c.id, 1])) });

export default function RsvpForm({ onClose }) {
  const ceremonies = useContext(CeremoniesContext);
  const rsvp = useContext(RsvpContext);
  const sent = rsvp ? readSent(rsvp.slug) : null;
  const [step, setStep] = useState(sent ? 'sent' : 'writing'); // 'writing' → 'sending' → 'sent'
  const [reply, setReply] = useState(() => sent?.reply ?? blank(ceremonies));
  const [problem, setProblem] = useState('');

  // Escape closes it
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const set = (part) => setReply((r) => ({ ...r, ...part }));
  const most = Math.max(0, ...ceremonies.map((c) => reply.counts[c.id] ?? 0));
  const coming = most > 0;

  // meals follow the biggest count: never more meals than people, and while
  // there's a meal for everyone, a new person gets one too (veg, to start with)
  const setCount = (id, n) =>
    setReply((r) => {
      const before = Math.max(0, ...Object.values(r.counts));
      const counts = { ...r.counts, [id]: Math.max(0, Math.min(MOST, n)) };
      const top = Math.max(0, ...Object.values(counts));
      if (top > before && r.veg + r.nonVeg >= before) return { ...r, counts, veg: r.veg + (top - before) };
      const nonVeg = Math.min(r.nonVeg, top);
      return { ...r, counts, nonVeg, veg: Math.min(r.veg, top - nonVeg) };
    });

  // one more of a kind of meal, when there's one for everyone already, swaps one of the other kind
  const setMeals = (n, kind) =>
    setReply((r) => {
      const other = kind === 'veg' ? 'nonVeg' : 'veg';
      const value = Math.max(0, Math.min(most, n));
      return { ...r, [kind]: value, [other]: Math.min(r[other], most - value) };
    });

  // Coming (one of you to everything, to start with) or Can't come (none)
  const answer = (yes) =>
    setReply((r) =>
      yes ? { ...r, counts: Object.fromEntries(ceremonies.map((c) => [c.id, 1])), veg: 1, nonVeg: 0 } : { ...r, counts: Object.fromEntries(ceremonies.map((c) => [c.id, 0])), veg: 0, nonVeg: 0 },
    );

  const send = async (e) => {
    e.preventDefault();
    if (!reply.name.trim()) return setProblem('Please add your name.');
    if (coming && reply.veg + reply.nonVeg === 0) return setProblem('How many veg and non-veg meals?');
    if (!rsvp) return setProblem('This is a preview. Replies are collected once the invitation is published.');
    setProblem('');
    setStep('sending');
    const answers = ceremonies.map((c) => ({ event: c.id, coming: (reply.counts[c.id] ?? 0) > 0, count: reply.counts[c.id] ?? 0 }));
    const done = await rsvp
      .send({ name: reply.name.trim(), phone: reply.phone.trim(), note: reply.note.trim(), veg: coming ? reply.veg : 0, nonVeg: coming ? reply.nonVeg : 0, answers, editKey: sent?.editKey })
      .catch(() => ({ ok: false, problem: "That didn't go through. Check your connection and try again." }));
    if (!done.ok) {
      setProblem(done.problem);
      setStep('writing');
      return;
    }
    keepSent(rsvp.slug, { editKey: done.editKey, reply });
    setStep('sent');
  };

  const choice = (on) => `h-10 rounded-[10px] text-[15px] font-medium transition-colors ${on ? 'bg-[#E8C27A] text-[#1A1430]' : 'text-[#F7E9D2]/70 hover:text-[#F7E9D2]'}`;

  const sheet = (
    // (the sheet's taps and drags stay here: not lanterns, not page drags)
    <div
      data-no-drag
      className="fixed inset-0 z-[1000] flex items-end justify-center bg-[#04050E]/65 backdrop-blur-[3px] animate-fade sm:items-center sm:p-6"
      onPointerDown={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) onClose();
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="RSVP"
        className="relative max-h-[92dvh] w-full max-w-[420px] animate-unfold overflow-y-auto overscroll-contain rounded-t-[24px] border border-[#E8C27A]/20 bg-[#141838] px-6 pt-7 pb-7 font-sans text-[#F7E9D2] shadow-[0_-24px_60px_-20px_rgba(0,0,0,0.7)] sm:rounded-[24px]"
        style={{ backgroundImage: 'radial-gradient(100% 40% at 50% 0%, rgba(232,181,74,0.10), transparent 70%)' }}
      >
        <button type="button" onClick={onClose} aria-label="Close" className="absolute top-4 right-4 grid size-10 place-items-center rounded-full text-[#F7E9D2]/60 hover:bg-white/10 hover:text-[#F7E9D2]">
          <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden>
            <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>

        {step === 'sent' ? (
          <Sent reply={reply} ceremonies={ceremonies} onChange={() => setStep('writing')} onClose={onClose} />
        ) : (
          <form onSubmit={send} noValidate>
            <h2 className="text-[22px] font-semibold tracking-[-0.01em]">RSVP</h2>
            <p className="mt-1 text-[14px] text-[#F7E9D2]/60">Let the couple know if you can make it.</p>

            <label className="mt-6 block">
              <span className={LABEL}>Your name</span>
              <input className={FIELD} value={reply.name} onChange={(e) => set({ name: e.target.value })} maxLength={80} placeholder="Ram & Sita Sharma" autoComplete="name" />
            </label>

            <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-white/[0.06] p-1" role="radiogroup" aria-label="Will you come?">
              <button type="button" role="radio" aria-checked={coming} onClick={() => answer(true)} className={choice(coming)}>
                Coming
              </button>
              <button type="button" role="radio" aria-checked={!coming} onClick={() => answer(false)} className={choice(!coming)}>
                Can&apos;t come
              </button>
            </div>

            {coming && ceremonies.length > 0 && (
              <fieldset className="mt-6 min-w-0">
                <legend className={LABEL}>How many of you, at each</legend>
                <ul className="divide-y divide-white/[0.07] rounded-xl border border-white/10 bg-white/[0.03]">
                  {ceremonies.map((c) => {
                    const n = reply.counts[c.id] ?? 0;
                    return (
                      <li key={c.id} className="flex items-center justify-between gap-3 px-4 py-3">
                        <span className={`min-w-0 ${n ? '' : 'opacity-50'}`}>
                          <span className="block text-[15px] leading-snug font-medium">{c.name}</span>
                          <span className="block text-[12px] text-[#F7E9D2]/55">{n ? c.when : 'Not coming'}</span>
                        </span>
                        <Count value={n} max={MOST} label={c.name} onChange={(v) => setCount(c.id, v)} />
                      </li>
                    );
                  })}
                </ul>
              </fieldset>
            )}

            {coming && (
              <fieldset className="mt-6 min-w-0">
                <legend className={LABEL}>Meals</legend>
                <div className="divide-y divide-white/[0.07] rounded-xl border border-white/10 bg-white/[0.03]">
                  <div className="flex items-center justify-between gap-3 px-4 py-3">
                    <span className="text-[15px] font-medium">Veg</span>
                    <Count value={reply.veg} max={most} label="Veg meals" onChange={(v) => setMeals(v, 'veg')} />
                  </div>
                  <div className="flex items-center justify-between gap-3 px-4 py-3">
                    <span className="text-[15px] font-medium">Non-veg</span>
                    <Count value={reply.nonVeg} max={most} label="Non-veg meals" onChange={(v) => setMeals(v, 'nonVeg')} />
                  </div>
                </div>
              </fieldset>
            )}

            <label className="mt-6 block">
              <span className={LABEL}>
                Phone <span className="font-normal text-[#F7E9D2]/45">(optional)</span>
              </span>
              <input className={FIELD} value={reply.phone} onChange={(e) => set({ phone: e.target.value })} maxLength={30} inputMode="tel" autoComplete="tel" placeholder="98…" />
            </label>
            <label className="mt-5 block">
              <span className={LABEL}>
                A note for the couple <span className="font-normal text-[#F7E9D2]/45">(optional)</span>
              </span>
              <textarea className={`${FIELD} h-auto resize-none py-3`} rows={2} value={reply.note} onChange={(e) => set({ note: e.target.value })} maxLength={500} placeholder="Your wishes…" />
            </label>

            {problem && (
              <p role="alert" className="mt-4 text-[14px] text-[#F2B3A8]">
                {problem}
              </p>
            )}
            <button
              type="submit"
              disabled={step === 'sending'}
              className="mt-6 h-12 w-full rounded-full bg-gradient-to-b from-[#F3D79C] to-[#C99A4B] text-[15px] font-semibold text-[#2A0A10] shadow-[0_12px_30px_-12px_rgba(232,181,74,0.6)] transition-transform active:scale-[0.98] disabled:opacity-60"
            >
              {step === 'sending' ? 'Sending…' : sent ? 'Update my reply' : 'Send reply'}
            </button>
          </form>
        )}
      </div>
    </div>
  );

  return createPortal(sheet, document.body);
}

function Sent({ reply, ceremonies, onChange, onClose }) {
  const going = ceremonies.filter((c) => (reply.counts[c.id] ?? 0) > 0);
  return (
    <div className="pt-2 text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-full bg-[#E8C27A]/15 text-[#E8C27A]" aria-hidden>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4.5 10.5l3.5 3.5 7.5-8" />
        </svg>
      </span>
      <h2 className="mt-4 text-[22px] font-semibold tracking-[-0.01em]">Thank you, {reply.name.trim()}</h2>
      <p className="mx-auto mt-1 max-w-[32ch] text-[14px] text-[#F7E9D2]/60">
        {going.length ? 'Your reply has reached the couple. See you there!' : 'Your reply has reached the couple. You’ll be missed.'}
      </p>
      {going.length > 0 && (
        <ul className="mt-6 divide-y divide-white/[0.07] rounded-xl border border-white/10 bg-white/[0.03] text-left">
          {going.map((c) => (
            <li key={c.id} className="flex justify-between gap-4 px-4 py-3 text-[15px]">
              <span className="font-medium">{c.name}</span>
              <span className="text-[#F7E9D2]/70 tabular-nums">
                {reply.counts[c.id]} {reply.counts[c.id] === 1 ? 'person' : 'people'}
              </span>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-6 grid gap-2">
        <button type="button" onClick={onChange} className="h-12 rounded-full border border-[#E8C27A]/50 text-[15px] font-medium text-[#E8C27A] hover:bg-[#E8C27A]/10">
          Change my reply
        </button>
        <button type="button" onClick={onClose} className="h-11 text-[14px] text-[#F7E9D2]/60 hover:text-[#F7E9D2]">
          Back to the invitation
        </button>
      </div>
    </div>
  );
}

// The little "Until 1 Jan" ornament on a seasonal theme in the editor's
// Themes (ThemePicker.jsx; founder, 5 Dec 2026: "a limited tag here too"):
// the same cream gift tag on a gold thread as on Home (components/home/
// limited/SeasonOrnament.tsx), with holly at Christmas, swinging in a breeze
// (`season-tag-sway`, index.css). Hangs from the top of whatever it's in.
import { untilOf } from '../../page/seasons';

export default function SeasonTag({ season }) {
  const until = untilOf({ season });
  if (!until) return null;
  const holly = season === 'christmas';
  return (
    <span aria-hidden className="pointer-events-none absolute -top-px right-1 z-10 block origin-top-right scale-[0.56]">
      <span className="season-tag-sway block">
        <svg width="86" height="62" viewBox="0 0 86 62" className="overflow-visible drop-shadow-[0_6px_8px_rgba(40,6,12,0.35)]">
          <path d="M43 0v15" stroke="#E2B95A" strokeWidth="1" />
          <circle cx="43" cy="18" r="2.6" fill="none" stroke="#E2B95A" strokeWidth="1.2" />
          <rect x="6" y="21" width="74" height="30" rx="5" fill="#FBF5E8" stroke="#D9AE5C" strokeWidth="1" />
          <rect x="9" y="24" width="68" height="24" rx="3.5" fill="none" stroke="#D9AE5C" strokeOpacity="0.45" strokeWidth="0.6" />
          <text x="43" y="40.5" textAnchor="middle" fontSize="11.5" fontWeight="600" letterSpacing="0.2" fill="#8A1622" fontFamily="system-ui, sans-serif">
            {until}
          </text>
          {holly && (
            <g>
              <path d="M10 25c4-5 10-6 15-3-2 1-2 3-1 4-3 0-4 2-4 4-3-2-6-2-10-5z" fill="#2F6B4F" />
              <path d="M10 25c-1-6 2-11 8-13-1 2 0 3 1 4-2 1-2 3-1 5-3 0-6 1-8 4z" fill="#1F5A3F" />
              <circle cx="11" cy="24" r="2.4" fill="#C8262E" />
              <circle cx="14.6" cy="23" r="2.1" fill="#B01E27" />
              <circle cx="12.6" cy="20.4" r="1.9" fill="#D8343C" />
              <circle cx="11.4" cy="23.2" r="0.7" fill="#fff" fillOpacity="0.7" />
            </g>
          )}
        </svg>
      </span>
    </span>
  );
}

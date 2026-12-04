// seasons — themes and ready-made gifts that can only be started for a while
// each year (founder, 3 Dec 2026: "a limited time exclusive Christmas theme").
// A theme or ready-made with `season: 'christmas'` shows in New gift, on Home
// and in the editor's Themes only inside its window, first in the list, with
// a quiet "Until 1 Jan"; it comes back by itself the next year. A gift made on
// it keeps working for ever: only starting a new one is limited.
//
// Windows are in Nepal's time, from one day to another, both counted (`to`
// may be in the next year: Christmas runs into January).

export const SEASONS = {
  christmas: { from: [12, 1], to: [1, 1], until: 'Until 1 Jan' },
};

// Today's [month, day, year] in Nepal, at `now` (ms).
function nepalDay(now) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kathmandu', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(now);
  const get = (type) => Number(parts.find((part) => part.type === type).value);
  return [get('month'), get('day'), get('year')];
}

const order = ([month, day]) => month * 100 + day;

// Is this season on at `now`? (An unknown season never is.)
export function inSeason(id, now = Date.now()) {
  const season = SEASONS[id];
  if (!season) return false;
  const today = order(nepalDay(now));
  const [from, to] = [order(season.from), order(season.to)];
  return from <= to ? today >= from && today <= to : today >= from || today <= to;
}

// Things that can be started now (no season, or theirs is on), in-season ones
// first. `keep`: an id to keep whatever the date (the one already chosen).
export function startableNow(list, now = Date.now(), keep = null) {
  const open = list.filter((one) => !one.season || inSeason(one.season, now) || one.id === keep);
  return [...open.filter((one) => one.season), ...open.filter((one) => !one.season)];
}

// "Until 1 Jan", for something seasonal; '' otherwise.
export const untilOf = (one) => (one?.season ? (SEASONS[one.season]?.until ?? '') : '');

// How many days of the season are left, today counted (1 on its last day);
// 0 when it isn't on. (Home's banner: "29 days left".)
export function daysLeft(id, now = Date.now()) {
  if (!inSeason(id, now)) return 0;
  const [month, day, year] = nepalDay(now);
  const [toMonth, toDay] = SEASONS[id].to;
  const toYear = order([toMonth, toDay]) < order([month, day]) ? year + 1 : year;
  return Math.round((Date.UTC(toYear, toMonth - 1, toDay) - Date.UTC(year, month - 1, day)) / 86400000) + 1;
}

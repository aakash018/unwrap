// Seasonal themes and ready-made gifts (seasons.js): only startable in their window.

import assert from "node:assert/strict";
import test from "node:test";
import { daysLeft, inSeason, startableNow, untilOf } from "./seasons.js";

// noon in Nepal on that day (UTC+5:45)
const nepal = (date: string) => Date.parse(`${date}T06:15:00Z`);

test("Christmas is on from 1 December to 1 January, in Nepal's time", () => {
  assert.equal(inSeason("christmas", nepal("2026-11-30")), false);
  assert.equal(inSeason("christmas", nepal("2026-12-01")), true);
  assert.equal(inSeason("christmas", nepal("2026-12-25")), true);
  assert.equal(inSeason("christmas", nepal("2027-01-01")), true);
  assert.equal(inSeason("christmas", nepal("2027-01-02")), false);
  assert.equal(inSeason("christmas", nepal("2027-07-15")), false);
  // 23:00 on 30 Nov in London is already 1 Dec in Kathmandu
  assert.equal(inSeason("christmas", Date.parse("2026-11-30T23:00:00Z")), true);
  assert.equal(inSeason("halloween", nepal("2026-12-25")), false);
});

test("out of season, it can't be started, unless it's the one already chosen", () => {
  const list = [{ id: "love" }, { id: "xmas", season: "christmas" }, { id: "plain" }];
  assert.deepEqual(startableNow(list, nepal("2026-12-10")).map((one) => one.id), ["xmas", "love", "plain"], "in season: first");
  assert.deepEqual(startableNow(list, nepal("2027-03-10")).map((one) => one.id), ["love", "plain"]);
  assert.deepEqual(startableNow(list, nepal("2027-03-10"), "xmas").map((one) => one.id), ["xmas", "love", "plain"]);
  assert.equal(untilOf(list[1]), "Until 1 Jan");
  assert.equal(untilOf(list[0]), "");
});

test("days left in a season, today counted", () => {
  assert.equal(daysLeft("christmas", nepal("2026-12-04")), 29);
  assert.equal(daysLeft("christmas", nepal("2026-12-31")), 2);
  assert.equal(daysLeft("christmas", nepal("2027-01-01")), 1);
  assert.equal(daysLeft("christmas", nepal("2027-01-02")), 0);
  assert.equal(daysLeft("christmas", nepal("2027-06-01")), 0);
});

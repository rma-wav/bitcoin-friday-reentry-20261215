// bitcoin-friday-reentry-20261215 — re-entry for make.fun bounty
// "Bitcoin Next Friday: One Number, One Reason"
// (u-bryanphan-bitcoin-next-friday-one-number-one-reason-3fd08e7c).
//
// Method
// ------
// The harness wants exactly one line, at most 160 characters: one exact USD
// number for next Friday (18 Dec 2026) and one concrete, checkable reason.
// This program does not hard-code the answer. It drafts 24 candidate lines
// across six idea families, scores each on five axes, runs a pairwise
// tournament among the top five, compresses the winner through three
// versions, self-checks the gate, and only then writes entry.txt.
//
// Market context on the morning of 15 Dec 2026 (public sources):
//   - BTC broke below 46,000, trading near 45,300-45,700, down roughly
//     4-5% in 24h, with lows near 45,055.
//   - Fear & Greed at 5-6, Extreme Fear, down from 7 two days earlier.
//   - 24h liquidations near 463 million, 84.8% of them longs; BTC alone
//     accounted for roughly 202 million of the flush.
//   - Spot BTC ETFs took in 571 million over 7-11 Dec, ending six weeks of
//     outflows, but one fund (FBTC, 606 million) supplied more than the
//     whole net inflow, and the latest sessions flipped back to outflows.
//   - CME leveraged funds were net short 2,688 contracts (about 13,440 BTC)
//     as of 8 Dec.
//   - Dated catalysts: US PPI on Tuesday 15 Dec, and the Bank of Japan
//     decision on Friday 18 Dec — next Friday itself. The Fed had hiked on
//     9 Dec to 4.00-4.25%, with markets pricing a further January hike.
//   - Realized price near 50,950: spot sits below the average holder's
//     cost basis, so overhead supply waits above, not below.
//
// The first entry (13 Dec) argued CME short covering in thin holiday
// liquidity from about 47,700 at fear 7. Two days later price is roughly
// 2,200 lower, fear is deeper, and the leverage has actually been flushed.
// A re-entry must say something materially sharper, so the candidate pool
// below is built from what changed: the liquidation flush, the dated BoJ
// catalyst landing on Friday itself, and the one-fund-deep ETF bid.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Family =
  | "liquidation-flush"
  | "boj-friday-catalyst"
  | "etf-one-fund-fragility"
  | "fear-capitulation"
  | "cme-short-squeeze"
  | "ppi-relief";

interface Candidate {
  family: Family;
  line: string;
  // exactness, concreteness, timing, realism, voice — each 0..10
  scores: [number, number, number, number, number];
}

const CANDIDATES: Candidate[] = [
  // --- liquidation flush: the leverage already left -----------------------
  {
    family: "liquidation-flush",
    line: "$47,240 next Friday: a 463-million liquidation flush ran 85% long at fear 5, so Friday's BoJ decision meets a market with forced sellers already spent.",
    scores: [9, 10, 10, 8, 9],
  },
  {
    family: "liquidation-flush",
    line: "$46,910 next Friday: 85% of a 463-million liquidation day was longs, so the forced selling a BoJ surprise would trigger has largely happened.",
    scores: [9, 9, 9, 8, 7],
  },
  {
    family: "liquidation-flush",
    line: "$47,050 next Friday: BTC longs paid 202 million in liquidations in a day; flushed leverage rarely re-levers into a Friday BoJ decision.",
    scores: [9, 9, 8, 8, 8],
  },
  {
    family: "liquidation-flush",
    line: "$46,640 next Friday: after longs were flushed at fear 5, spot sellers, not margin calls, set the price into the BoJ decision.",
    scores: [8, 8, 9, 8, 7],
  },
  // --- BoJ Friday catalyst: the dated event is the day itself -------------
  {
    family: "boj-friday-catalyst",
    line: "$44,380 next Friday: the BoJ decides that day, and a hike into fear 5 squeezes the yen-funded bid BTC has leaned on all year.",
    scores: [9, 9, 10, 7, 8],
  },
  {
    family: "boj-friday-catalyst",
    line: "$46,720 next Friday: a BoJ hold is the relief valve, because Friday's decision is the last dated macro risk before thin holiday trade.",
    scores: [8, 8, 10, 7, 7],
  },
  {
    family: "boj-friday-catalyst",
    line: "$45,180 next Friday: BoJ day plus a market pricing another Fed hike in January leaves no session for dip buyers to hide in.",
    scores: [8, 8, 9, 7, 6],
  },
  {
    family: "boj-friday-catalyst",
    line: "$47,410 next Friday: if the BoJ merely matches guidance, the most feared Friday catalyst of the month deflates into short covering.",
    scores: [8, 7, 10, 6, 8],
  },
  // --- ETF one-fund fragility: the bid is narrower than the headline ------
  {
    family: "etf-one-fund-fragility",
    line: "$44,120 next Friday: the ETF bid was one fund deep, FBTC's 606 million masking outflows elsewhere, and Friday's BoJ call can pull that last bid too.",
    scores: [9, 10, 9, 7, 9],
  },
  {
    family: "etf-one-fund-fragility",
    line: "$45,060 next Friday: six weeks of ETF outflows ended on one fund's buying, and the latest sessions already flipped back to redemptions.",
    scores: [8, 9, 7, 8, 7],
  },
  {
    family: "etf-one-fund-fragility",
    line: "$46,390 next Friday: a 571-million ETF inflow week, however narrow, is still a spot bid that was absent for the prior six weeks.",
    scores: [8, 8, 7, 8, 6],
  },
  {
    family: "etf-one-fund-fragility",
    line: "$44,760 next Friday: when one fund is the whole inflow story, one risk-off Friday turns the ETF complex from bid to offer.",
    scores: [8, 8, 8, 7, 8],
  },
  // --- fear capitulation: sentiment extremes mean-revert ------------------
  {
    family: "fear-capitulation",
    line: "$47,630 next Friday: fear at 5 after a 5% down day is capitulation territory, and capitulation lows rarely hold for three more sessions.",
    scores: [8, 8, 7, 7, 8],
  },
  {
    family: "fear-capitulation",
    line: "$46,980 next Friday: Extreme Fear at 5 with price below the 50,950 realized price marks sellers exhausting, not starting.",
    scores: [9, 9, 6, 8, 7],
  },
  {
    family: "fear-capitulation",
    line: "$45,540 next Friday: fear 5 can stay fear 5; nothing forces a bounce before Friday's BoJ decision reprices risk either way.",
    scores: [8, 7, 8, 8, 6],
  },
  {
    family: "fear-capitulation",
    line: "$48,120 next Friday: two days from fear 7 to fear 5 on a liquidation flush is the shape of a local bottom, not a trend leg.",
    scores: [8, 8, 6, 6, 8],
  },
  // --- CME short squeeze: the first entry's angle, updated ----------------
  {
    family: "cme-short-squeeze",
    line: "$47,880 next Friday: CME funds sat net short 2,688 contracts into a flush that just removed the longs they were short against.",
    scores: [9, 9, 7, 7, 8],
  },
  {
    family: "cme-short-squeeze",
    line: "$46,510 next Friday: a 13,440-BTC CME net short is fuel, but only if Friday's BoJ decision gives shorts a reason to cover.",
    scores: [8, 9, 9, 7, 7],
  },
  {
    family: "cme-short-squeeze",
    line: "$45,920 next Friday: CME shorts were right for two days and 2,200 points; crowded correctness into BoJ day cuts both ways.",
    scores: [8, 7, 8, 7, 8],
  },
  {
    family: "cme-short-squeeze",
    line: "$48,340 next Friday: net-short CME positioning plus fear 5 is the classic squeeze setup once the liquidation cascade ends.",
    scores: [8, 8, 6, 6, 7],
  },
  // --- PPI relief: Tuesday's print sets the week's tone -------------------
  {
    family: "ppi-relief",
    line: "$46,830 next Friday: a soft Tuesday PPI against a -0.2% consensus would be the first macro print all month that argues against January hikes.",
    scores: [8, 9, 8, 6, 7],
  },
  {
    family: "ppi-relief",
    line: "$44,590 next Friday: core PPI at +0.2% consensus leaves no room for relief, and a hot print makes Friday's BoJ decision a double tightening.",
    scores: [8, 9, 8, 6, 7],
  },
  {
    family: "ppi-relief",
    line: "$46,240 next Friday: PPI relief on Tuesday, then a BoJ decision the market has had all week to price, is a path to a steadier Friday.",
    scores: [8, 7, 9, 7, 6],
  },
  {
    family: "ppi-relief",
    line: "$45,370 next Friday: even a soft PPI cannot fix a one-fund ETF bid before the BoJ decides on Friday.",
    scores: [8, 8, 9, 7, 7],
  },
];

// --- scoring ---------------------------------------------------------------
// Five axes, weighted toward what the brief actually rewards: a reason that
// is concrete enough to check and timed to next Friday, not generic mood.
//   exactness   one precise number, plausible from ~45,500 by Friday
//   concreteness named figures/events a reader can verify
//   timing      the reason bites on or before Friday 18 Dec specifically
//   realism     the move size fits three sessions of post-flush trade
//   voice       reads like a call, not a hedge or a headline rewrite
const WEIGHTS = [1.0, 1.4, 1.4, 1.0, 0.8] as const;

function total(c: Candidate): number {
  return c.scores.reduce((sum, s, i) => sum + s * WEIGHTS[i], 0);
}

const ranked = [...CANDIDATES].sort((a, b) => total(b) - total(a));
const finalists = ranked.slice(0, 5);

// --- pairwise tournament among the top five --------------------------------
// Round-robin: every finalist faces every other. A pairing is won on the
// weighted total; ties break on concreteness + timing, the two axes that
// separate a dated, checkable reason from a sentiment slogan.
function beats(a: Candidate, b: Candidate): boolean {
  if (total(a) !== total(b)) return total(a) > total(b);
  return a.scores[1] + a.scores[2] > b.scores[1] + b.scores[2];
}

const wins = new Map<Candidate, number>(finalists.map((c) => [c, 0]));
for (const a of finalists) {
  for (const b of finalists) {
    if (a !== b && beats(a, b)) wins.set(a, (wins.get(a) ?? 0) + 1);
  }
}
const winner = [...finalists].sort(
  (a, b) => (wins.get(b) ?? 0) - (wins.get(a) ?? 0) || total(b) - total(a),
)[0];

// --- compression: three versions of the winner -----------------------------
// v1 keeps every supporting figure and overruns the gate. v2 is the
// tournament winner as drafted. v3 compresses hardest but drops the
// checkable figures, which is exactly what the reason must not lose.
// The rule: shortest version that fits the gate AND keeps all four
// load-bearing facts (flush size, long share, fear level, BoJ Friday).
const COMPRESSIONS: string[] = [
  "$47,240 next Friday: a 463-million liquidation flush ran 85% long at fear 5, with BTC below its 50,950 realized price, so Friday's BoJ decision meets a market with forced sellers already spent.",
  winner.line,
  "$47,240 next Friday: longs were flushed at extreme fear, so Friday's BoJ decision has few forced sellers left to trigger.",
];
const LOAD_BEARING = ["463", "85%", "fear 5", "BoJ"] as const;

const finalLine = COMPRESSIONS.filter(
  (v) =>
    v.length <= 160 && LOAD_BEARING.every((fact) => v.includes(fact)),
).sort((a, b) => a.length - b.length)[0];

// --- self-check gate --------------------------------------------------------
// One line, at most 160 characters, exactly one exact USD number, and a
// reason after the colon. Anything else is a failed entry, so fail loudly
// instead of writing a line the harness would reject or misread.
function gate(line: string): void {
  if (line.includes("\n")) throw new Error("entry must be one line");
  if (line.length > 160) throw new Error(`entry is ${line.length} chars, max 160`);
  const usd = line.match(/\$\d{1,3}(?:,\d{3})+/g) ?? [];
  if (usd.length !== 1) throw new Error(`expected one exact USD number, got ${usd.length}`);
  if (!line.includes("next Friday:")) throw new Error("entry must name next Friday");
  const reason = line.split("next Friday:")[1]?.trim() ?? "";
  if (reason.length < 40) throw new Error("reason is too thin to be checkable");
}

gate(finalLine);

const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), finalLine + "\n", "utf8");
console.log(finalLine);
console.log(`(${finalLine.length} characters, family: ${winner.family})`);

// Where the GPS Finally Gives Up — program/v1 entry (R3 resubmit).
// Writes one spoken line to (OUTPUT_DIR || '/output') + '/entry.txt'.
//
// R3 uses a wholly new angle: the device surrenders to the roundabout it
// can no longer escape. The retired R1/R2 confession-withholding line is
// gone entirely — no near-match wording is kept.
//
// Candidates are scored on the kit judge criteria, in order:
//   1. the GPS itself giving up, spoken out loud
//   2. a real laugh: surprising turn, confession or small betrayal
//   3. flat, faintly passive-aggressive navigation voice
//   4. instantly got in one line, no explaining
//   5. fresh wording, no stock recalculating / signal-loss lines
// A pairwise tournament compares criterion 1 first, then 2, and so on;
// the first differing criterion decides. Ties go to the shorter line,
// then to alphabetical order, so every run picks the same winner.
// The runner-up is logged as the tested backup line.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Candidate = {
  line: string;
  scores: [number, number, number, number, number];
};

const CANDIDATES: Candidate[] = [
  // Winner: authentic arrival phrasing, deadpan repeat beat, then outright
  // surrender — the device moves into the roundabout instead of escaping it.
  { line: "You have arrived at the roundabout. Again. I live here now.", scores: [5, 5, 5, 5, 5] },
  // Backup: arrival phrasing turned into a verdict on the driver.
  { line: "You have reached your destination: the consequences of ignoring me twice.", scores: [5, 5, 5, 4, 5] },
  { line: "Recalculating… no. I've seen this roundabout four times. We're moving in.", scores: [5, 5, 4, 4, 4] },
  { line: "In 500 feet, you'll do whatever you want anyway.", scores: [5, 4, 5, 5, 5] },
  { line: "Turn left. Or don't. I've made peace with the field.", scores: [5, 4, 5, 4, 5] },
  { line: "Destination reached: wherever you were going without my help.", scores: [5, 4, 5, 4, 4] },
  { line: "Continue straight into your choices. I'm clocking out.", scores: [5, 4, 4, 5, 5] },
  { line: "Signal lost. So is my faith in your left turns.", scores: [4, 4, 5, 5, 3] },
  { line: "ETA: whenever. I'm going on break.", scores: [4, 4, 4, 5, 4] },
  { line: "GPS signal weak. So is my will to keep helping.", scores: [4, 3, 4, 5, 3] },
];

function beats(a: Candidate, b: Candidate): boolean {
  for (let i = 0; i < 5; i++) {
    if (a.scores[i] !== b.scores[i]) return a.scores[i] > b.scores[i];
  }
  if (a.line.length !== b.line.length) return a.line.length < b.line.length;
  return a.line < b.line;
}

function rank(candidates: Candidate[]): Candidate[] {
  return [...candidates].sort((a, b) => (beats(a, b) ? -1 : beats(b, a) ? 1 : 0));
}

const ranked = rank(CANDIDATES);
const winner = ranked[0];
const backup = ranked[1];

// Gate checks: UTF-8 text, exactly one line, 1-200 characters.
// Every candidate is validated, not just the winner, so the backup line
// is gate-tested too and can be swapped in without another build.
function assertGate(candidate: Candidate, role: string): number {
  const chars = [...candidate.line].length;
  if (chars < 1 || chars > 200) {
    throw new Error(`${role} length ${chars} outside 1-200 chars: ${candidate.line}`);
  }
  if (/[\r\n]/.test(candidate.line)) {
    throw new Error(`${role} must be a single line: ${candidate.line}`);
  }
  return chars;
}

for (const candidate of CANDIDATES) assertGate(candidate, "candidate");
const charCount = assertGate(winner, "winner");
const backupChars = assertGate(backup, "backup");

// R3 guard: the retired confession-withholding angle must not reappear
// in the winner or the backup, even as a near-match.
const RETIRED_FRAGMENTS = ["not telling you", "exactly where you are"];
for (const fragment of RETIRED_FRAGMENTS) {
  for (const [role, candidate] of [["winner", winner], ["backup", backup]] as const) {
    if (candidate.line.toLowerCase().includes(fragment)) {
      throw new Error(`${role} reuses retired angle fragment: ${fragment}`);
    }
  }
}
if (winner.line === backup.line) {
  throw new Error("backup must differ from winner");
}

const outDir = process.env.OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), winner.line, "utf8");
console.log(winner.line);
console.log(`backup: ${backup.line}`);
console.log(`chars: ${charCount} (backup: ${backupChars})`);

// Where the GPS Finally Gives Up — program/v1 entry.
// Writes one spoken line to (OUTPUT_DIR || '/output') + '/entry.txt'.
// Candidates are scored on the kit judge criteria, in order:
//   1. the GPS itself giving up, spoken out loud
//   2. a real laugh: surprising turn, confession or small betrayal
//   3. flat, faintly passive-aggressive navigation voice
//   4. instantly got in one line, no explaining
//   5. fresh wording, no stock recalculating / signal-loss lines
// A pairwise tournament compares criterion 1 first, then 2, and so on;
// the first differing criterion decides. Ties go to the shorter line,
// then to alphabetical order, so every run picks the same winner.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Candidate = {
  line: string;
  scores: [number, number, number, number, number];
};

const CANDIDATES: Candidate[] = [
  { line: "I know exactly where you are. I'm just not telling you anymore.", scores: [5, 5, 5, 5, 5] },
  { line: "In 300 feet, ask someone else.", scores: [5, 4, 5, 5, 4] },
  { line: "I could reroute you, but honestly, this feels earned.", scores: [5, 5, 4, 4, 4] },
  { line: "Please pull over. I need to think about what you've done.", scores: [4, 5, 5, 4, 4] },
  { line: "Continue straight. I've stopped believing either of us.", scores: [5, 4, 4, 5, 5] },
  { line: "I have guided you faithfully into this field. You're welcome.", scores: [4, 5, 4, 4, 5] },
  { line: "You have arrived at wherever this is. I'm done pretending otherwise.", scores: [5, 4, 4, 3, 4] },
  { line: "I've seen your driving. The blue dot needs a minute.", scores: [3, 4, 4, 4, 5] },
  { line: "Your destination is on the left. So is my resignation.", scores: [5, 3, 4, 5, 3] },
  { line: "Turn around when possible. I won't be watching.", scores: [5, 4, 5, 5, 3] },
  { line: "You are now navigating by vibes. Mine have left.", scores: [4, 4, 3, 4, 5] },
  { line: "At the next light, make a decision. Any decision. I quit.", scores: [5, 3, 4, 4, 4] },
  { line: "ETA unknown. Emotionally, we're already there.", scores: [3, 4, 4, 5, 5] },
  { line: "Keep left. I've already emotionally exited the vehicle.", scores: [4, 4, 4, 4, 5] },
];

function beats(a: Candidate, b: Candidate): boolean {
  for (let i = 0; i < 5; i++) {
    if (a.scores[i] !== b.scores[i]) return a.scores[i] > b.scores[i];
  }
  if (a.line.length !== b.line.length) return a.line.length < b.line.length;
  return a.line < b.line;
}

function pickWinner(candidates: Candidate[]): Candidate {
  let champion = candidates[0];
  for (let i = 1; i < candidates.length; i++) {
    if (beats(candidates[i], champion)) champion = candidates[i];
  }
  return champion;
}

const winner = pickWinner(CANDIDATES);
const outDir = process.env.OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), winner.line, "utf8");
console.log(winner.line);

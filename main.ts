// The Alarm Clock's Funniest Excuse — make.fun entry program.
//
// Writes the clock's one-line excuse to <output dir>/entry.txt.
// The gate: UTF-8 text, 1-100 characters, not only white space, a single
// line. This program validates the line against that gate before and after
// writing it, and refuses to leave a bad file behind.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The excuse, spoken by the clock itself. The owner sleep-mumbled an order
// and the clock — a diligent little employee — obeyed it literally.
const EXCUSE =
  "I rang at 7. You mumbled 'five more minutes' in your sleep, so I took it as a direct order.";

const MAX_CHARS = 100;

function fail(message: string): never {
  console.error(`entry: ${message}`);
  process.exit(1);
}

// The gate counts characters, so count Unicode code points, not UTF-16
// code units (an astral character is one character, not two).
function charCount(text: string): number {
  return [...text].length;
}

function validate(text: string): void {
  if (text.length === 0) fail("empty entry");
  if (text.trim().length === 0) fail("entry is only white space");
  if (text.includes("\n") || text.includes("\r")) {
    fail("entry must be a single line (no line breaks)");
  }
  const count = charCount(text);
  if (count > MAX_CHARS) {
    fail(`entry is ${count} characters, over the ${MAX_CHARS} cap`);
  }
}

function outputDir(): string {
  // The sandbox mounts the output directory at /output and names it in
  // MAKEFUN_OUTPUT_DIR; MAKEFUN_OUTPUT is accepted as a local alias.
  return (
    process.env.MAKEFUN_OUTPUT_DIR ?? process.env.MAKEFUN_OUTPUT ?? "/output"
  );
}

function main(): void {
  validate(EXCUSE);
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const file = join(dir, "entry.txt");
  // No trailing newline: the file is exactly the line, nothing else.
  writeFileSync(file, EXCUSE, "utf8");
  // Read it back and re-check what actually landed on disk, so a partial
  // write or encoding surprise fails loudly instead of shipping a bad file.
  const written = readFileSync(file, "utf8");
  validate(written);
  if (written !== EXCUSE) fail("written file does not match the excuse");
  console.log(`wrote ${file} (${charCount(EXCUSE)} characters)`);
}

main();

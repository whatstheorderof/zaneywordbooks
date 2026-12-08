import fs from "node:fs";
import {
  PUZZLES_PER_THEME,
  THEMES,
  generatePuzzle,
  puzzleCount,
  themeKeys,
  validatePuzzle,
} from "../data/search-engine.js";

const required = ["index.html", "styles.css", "app.js", "vercel.json", "data/search-engine.js"];
for (const file of required) {
  if (!fs.existsSync(file)) throw new Error(`Missing ${file}.`);
}

let checked = 0;
if (themeKeys().length < 320) throw new Error(`Expected at least 320 built-in topics, found ${themeKeys().length}.`);
for (const theme of themeKeys()) {
  if (THEMES[theme].words.length < 20) throw new Error(`${theme} needs a broader word bank.`);
  if (!THEMES[theme].words.some((word) => word.length >= 10 && word.length <= 14)) {
    throw new Error(`${theme} has no longer words.`);
  }
  for (let index = 0; index < PUZZLES_PER_THEME; index += 1) {
    const seed = `catalog-${theme}-${index}`;
    const puzzle = generatePuzzle({ mode: index % 11 === 0 ? "twist" : "daily", theme, seed });
    if (!validatePuzzle(puzzle)) {
      throw new Error(`Invalid puzzle: ${theme} ${index}`);
    }
    if (!puzzle.bonus) throw new Error(`Puzzle has no bonus word: ${theme} ${index}`);
    if (!puzzle.words.some((entry) => entry.word.length >= 10)) {
      throw new Error(`Puzzle has no longer word: ${theme} ${index}`);
    }
    checked += 1;
  }
}

if (checked !== puzzleCount()) {
  throw new Error(`Expected ${puzzleCount()} puzzles, checked ${checked}.`);
}

console.log(`OK: ${checked.toLocaleString()} finishable Zaney Search puzzles validated across ${themeKeys().length} topics, with bonus and longer-word coverage.`);

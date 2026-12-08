import {
  BOOK_TYPES,
  MAX_BOOK_PUZZLES,
  TRIM_SIZES,
  bookKeyFor,
  canonicalPuzzleSignature,
  createBookPlan,
  manifestForPlan,
  normalizeBookConfig,
  registryEntryForPlan,
  registryEntryFromManifest,
  upsertRegistryEntry,
  validateBookPlan,
} from "../data/book-engine.js";
import { KIDS_AGE_BANDS, KIDS_PROGRESS_LEVELS, PUZZLE_DIFFICULTIES, THEMES, generatePuzzle, kidsPuzzleProfile, themeKeys, validatePuzzle } from "../data/search-engine.js";
import { KIDS_TOPICS } from "../data/kids-topics.js";
import { KIDS_TOPIC_COLLECTION } from "../data/kids-topic-collection.js";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const first = createBookPlan({
  title: "QA Volume One",
  series: "Zaney QA Library",
  volume: 1,
  puzzleCount: 40,
});

assert(validateBookPlan(first).valid, "Volume one did not pass book validation.");
assert(first.pages.pageCount >= 24, "The generated book is below KDP's 24-page minimum.");
assert(first.pages.pageCount % 2 === 0, "The generated book does not have an even page count.");
assert(new Set(first.puzzles.map(canonicalPuzzleSignature)).size === first.puzzles.length, "Volume one contains a repeated puzzle.");
assert(new Set(first.puzzles.map((puzzle) => puzzle.typeKey)).size === Object.keys(BOOK_TYPES).length, "The mixed book does not include every enabled puzzle style.");
assert(first.pages.instructionPages === Object.keys(BOOK_TYPES).length, "The mixed book does not allocate one how-to page per style.");
assert(first.pages.frontMatterPages === 3 + Object.keys(BOOK_TYPES).length, "The mixed book has the wrong front-matter page count.");
assert(first.config.difficulty === "standard", "Books without a difficulty setting should keep their original generation settings.");

const subtitleConfig = {
  audience: "kids", ageBand: "9-10", difficulty: "ascending", puzzleCount: 40, types: ["daily"],
};
const automatic = normalizeBookConfig(subtitleConfig);
assert(automatic.subtitle === "40 Word Searches · Ages 9–10 · 40 Topics · Easy to Hard", "The Kids subtitle should describe the selected age and progression.");
const updatedSubtitle = normalizeBookConfig({ ...automatic, puzzleCount: 20 });
assert(updatedSubtitle.subtitle === "20 Word Searches · Ages 9–10 · 20 Topics · Easy to Hard", "Automatic subtitles should reflect the actual topic coverage after a count change.");
const focused = normalizeBookConfig({ puzzleCount: 30, themes: ["ocean", "literature"], types: ["twist"], difficulty: "ascending" });
assert(focused.subtitle === "30 Zaney Twist Word Searches · Ocean and Literature · Easy to Expert", "The subtitle should name a short topic selection.");
const legacySubtitle = normalizeBookConfig({ ...subtitleConfig, subtitle: "  My published subtitle  " });
assert(legacySubtitle.subtitleMode === "custom" && legacySubtitle.subtitle === "My published subtitle", "An existing subtitle should be kept as custom text.");
const published = createBookPlan({ ...legacySubtitle, puzzleCount: 20 });
const reopened = registryEntryFromManifest(manifestForPlan(published));
assert(reopened.config.subtitleMode === "custom" && reopened.config.subtitle === published.config.subtitle, "Custom subtitles should survive manifest import.");
assert(normalizeBookConfig({ ...automatic, subtitle: "Old generated text" }).subtitle === automatic.subtitle, "Automatic mode should use the current settings.");

const levels = Object.keys(PUZZLE_DIFFICULTIES);
const ascending = createBookPlan({ difficulty: "ascending", puzzleCount: MAX_BOOK_PUZZLES });
const ascendingLevels = ascending.puzzles.map(({ difficulty }) => difficulty);
assert([...new Set(ascendingLevels)].join() === levels.join(), "Ascending must include all levels from Easy to Expert.");
assert(ascendingLevels.every((level, index) => index === 0 || levels.indexOf(ascendingLevels[index - 1]) <= levels.indexOf(level)), "Ascending levels must never decrease.");
assert(ascending.config.themes.length === themeKeys().length, "All selected topics should stay available for future edits.");
assert(new Set(ascending.puzzles.map(({ themeKey }) => themeKey)).size === MAX_BOOK_PUZZLES, "An all-topic book should use one unique topic per puzzle.");
const smallerSelection = themeKeys().slice(-12);
const focusedBook = createBookPlan({ themes: smallerSelection, puzzleCount: 30 });
assert(new Set(focusedBook.puzzles.slice(0, smallerSelection.length).map(({ themeKey }) => themeKey)).size === smallerSelection.length, "A smaller selection should use every topic before repeating.");
assert(focusedBook.puzzles.every(({ themeKey }) => smallerSelection.includes(themeKey)), "A focused book should stay within its selected topics.");
const mixed = createBookPlan({ difficulty: "mixed", puzzleCount: 20 });
for (let i = 0; i < mixed.puzzles.length; i += levels.length) {
  assert(new Set(mixed.puzzles.slice(i, i + levels.length).map(({ difficulty }) => difficulty)).size === levels.length, "Mixed should distribute all levels throughout the book.");
}
assert(new Set(mixed.puzzles.filter(({ typeKey }) => typeKey === "daily").map(({ difficulty }) => difficulty)).size === levels.length, "Mixed difficulty should vary within a puzzle style.");

for (const [difficulty, profile] of Object.entries(PUZZLE_DIFFICULTIES)) {
  for (const theme of themeKeys()) {
    const puzzle = generatePuzzle({ theme, mode: "twist", seed: `book-check-${difficulty}-${theme}`, difficulty });
    assert(validatePuzzle(puzzle), `${theme} is not finishable at ${difficulty} difficulty.`);
    const entries = [...puzzle.words, puzzle.bonus];
    assert(puzzle.size === profile.size && puzzle.words.length === profile.wordCount, `${difficulty} used the wrong grid or count.`);
    assert(puzzle.bonus && entries.every(({ word }) => word.length <= profile.maxLength), `${puzzle.themeKey} lacks a suitable bonus or exceeds the difficulty word length.`);
    assert(puzzle.words.filter(({ word }) => word.length >= (profile.longMin ?? 10)).length >= profile.longWords, `${puzzle.themeKey} needs more long words at ${difficulty} difficulty.`);
    assert(puzzle.words.some(({ twist }) => twist), `${difficulty} should keep at least one bent answer in Twist.`);
    assert(entries.filter(({ twist }) => !twist).every(({ path }) => profile.directions.some(([dr, dc]) =>
      dr === path[1].row - path[0].row && dc === path[1].col - path[0].col)), `${difficulty} contains an invalid straight direction.`);
  }
}
const difficultyManifest = manifestForPlan(ascending);
assert(difficultyManifest.puzzles.map(({ difficulty }) => difficulty).join() === ascendingLevels.join(), "Manifest puzzle levels must match the book.");
const recovered = registryEntryFromManifest(difficultyManifest);
assert(recovered.config.difficulty === "ascending", "Manifest import must keep the selected difficulty.");
assert(createBookPlan(recovered.config).puzzles.every(({ signature }, i) => signature === ascending.puzzles[i].signature), "Reopening a difficulty book should reproduce its puzzles.");

assert(Object.keys(KIDS_TOPICS).length >= 160, "The Kids catalogue must include at least 160 topics.");
for (const catalogue of [THEMES, KIDS_TOPICS]) {
  const labels = Object.values(catalogue).map(({ label }) => label.toLowerCase());
  assert(new Set(labels).size === labels.length, "Every topic in a catalogue should have a distinct label.");
}
for (const [ageBand, profile] of Object.entries(KIDS_AGE_BANDS)) {
  const configs = {
    audience: "kids", ageBand, puzzleCount: MAX_BOOK_PUZZLES,
    themes: ["literature", ...Object.keys(KIDS_TOPICS)], difficulty: "expert",
  };
  for (const style of profile.types) {
    const plan = createBookPlan({ ...configs, types: [style, "timed"] });
    assert(plan.config.brand === "kids", "The Kids brand should be the default for a new Kids edition.");
    assert(plan.bookKey !== bookKeyFor({ ...plan.config, audience: "general" }), "A kids edition must not replace the corresponding general book.");
    assert(plan.config.types.join() === style, "Kids editions must filter out styles outside the age band.");
    assert(plan.config.themes.length === Object.keys(KIDS_TOPICS).length, "Kids editions must retain the full selected catalogue.");
    assert(new Set(plan.puzzles.map(({ themeKey }) => themeKey)).size === MAX_BOOK_PUZZLES, "Kids books should use one topic per puzzle when all topics are selected.");
    for (const puzzle of plan.puzzles) {
      assert(Object.hasOwn(KIDS_TOPICS, puzzle.themeKey), "Kids editions must use dedicated topics.");
      assert(puzzle.size === profile.size && puzzle.words.length === profile.wordCount, "Incorrect kids grid or word count.");
      assert(Boolean(puzzle.bonus) === profile.bonus, "Incorrect kids bonus setting.");
      const entries = [...puzzle.words, ...(puzzle.bonus ? [puzzle.bonus] : [])];
      assert(entries.every(({ word }) => word.length >= profile.minLength && word.length <= profile.maxLength), "Words must fit the selected age band.");
      assert(puzzle.words.some(({ twist }) => twist) === (style === "twist"), "Only kids Twist books should contain bends.");
      assert(entries.filter(({ twist }) => !twist).every(({ path }) => profile.directions.some(([dr, dc]) =>
        dr === path[1].row - path[0].row && dc === path[1].col - path[0].col)), "Straight paths must fit the kids age band.");
    }
    const restoredKids = registryEntryFromManifest(manifestForPlan(plan));
    assert(restoredKids.config.audience === "kids" && restoredKids.config.ageBand === ageBand, "The manifest must restore the kids edition.");
    assert(createBookPlan(restoredKids.config).puzzles.every(({ signature }, i) => signature === plan.puzzles[i].signature), "Reopening a kids book should reproduce its puzzles.");

    const graded = createBookPlan({ ...configs, puzzleCount: 61, types: [style], difficulty: "ascending" });
    const stages = graded.puzzles.map(({ difficulty }) => difficulty);
    assert(stages[0] === "easy" && stages.at(-1) === "hard", "Kids ascending books should start easy and finish hard.");
    assert(stages.every((level, i) => level === KIDS_PROGRESS_LEVELS[Math.floor(i * 3 / stages.length)]), "Kids difficulty stages must stay in order.");
    let previousSize = 0;
    for (const level of KIDS_PROGRESS_LEVELS) {
      const stage = kidsPuzzleProfile(ageBand, level);
      assert(stage.size > previousSize && stage.size <= profile.size && stage.maxLength <= profile.maxLength, "Kids stages must progress within the age band.");
      previousSize = stage.size;
      for (const puzzle of graded.puzzles.filter(({ difficulty }) => difficulty === level)) {
        assert(puzzle.size === stage.size && puzzle.words.length === stage.wordCount, "Kids ascending must change the actual puzzle grid and word list.");
        assert(puzzle.words.every(({ word }) => word.length <= stage.maxLength), "A word exceeds the kids stage's length limit.");
        assert(Boolean(puzzle.bonus) === stage.bonus, "Unexpected bonus word for this kids stage.");
        assert(puzzle.words.some(({ twist }) => twist) === (style === "twist"), "Kids ascending must preserve the selected puzzle style.");
        assert(puzzle.words.filter(({ twist }) => !twist).every(({ path }) => stage.directions.some(([dr, dc]) =>
          dr === path[1].row - path[0].row && dc === path[1].col - path[0].col)), "Straight paths must fit the kids stage.");
      }
    }
    const restoredGraded = registryEntryFromManifest(manifestForPlan(graded));
    assert(restoredGraded.config.difficulty === "ascending", "Kids progression must survive manifest import.");
    assert(createBookPlan(restoredGraded.config).puzzles.every(({ signature }, i) => signature === graded.puzzles[i].signature), "Reopening kids ascending must reproduce the puzzles.");
  }

  for (const theme of Object.keys(KIDS_TOPIC_COLLECTION)) {
    for (const level of KIDS_PROGRESS_LEVELS) {
      const stage = kidsPuzzleProfile(ageBand, level);
      const mode = profile.types.at(-1);
      const puzzle = generatePuzzle({ theme, mode, ageBand, difficulty: level, seed: `kids-book-check-${ageBand}-${level}` });
      const entries = [...puzzle.words, ...(puzzle.bonus ? [puzzle.bonus] : [])];
      assert(validatePuzzle(puzzle) && puzzle.words.length === stage.wordCount, `${theme} needs a full, finishable Kids grid for ages ${ageBand} at ${level} difficulty.`);
      assert(entries.every(({ word }) => word.length >= stage.minLength && word.length <= stage.maxLength), `${theme} exceeds the age band's word lengths.`);
      assert(puzzle.words.filter(({ word }) => word.length >= (stage.longMin ?? 10)).length >= stage.longWords, `${theme} lacks longer words for the selected stage.`);
      assert(Boolean(puzzle.bonus) === stage.bonus, `${theme} has the wrong bonus setting.`);
      assert(puzzle.words.some(({ twist }) => twist) === (mode === "twist"), `${theme} has the wrong Twist behaviour.`);
    }
  }
}

for (const [key, type] of Object.entries(BOOK_TYPES)) {
  assert(type.guide?.rules?.length >= 4, `${key} is missing clear how-to rules.`);
  const example = type.guide?.example;
  assert(example?.grid?.length === 5 && example.grid.every((row) => row.length === 5), `${key} has an invalid worked-example grid.`);
  const exampleWord = example.path.map(([row, col]) => example.grid[row]?.[col]).join("");
  assert(exampleWord === example.word, `${key} worked example does not spell ${example.word}.`);
}

let registry = upsertRegistryEntry([], registryEntryForPlan(first, "saved"));
assert(registry[0].config.title === first.config.title, "The library entry did not preserve its editable configuration.");
assert(registry[0].status === "saved", "The library entry has the wrong status.");
const second = createBookPlan(
  {
    title: "QA Volume Two",
    series: "Zaney QA Library",
    volume: 2,
    puzzleCount: 40,
  },
  registry,
);

const firstSignatures = new Set(first.puzzles.map(canonicalPuzzleSignature));
assert(second.puzzles.every((puzzle) => !firstSignatures.has(canonicalPuzzleSignature(puzzle))), "A puzzle was repeated across volumes.");
assert(second.repeatCheck.comparedAgainstPuzzles === first.puzzles.length, "The cross-book audit count is incorrect.");

registry = upsertRegistryEntry(registry, registryEntryForPlan(second, "exported"));
registry = upsertRegistryEntry(registry, registryEntryForPlan(second, "exported", registry.find((entry) => entry.bookKey === second.bookKey)));
assert(registry.length === 2, "Re-exporting the same volume duplicated its registry entry.");
assert(registry.find((entry) => entry.bookKey === second.bookKey).status === "exported", "The PDF export status was not saved.");

for (const trim of Object.keys(TRIM_SIZES)) {
  for (const bleed of ["none", "full"]) {
    const plan = createBookPlan({
      title: `Stress ${trim} ${bleed}`,
      series: `Zaney QA ${trim} ${bleed}`,
      volume: 1,
      trim,
      bleed,
      puzzleCount: 120,
      types: ["twist"],
    });
    const validation = validateBookPlan(plan);
    assert(validation.valid, `${trim} ${bleed} stress plan failed: ${validation.errors.join(" ")}`);
    assert(plan.pages.margins.inside >= plan.pages.margins.minimumGutter, `${trim} ${bleed} gutter is too small.`);
    assert(plan.pages.margins.outside >= plan.pages.margins.minimumOutside, `${trim} ${bleed} outside margin is too small.`);
    assert(plan.pages.pageCount <= TRIM_SIZES[trim].maxPages.bw, `${trim} ${bleed} exceeds its page limit.`);
    assert(plan.pages.trim.width === TRIM_SIZES[trim].width, `${trim} has the wrong trim width.`);
    assert(plan.pages.trim.height === TRIM_SIZES[trim].height, `${trim} has the wrong trim height.`);
    assert(plan.pages.paper.width === Number((TRIM_SIZES[trim].width + (bleed === "full" ? 0.125 : 0)).toFixed(3)), `${trim} ${bleed} has the wrong PDF width.`);
    assert(plan.pages.paper.height === Number((TRIM_SIZES[trim].height + (bleed === "full" ? 0.25 : 0)).toFixed(3)), `${trim} ${bleed} has the wrong PDF height.`);
    assert(plan.pages.instructionPages === 1, `${trim} ${bleed} should have one twist how-to page.`);
    if (bleed === "full") {
      assert(plan.pages.bleed.contentPolicy === "blank", `${trim} does not reserve a blank bleed buffer.`);
      assert(plan.pages.safeFromTrim.top >= 0.5, `${trim} content is too close to the top trim edge.`);
      assert(plan.pages.safeFromTrim.bottom >= 0.5, `${trim} content is too close to the bottom trim edge.`);
      assert(plan.pages.safeFromTrim.outside >= 0.375, `${trim} content is too close to the outside trim edge.`);
    }
  }
}

const manifest = manifestForPlan(second);
assert(manifest.puzzles.length === second.puzzles.length, "The manifest is missing puzzles.");
assert(manifest.puzzles.every((puzzle) => puzzle.fingerprint && puzzle.signature), "The manifest is missing no-repeat proof data.");
assert(manifest.config.trim === second.config.trim, "The manifest is missing the editable book configuration.");
assert(manifest.bleed === "none", "The manifest is missing the bleed setting.");
assert(manifest.bleedSpec.contentPolicy === "none", "The manifest is missing the bleed content policy.");
assert(manifest.safeFromTrim.outside >= 0.375, "The manifest is missing the trim-safe content inset.");
assert(manifest.paper.width === second.pages.paper.width, "The manifest is missing the production PDF dimensions.");
const restored = registryEntryFromManifest(JSON.parse(JSON.stringify(manifest)));
assert(restored.bookKey === second.bookKey, "The restored manifest has the wrong book identity.");
assert(restored.signatures.length === second.puzzles.length, "The restored manifest is missing protected signatures.");

let seriesRegistry = [];
const seriesSignatures = new Set();
const seriesVolumes = 12;
const puzzlesPerVolume = 60;
for (let volume = 1; volume <= seriesVolumes; volume += 1) {
  const plan = createBookPlan({
    title: `Zaney Twelve-Volume QA ${volume}`,
    series: "Zaney Twelve-Volume QA",
    volume,
    puzzleCount: puzzlesPerVolume,
  }, seriesRegistry);
  assert(plan.repeatCheck.comparedAgainstPuzzles === (volume - 1) * puzzlesPerVolume, `Volume ${volume} checked the wrong number of earlier puzzles.`);
  for (const puzzle of plan.puzzles) {
    const signature = canonicalPuzzleSignature(puzzle);
    assert(!seriesSignatures.has(signature), `Volume ${volume} repeated a puzzle from an earlier volume.`);
    seriesSignatures.add(signature);
  }
  seriesRegistry = upsertRegistryEntry(seriesRegistry, registryEntryForPlan(plan, "saved"));
}
assert(seriesRegistry.length === seriesVolumes, "The 12-volume library did not preserve every volume.");
assert(seriesSignatures.size === seriesVolumes * puzzlesPerVolume, "The 12-volume series contains duplicate puzzles.");

console.log(
  `OK: book engine validated ${seriesVolumes} no-repeat volumes (${seriesSignatures.size} puzzles), all kids age bands, how-to pages, blank bleed buffers, ${Object.keys(TRIM_SIZES).length} trims, and production manifests.`,
);

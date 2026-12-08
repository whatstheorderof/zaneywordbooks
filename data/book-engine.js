import { KIDS_AGE_BANDS, KIDS_PROGRESS_LEVELS, PUZZLE_DIFFICULTIES, THEMES, generatePuzzle, hashString, kidsPuzzleProfile, themeKeys, validatePuzzle } from "./search-engine.js?v=book-studio-15";
import { KIDS_TOPICS } from "./kids-topics.js?v=book-studio-15";

export const BOOK_ENGINE_VERSION = "1.9.0";
export const MAX_BOOK_PUZZLES = 120;
export const BOOK_SUBTITLE_LIMIT = 140;

const difficultyLevels = Object.keys(PUZZLE_DIFFICULTIES);

export const BOOK_DIFFICULTY_OPTIONS = {
  standard: { label: "Original settings", description: "Each puzzle style uses its original grid and word list." },
  easy: { label: "Easy", description: "10 × 10, 6 short words. Straight answers run right or down." },
  medium: { label: "Medium", description: "11 × 11, 7 words. Straight answers can also run left or up." },
  hard: { label: "Hard", description: "13 × 13, 9 words, including longer answers. Diagonals are in play." },
  expert: { label: "Expert", description: "14 × 14, 10 words, more long answers, and more turns in Twist puzzles." },
  mixed: { label: "Mixed", description: "Easy, Medium, Hard, and Expert puzzles are interleaved throughout the book." },
  ascending: { label: "Ascending (Easy to Expert)", description: "Four sections in order from Easy through Expert." },
};

export const KIDS_DIFFICULTY_OPTIONS = {
  standard: { label: "Same level throughout", description: "Use the selected age band's standard puzzle settings on every page." },
  ascending: { label: "Ascending (Easy to Hard)", description: "Begin with smaller grids and shorter word lists, then build up to the selected age band's full challenge." },
};

export const BOOK_TYPES = {
  daily: {
    label: "Daily Classic",
    shortLabel: "Classic",
    mode: "daily",
    size: 13,
    wordCount: 9,
    instruction: "Words may run in any straight direction, including backwards and diagonally.",
    guide: {
      overview: "Find the words listed below the grid. Each answer follows a straight line from its first letter to its last.",
      rules: [
        "Check the directions shown above each grid. Some puzzles include diagonals.",
        "Check both directions along each line.",
        "Circle each complete word and cross it off the list.",
        "Finish by finding the bonus word whose length is shown below the list.",
      ],
      example: {
        word: "TRAIL",
        grid: ["TXMQN", "PRLSA", "CUAOD", "FENIB", "HKWPL"],
        path: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4]],
        caption: "TRAIL runs diagonally down and to the right.",
      },
      tip: "Start with a word that contains an uncommon letter, such as Q or Z. Find that letter in the grid and check the squares around it.",
    },
  },
  relax: {
    label: "Relaxed Search",
    shortLabel: "Relax",
    mode: "relax",
    size: 12,
    wordCount: 8,
    instruction: "Take your time. Each answer follows a straight line.",
    guide: {
      overview: "A shorter list gives you time to work through the grid at your own pace.",
      rules: [
        "Find each listed word in one unbroken straight line.",
        "Use the directions shown above each grid.",
        "Cross off each word as you find it. There is no time limit.",
        "Try the hidden bonus word if you want an extra challenge.",
      ],
      example: {
        word: "CALM",
        grid: ["QSTUV", "RAINP", "CALMS", "BLOOM", "WINDY"],
        path: [[2, 0], [2, 1], [2, 2], [2, 3]],
        caption: "CALM reads straight across from left to right.",
      },
      tip: "Try scanning the rows first, then the columns, then the diagonals.",
    },
  },
  timed: {
    label: "Timed Challenge",
    shortLabel: "Timed",
    mode: "timed",
    size: 14,
    wordCount: 10,
    instruction: "For an extra challenge, set an eight-minute timer before you begin.",
    guide: {
      overview: "See how many words you can find in eight minutes. If you prefer, solve the same grid at your own pace.",
      rules: [
        "Set an eight-minute timer before looking at the grid.",
        "Look for straight-line answers in the directions shown above the grid.",
        "A listed word found before time expires counts as one point.",
        "Add one bonus point if you also uncover the hidden bonus word.",
      ],
      example: {
        word: "TIMER",
        grid: ["PLAYS", "REMIT", "CLOCK", "QUICK", "START"],
        path: [[1, 4], [1, 3], [1, 2], [1, 1], [1, 0]],
        caption: "TIMER is hidden backwards; begin at the T and read left.",
      },
      tip: "If a word stalls you, skip it and come back if you have time.",
    },
  },
  twist: {
    label: "Zaney Twist",
    shortLabel: "Twist",
    mode: "twist",
    size: 14,
    wordCount: 9,
    instruction: "Some answers turn a corner. Follow adjacent letters when a word bends.",
    guide: {
      overview: "Some answers run straight. Others turn a single right-angle corner.",
      rules: [
        "Use the directions above the grid when looking for straight words.",
        "For a twist word, start along a row or column and turn once into a perpendicular row or column.",
        "Never skip a square or change direction more than once.",
        "Trace from the first letter to the last; the solution shows the complete bent path.",
      ],
      example: {
        word: "TRAIL",
        grid: ["SEARC", "QTRAM", "NOLIV", "HKDLP", "BONUS"],
        path: [[1, 1], [1, 2], [1, 3], [2, 3], [3, 3]],
        caption: "TRAIL moves right through TRA, then turns down for IL.",
      },
      tip: "If the next letter is missing from a row, check above and below the last letter you found. If you are in a column, check left and right.",
    },
  },
};

export const TRIM_SIZES = {
  "5x8": { label: "5 x 8 in", width: 5, height: 8, group: "Regular", layout: "compact", maxPages: { bw: 828, color: 828 } },
  "5.06x7.81": { label: "5.06 x 7.81 in", width: 5.06, height: 7.81, group: "Regular", layout: "compact", maxPages: { bw: 828, color: 828 } },
  "5.25x8": { label: "5.25 x 8 in", width: 5.25, height: 8, group: "Regular", layout: "compact", maxPages: { bw: 828, color: 828 } },
  "5.5x8.5": { label: "5.5 x 8.5 in", width: 5.5, height: 8.5, group: "Regular", layout: "compact", maxPages: { bw: 828, color: 828 } },
  "6x9": { label: "6 x 9 in", width: 6, height: 9, group: "Regular", layout: "portrait", maxPages: { bw: 828, color: 828 }, recommended: true },
  "6.14x9.21": { label: "6.14 x 9.21 in", width: 6.14, height: 9.21, group: "Large", layout: "portrait", maxPages: { bw: 828, color: 828 } },
  "6.69x9.61": { label: "6.69 x 9.61 in", width: 6.69, height: 9.61, group: "Large", layout: "portrait", maxPages: { bw: 828, color: 828 } },
  "7x10": { label: "7 x 10 in", width: 7, height: 10, group: "Large", layout: "portrait", maxPages: { bw: 828, color: 828 } },
  "7.44x9.69": { label: "7.44 x 9.69 in", width: 7.44, height: 9.69, group: "Large", layout: "medium", maxPages: { bw: 828, color: 828 } },
  "7.5x9.25": { label: "7.5 x 9.25 in", width: 7.5, height: 9.25, group: "Large", layout: "medium", maxPages: { bw: 828, color: 828 } },
  "8x10": { label: "8 x 10 in", width: 8, height: 10, group: "Large", layout: "portrait", maxPages: { bw: 828, color: 828 }, recommended: true },
  "8.25x6": { label: "8.25 x 6 in (landscape)", width: 8.25, height: 6, group: "Large", layout: "landscape", maxPages: { bw: 800, color: 800 } },
  "8.25x8.25": { label: "8.25 x 8.25 in (square)", width: 8.25, height: 8.25, group: "Large", layout: "square", maxPages: { bw: 800, color: 800 } },
  "8.5x8.5": { label: "8.5 x 8.5 in (square)", width: 8.5, height: 8.5, group: "Large", layout: "square", maxPages: { bw: 590, color: 590 } },
  "8.5x11": { label: "8.5 x 11 in", width: 8.5, height: 11, group: "Large", layout: "portrait", maxPages: { bw: 590, color: 590 }, recommended: true },
  "8.27x11.69": { label: "8.27 x 11.69 in (A4)", width: 8.27, height: 11.69, group: "Large", layout: "portrait", maxPages: { bw: 780, color: 590 } },
};

export const BRAND_STYLES = {
  original: {
    label: "Zaney Original",
    typography: "Source Serif 4",
    headingFont: "Zaney Book Serif",
    headingWeight: 600,
    bodyFont: "Zaney Book Serif",
    ink: "#17314b",
    accent: "#087e8b",
    highlight: "#f4c351",
    soft: "#e8f3ef",
  },
  coast: {
    label: "Coastal Explorer",
    typography: "Barlow Condensed headings · Source Sans 3 text",
    headingFont: "Barlow Condensed",
    headingWeight: 600,
    bodyFont: "Zaney Book Sans",
    ink: "#16324f",
    accent: "#007f8b",
    highlight: "#f2ad4a",
    soft: "#e3f4f4",
  },
  garden: {
    label: "Garden Club",
    typography: "Fraunces headings · Lora text",
    headingFont: "Zaney Garden Display",
    headingWeight: 550,
    bodyFont: "Zaney Garden Text",
    ink: "#25362a",
    accent: "#557c45",
    highlight: "#d2a744",
    soft: "#edf3e8",
  },
  midnight: {
    label: "Midnight Edition",
    typography: "Playfair Display headings · Crimson Pro text",
    headingFont: "Zaney Midnight Display",
    headingWeight: 600,
    bodyFont: "Zaney Midnight Text",
    ink: "#20233b",
    accent: "#6a579a",
    highlight: "#dda94e",
    soft: "#eeebf5",
  },
  kids: {
    label: "Zaney Word Kids",
    typography: "Atkinson Hyperlegible Next",
    headingFont: "Zaney Clear",
    headingWeight: 800,
    bodyFont: "Zaney Clear",
    ink: "#203052",
    accent: "#69428f",
    highlight: "#f3b95b",
    soft: "#f2e9f7",
  },
};

export const DEFAULT_BOOK_CONFIG = {
  title: "The Big Zaney Search Book",
  subtitleMode: "auto",
  series: "Zaney Word Puzzle Library",
  volume: 1,
  author: "Zaney Word",
  imprint: "Zaney Word Studio",
  brand: "original",
  ink: "bw",
  bleed: "none",
  trim: "8.5x11",
  puzzleCount: 60,
  audience: "general",
  ageBand: "7-8",
  difficulty: "standard",
  types: Object.keys(BOOK_TYPES),
  themes: themeKeys(),
};

export function slugify(value) {
  return String(value || "zaney-word-book")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72) || "zaney-word-book";
}

function automaticBookSubtitle(config) {
  const { audience, ageBand, difficulty, puzzleCount, themes, types } = config;
  const kids = audience === "kids";
  const style = types.length === 1
    ? { daily: kids ? "" : "Classic ", relax: "Relaxed ", timed: "Timed ", twist: "Zaney Twist " }[types[0]]
    : types.includes("twist") ? "Straight and Twist " : "";
  const puzzles = `${puzzleCount} ${style}Word Searches`;
  const age = kids ? KIDS_AGE_BANDS[ageBand].label : "";
  const level = difficulty === "ascending" ? (kids ? "Easy to Hard" : "Easy to Expert")
    : difficulty === "mixed" ? "Mixed Difficulty" : PUZZLE_DIFFICULTIES[difficulty]?.label;
  const catalogue = kids ? KIDS_TOPICS : THEMES;
  const topicCount = Math.min(themes.length, puzzleCount);
  const topicSummary = `${topicCount} Topics`;
  const topics = topicCount <= 2 ? themes.slice(0, topicCount).map((key) => catalogue[key].label).join(" and ") : topicSummary;
  const subtitle = [puzzles, age, topics, level].filter(Boolean).join(" · ");
  return subtitle.length <= 105 ? subtitle : [puzzles, age, topicSummary, level].filter(Boolean).join(" · ");
}

export function normalizeBookConfig(input = {}) {
  const config = { ...DEFAULT_BOOK_CONFIG, ...input };
  const audience = config.audience === "kids" ? "kids" : "general";
  const ageBand = Object.hasOwn(KIDS_AGE_BANDS, config.ageBand) ? config.ageBand : DEFAULT_BOOK_CONFIG.ageBand;
  const kidsProfile = audience === "kids" ? KIDS_AGE_BANDS[ageBand] : null;
  const difficultyOptions = kidsProfile ? KIDS_DIFFICULTY_OPTIONS : BOOK_DIFFICULTY_OPTIONS;
  const availableTypes = kidsProfile?.types ?? DEFAULT_BOOK_CONFIG.types;
  const catalogue = kidsProfile ? KIDS_TOPICS : THEMES;
  const types = [...new Set((config.types || []).filter((key) => availableTypes.includes(key)))];
  const themes = [...new Set((config.themes || []).filter((key) => Object.hasOwn(catalogue, key)))];
  const puzzleCount = Math.max(20, Math.min(MAX_BOOK_PUZZLES, Math.round(Number(config.puzzleCount) || 60)));
  const volume = Math.max(1, Math.min(999, Math.round(Number(config.volume) || 1)));

  const normalized = {
    ...config,
    title: String(config.title || DEFAULT_BOOK_CONFIG.title).trim().slice(0, 100),
    series: String(config.series || DEFAULT_BOOK_CONFIG.series).trim().slice(0, 100),
    author: String(config.author || DEFAULT_BOOK_CONFIG.author).trim().slice(0, 80),
    imprint: String(config.imprint || DEFAULT_BOOK_CONFIG.imprint).trim().slice(0, 80),
    volume,
    puzzleCount,
    audience,
    ageBand,
    difficulty: Object.hasOwn(difficultyOptions, config.difficulty) ? config.difficulty : DEFAULT_BOOK_CONFIG.difficulty,
    types: types.length ? types : [...availableTypes],
    themes: themes.length ? themes : Object.keys(catalogue),
    brand: Object.hasOwn(BRAND_STYLES, input.brand) ? input.brand : kidsProfile ? "kids" : DEFAULT_BOOK_CONFIG.brand,
    ink: config.ink === "color" ? "color" : "bw",
    bleed: config.bleed === "full" ? "full" : "none",
    trim: TRIM_SIZES[config.trim] ? config.trim : DEFAULT_BOOK_CONFIG.trim,
  };
  const subtitle = String(input.subtitle ?? "").trim().slice(0, BOOK_SUBTITLE_LIMIT);
  const subtitleMode = input.subtitleMode === "auto" || !subtitle ? "auto" : "custom";
  return { ...normalized, subtitleMode, subtitle: subtitleMode === "auto" ? automaticBookSubtitle(normalized) : subtitle };
}

export function bookKeyFor(config) {
  const edition = config.audience === "kids" ? `-kids-${config.ageBand}` : "";
  return `${slugify(config.series)}-volume-${String(config.volume).padStart(2, "0")}${edition}`;
}

export function canonicalPuzzleSignature(puzzle) {
  const words = puzzle.words.map((entry) => entry.word).sort().join(",");
  const bonus = puzzle.bonus?.word || "";
  return `${puzzle.size}|${puzzle.grid.map((row) => row.join("")).join("/")}|${words}|${bonus}`;
}

export function puzzleFingerprint(puzzle) {
  const signature = canonicalPuzzleSignature(puzzle);
  const forward = hashString(signature).toString(16).padStart(8, "0");
  const backward = hashString([...signature].reverse().join("")).toString(16).padStart(8, "0");
  return `${forward}-${backward}`;
}

function excludedSignatures(registry, currentBookKey) {
  return new Set(
    (registry || [])
      .filter((entry) => entry?.bookKey !== currentBookKey)
      .flatMap((entry) => entry?.signatures || []),
  );
}

function pagePlanFor(config) {
  const trim = TRIM_SIZES[config.trim];
  const hasBleed = config.bleed === "full";
  const solutionsPerPage = trim.layout === "landscape" ? 2 : trim.width >= 8 ? 4 : 2;
  const instructionPages = config.types.length;
  const frontMatterPages = 3 + instructionPages;
  const beforeSolutions = frontMatterPages + config.puzzleCount;
  const sectionSpacerPages = beforeSolutions % 2 === 0 ? 0 : 1;
  const solutionDividerPages = 1;
  const solutionPages = Math.ceil(config.puzzleCount / solutionsPerPage);
  const rawPageCount = beforeSolutions + sectionSpacerPages + solutionDividerPages + solutionPages;
  const minimumPaddingPages = Math.max(0, 24 - rawPageCount);
  const evenPaddingPages = (rawPageCount + minimumPaddingPages) % 2;
  const pageCount = rawPageCount + minimumPaddingPages + evenPaddingPages;
  const minimumGutter = pageCount <= 150 ? 0.375 : pageCount <= 300 ? 0.5 : pageCount <= 500 ? 0.625 : 0.75;
  const bleed = hasBleed
    ? { enabled: true, top: 0.125, bottom: 0.125, outside: 0.125, inside: 0, contentPolicy: "blank" }
    : { enabled: false, top: 0, bottom: 0, outside: 0, inside: 0, contentPolicy: "none" };
  const paper = {
    width: Number((trim.width + bleed.outside).toFixed(3)),
    height: Number((trim.height + bleed.top + bleed.bottom).toFixed(3)),
  };

  return {
    frontMatterPages,
    instructionPages,
    sectionSpacerPages,
    solutionDividerPages,
    solutionPages,
    solutionsPerPage,
    paddingPages: minimumPaddingPages + evenPaddingPages,
    pageCount,
    margins: {
      inside: minimumGutter + 0.125,
      outside: 0.45 + bleed.outside,
      top: 0.58 + bleed.top,
      bottom: 0.58 + bleed.bottom,
      minimumGutter,
      minimumOutside: hasBleed ? 0.375 : 0.25,
    },
    safeFromTrim: {
      inside: minimumGutter + 0.125,
      outside: 0.45,
      top: 0.58,
      bottom: 0.58,
    },
    trim,
    bleed,
    paper,
    maxPages: trim.maxPages[config.ink],
  };
}

function selectionAt(items, bookKey, category, index) {
  const offset = hashString(`${bookKey}:${category}`) % items.length;
  return items[(offset + index) % items.length];
}

function topicOrderFor(config, bookKey) {
  if (config.themes.length <= MAX_BOOK_PUZZLES) return config.themes;
  // Spread oversized selections across the catalogue while preserving existing book rotations.
  return config.themes
    .map((key) => ({ key, score: hashString(`${key}:${bookKey}:topics`) }))
    .sort((a, b) => a.score - b.score)
    .map(({ key }) => key);
}

function difficultyAt(config, bookKey, index) {
  if (config.difficulty === "ascending") {
    const levels = config.audience === "kids" ? KIDS_PROGRESS_LEVELS : difficultyLevels;
    return levels[Math.floor(index * levels.length / config.puzzleCount)];
  }
  if (config.difficulty === "mixed") {
    const group = Math.floor(index / difficultyLevels.length);
    const offset = (hashString(`${bookKey}:difficulty`) + group) % difficultyLevels.length;
    return difficultyLevels[(offset + index) % difficultyLevels.length];
  }
  return config.difficulty;
}

function instructionsFor(type, difficulty) {
  const straightInstruction = {
    easy: "Straight answers read right or down.",
    medium: "Straight answers run across rows or along columns in either direction.",
    hard: "Straight answers can run in any direction, including diagonally.",
    expert: "Straight answers can run in any direction, including diagonally.",
  }[difficulty];
  if (!straightInstruction) return type.instruction;
  if (type.mode === "twist") return `${straightInstruction} Some answers turn one corner.`;
  if (type.mode === "timed") return `${straightInstruction} Try an eight-minute timer.`;
  return straightInstruction;
}

export function createBookPlan(input = {}, registry = []) {
  const config = normalizeBookConfig(input);
  const bookKey = bookKeyFor(config);
  const topics = topicOrderFor(config, bookKey);
  const kidsProfile = config.audience === "kids" ? KIDS_AGE_BANDS[config.ageBand] : null;
  const excluded = excludedSignatures(registry, bookKey);
  const current = new Set();
  const puzzles = [];

  for (let index = 0; index < config.puzzleCount; index += 1) {
    const typeKey = selectionAt(config.types, bookKey, "type", index);
    const themeKey = selectionAt(topics, bookKey, "theme", index);
    const type = BOOK_TYPES[typeKey];
    const difficulty = difficultyAt(config, bookKey, index);
    const ageSeed = kidsProfile ? `-ages-${config.ageBand}` : "";
    const seedSuffix = difficulty === "standard" ? ageSeed : `${ageSeed}-${difficulty}`;
    const profile = kidsProfile ? kidsPuzzleProfile(config.ageBand, difficulty) : null;
    let accepted = null;

    for (let attempt = 0; attempt < 500; attempt += 1) {
      const seed = `${bookKey}-${typeKey}-${themeKey}-${String(index + 1).padStart(3, "0")}-${attempt}${seedSuffix}`;
      const puzzle = generatePuzzle({
        id: `${bookKey}-puzzle-${String(index + 1).padStart(3, "0")}`,
        mode: type.mode,
        seed,
        theme: themeKey,
        size: type.size,
        wordCount: type.wordCount,
        difficulty,
        ageBand: kidsProfile ? config.ageBand : undefined,
      });
      const signature = canonicalPuzzleSignature(puzzle);
      if (!excluded.has(signature) && !current.has(signature)) {
        accepted = {
          ...puzzle,
          number: index + 1,
          typeKey,
          typeLabel: kidsProfile && typeKey === "daily" ? "Word Search" : type.label,
          typeInstruction: profile
            ? `${profile.instruction}${typeKey === "twist" ? " Also check for words that turn once." : ""}`
            : instructionsFor(type, difficulty),
          difficulty,
          fingerprint: puzzleFingerprint(puzzle),
          signature,
        };
        current.add(signature);
        break;
      }
    }

    if (!accepted) {
      throw new Error(`The no-repeat guard could not allocate puzzle ${index + 1}. Change the series or volume and try again.`);
    }
    puzzles.push(accepted);
  }

  const pages = pagePlanFor(config);
  const plan = {
    engineVersion: BOOK_ENGINE_VERSION,
    bookKey,
    createdAt: new Date().toISOString(),
    config,
    brand: BRAND_STYLES[config.brand],
    pages,
    puzzles,
    repeatCheck: {
      comparedAgainstBooks: (registry || []).filter((entry) => entry?.bookKey !== bookKey).length,
      comparedAgainstPuzzles: excluded.size,
      duplicates: 0,
      status: "clear",
    },
  };

  const validation = validateBookPlan(plan);
  if (!validation.valid) throw new Error(validation.errors.join(" "));
  return plan;
}

export function validateBookPlan(plan) {
  const errors = [];
  const signatures = new Set();
  const trim = TRIM_SIZES[plan?.config?.trim];

  if (!plan?.puzzles?.length) errors.push("The book has no puzzles.");
  for (const puzzle of plan?.puzzles || []) {
    if (!validatePuzzle(puzzle)) errors.push(`Puzzle ${puzzle.number || "?"} is not finishable.`);
    const signature = canonicalPuzzleSignature(puzzle);
    if (signatures.has(signature)) errors.push(`Puzzle ${puzzle.number || "?"} repeats another puzzle in this book.`);
    signatures.add(signature);
  }
  if ((plan?.pages?.pageCount || 0) < 24) errors.push("The interior must contain at least 24 pages.");
  if ((plan?.pages?.pageCount || 0) % 2 !== 0) errors.push("The interior page count must be even.");
  const maximumPages = trim?.maxPages?.[plan?.config?.ink || "bw"];
  if (maximumPages && plan.pages.pageCount > maximumPages) errors.push(`The page count exceeds the ${trim.label} paperback limit.`);
  if ((plan?.pages?.margins?.inside || 0) < (plan?.pages?.margins?.minimumGutter || 0)) {
    errors.push("The inside margin is below the KDP minimum.");
  }
  if ((plan?.pages?.margins?.outside || 0) < (plan?.pages?.margins?.minimumOutside || 0)) {
    errors.push("The outside margin is below the KDP minimum.");
  }
  if (plan?.pages?.frontMatterPages !== 3 + (plan?.config?.types?.length || 0)) {
    errors.push("The front matter does not contain one instruction page for every selected puzzle style.");
  }
  if (plan?.config?.types?.some((key) => !BOOK_TYPES[key]?.guide?.example?.path?.length)) {
    errors.push("A selected puzzle style is missing its worked instruction example.");
  }
  if (plan?.config?.bleed === "full") {
    const bleed = plan.pages.bleed;
    const margins = plan.pages.margins;
    if (bleed?.contentPolicy !== "blank") errors.push("Full-bleed exports must reserve a blank bleed buffer.");
    if (margins.top - bleed.top < 0.5 || margins.bottom - bleed.bottom < 0.5 || margins.outside - bleed.outside < 0.375) {
      errors.push("Printable content is not sufficiently inset from the finished trim.");
    }
  }
  const expectedPaperWidth = Number((trim.width + (plan.config.bleed === "full" ? 0.125 : 0)).toFixed(3));
  const expectedPaperHeight = Number((trim.height + (plan.config.bleed === "full" ? 0.25 : 0)).toFixed(3));
  if (plan?.pages?.paper?.width !== expectedPaperWidth || plan?.pages?.paper?.height !== expectedPaperHeight) {
    errors.push("The PDF page size does not match the selected trim and bleed setting.");
  }

  return { valid: errors.length === 0, errors };
}

export function manifestForPlan(plan) {
  return {
    kind: "zaney-word-print-book",
    engineVersion: plan.engineVersion,
    bookKey: plan.bookKey,
    createdAt: plan.createdAt,
    title: plan.config.title,
    subtitle: plan.config.subtitle,
    series: plan.config.series,
    volume: plan.config.volume,
    author: plan.config.author,
    imprint: plan.config.imprint,
    trim: plan.config.trim,
    ink: plan.config.ink,
    bleed: plan.config.bleed,
    bleedSpec: plan.pages.bleed,
    safeFromTrim: plan.pages.safeFromTrim,
    paper: plan.pages.paper,
    pageCount: plan.pages.pageCount,
    puzzleCount: plan.puzzles.length,
    audience: plan.config.audience,
    difficulty: plan.config.difficulty,
    ...(plan.config.audience === "kids" ? { ageBand: plan.config.ageBand } : {}),
    repeatCheck: plan.repeatCheck,
    config: plan.config,
    puzzles: plan.puzzles.map((puzzle) => ({
      number: puzzle.number,
      id: puzzle.id,
      seed: puzzle.seed,
      mode: puzzle.mode,
      type: puzzle.typeKey,
      difficulty: puzzle.difficulty,
      theme: puzzle.themeKey,
      size: puzzle.size,
      fingerprint: puzzle.fingerprint,
      signature: puzzle.signature,
      words: puzzle.words.map((entry) => entry.word),
      bonus: puzzle.bonus?.word || null,
    })),
  };
}

export function registryEntryForPlan(plan, status = "saved", existing = null) {
  const now = new Date().toISOString();
  return {
    bookKey: plan.bookKey,
    title: plan.config.title,
    series: plan.config.series,
    volume: plan.config.volume,
    status,
    createdAt: existing?.createdAt || plan.createdAt,
    updatedAt: now,
    exportedAt: status === "exported" ? now : existing?.exportedAt || null,
    engineVersion: plan.engineVersion,
    config: plan.config,
    trim: plan.config.trim,
    ink: plan.config.ink,
    bleed: plan.config.bleed,
    pageCount: plan.pages.pageCount,
    puzzleCount: plan.puzzles.length,
    fingerprints: plan.puzzles.map((puzzle) => puzzle.fingerprint),
    signatures: plan.puzzles.map((puzzle) => puzzle.signature),
  };
}

export function registryEntryFromManifest(manifest) {
  if (manifest?.kind !== "zaney-word-print-book" || !manifest.bookKey || !Array.isArray(manifest.puzzles)) {
    throw new Error("This file is not a Zaney Word production manifest.");
  }
  const signatures = manifest.puzzles.map((puzzle) => puzzle?.signature).filter(Boolean);
  if (!signatures.length || signatures.length !== manifest.puzzles.length) {
    throw new Error("This manifest does not contain a complete no-repeat signature set.");
  }
  return {
    bookKey: String(manifest.bookKey),
    title: String(manifest.title || "Imported Zaney Word book"),
    series: String(manifest.series || "Zaney Word series"),
    volume: Math.max(1, Number(manifest.volume) || 1),
    status: "imported",
    createdAt: String(manifest.createdAt || new Date().toISOString()),
    updatedAt: new Date().toISOString(),
    exportedAt: String(manifest.createdAt || new Date().toISOString()),
    engineVersion: String(manifest.engineVersion || "unknown"),
    config: normalizeBookConfig(manifest.config ? { subtitle: manifest.subtitle, ...manifest.config } : {
      title: manifest.title,
      subtitle: manifest.subtitle,
      series: manifest.series,
      volume: manifest.volume,
      author: manifest.author,
      imprint: manifest.imprint,
      trim: manifest.trim,
      ink: manifest.ink,
      bleed: manifest.bleed,
      audience: manifest.audience,
      ageBand: manifest.ageBand,
      difficulty: manifest.difficulty,
      puzzleCount: manifest.puzzleCount || signatures.length,
      types: [...new Set(manifest.puzzles.map((puzzle) => puzzle?.type).filter((key) => BOOK_TYPES[key]))],
      themes: [...new Set(manifest.puzzles.map((puzzle) => puzzle?.theme))],
    }),
    trim: manifest.trim,
    ink: manifest.ink,
    bleed: manifest.bleed || "none",
    pageCount: Number(manifest.pageCount) || null,
    puzzleCount: Number(manifest.puzzleCount) || signatures.length,
    fingerprints: manifest.puzzles.map((puzzle) => puzzle?.fingerprint).filter(Boolean),
    signatures,
  };
}

export function upsertRegistryEntry(registry, entry) {
  return [...(registry || []).filter((item) => item?.bookKey !== entry.bookKey), entry].sort((a, b) =>
    `${a.series}:${a.volume}`.localeCompare(`${b.series}:${b.volume}`),
  );
}

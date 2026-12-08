import { EXTRA_TOPICS } from "./extra-topics.js?v=book-studio-12";
import { GENERAL_TOPIC_COLLECTION } from "./general-topic-collection.js?v=book-studio-15";
import { KIDS_TOPICS } from "./kids-topics.js?v=book-studio-15";

export const PUZZLES_PER_THEME = 700;

export const THEMES = {
  ocean: {
    label: "Ocean",
    scene: "Underwater reef",
    words: [
      "coral",
      "reef",
      "whale",
      "shell",
      "tide",
      "pearl",
      "lagoon",
      "anchor",
      "island",
      "dolphin",
      "kelp",
      "marina",
      "current",
      "seahorse",
      "grotto",
      "harbor",
      "splash",
      "sailor",
      "underwater",
      "oceanography",
      "navigation",
      "breakwater",
      "archipelago",
    ],
    bonus: ["treasure", "starfish", "moonpool", "shipwreck"],
  },
  forest: {
    label: "Forest",
    scene: "Lantern woodland",
    words: [
      "moss",
      "cedar",
      "acorn",
      "fern",
      "grove",
      "trail",
      "bark",
      "canopy",
      "thicket",
      "willow",
      "hazel",
      "sprout",
      "meadow",
      "bramble",
      "lichen",
      "timber",
      "orchard",
      "brook",
      "woodpecker",
      "wilderness",
      "undergrowth",
      "photosynthesis",
      "conservation",
    ],
    bonus: ["firefly", "evergreen", "wildflower", "sunbeam"],
  },
  space: {
    label: "Space",
    scene: "Cosmic observatory",
    words: [
      "orbit",
      "comet",
      "lunar",
      "rocket",
      "planet",
      "nebula",
      "meteor",
      "galaxy",
      "cosmos",
      "eclipse",
      "launch",
      "starlit",
      "crater",
      "saturn",
      "apollo",
      "signal",
      "module",
      "zenith",
      "constellation",
      "weightlessness",
      "spacecraft",
      "interstellar",
      "observatory",
    ],
    bonus: ["stardust", "moonrise", "telescope", "spacesuit"],
  },
  candy: {
    label: "Candy",
    scene: "Sugar parade",
    words: [
      "sweet",
      "fudge",
      "taffy",
      "caramel",
      "bonbon",
      "sherbet",
      "lollipop",
      "sprinkle",
      "toffee",
      "nougat",
      "gummy",
      "cocoa",
      "wafer",
      "icing",
      "truffle",
      "marzipan",
      "sundae",
      "cookie",
      "gingerbread",
      "butterscotch",
      "confectionery",
      "marshmallow",
      "candyfloss",
    ],
    bonus: ["gumdrop", "jellybean", "peppermint", "shortcake"],
  },
  music: {
    label: "Music",
    scene: "Backstage jam",
    words: [
      "album",
      "audio",
      "banjo",
      "bass",
      "choir",
      "chord",
      "disco",
      "drums",
      "flute",
      "groove",
      "harp",
      "lyric",
      "opera",
      "piano",
      "rhythm",
      "salsa",
      "synth",
      "tempo",
      "songwriter",
      "microphone",
      "percussion",
      "orchestra",
      "improvisation",
    ],
    bonus: ["encore", "harmony", "soundcheck", "headliner"],
  },
  garden: {
    label: "Garden",
    scene: "Greenhouse bloom",
    words: [
      "basil",
      "bloom",
      "clover",
      "daisy",
      "floral",
      "herbs",
      "petal",
      "pollen",
      "rose",
      "seed",
      "sprout",
      "tulip",
      "violet",
      "water",
      "zinnia",
      "planter",
      "compost",
      "trellis",
      "honeysuckle",
      "horticulture",
      "wheelbarrow",
      "wildflower",
      "pollinator",
    ],
    bonus: ["sunflower", "buttercup", "greenhouse", "ladybird"],
  },
  city: {
    label: "City",
    scene: "Neon street map",
    words: [
      "metro",
      "plaza",
      "tower",
      "bridge",
      "market",
      "avenue",
      "signal",
      "corner",
      "street",
      "subway",
      "ticket",
      "museum",
      "parade",
      "harbor",
      "skylit",
      "window",
      "station",
      "courier",
      "architecture",
      "underground",
      "skyscraper",
      "neighbourhood",
      "roundabout",
    ],
    bonus: ["crosswalk", "bookshop", "nightbus", "skyscraper"],
  },
  kitchen: {
    label: "Kitchen",
    scene: "Cosy cafe counter",
    words: [
      "spoon",
      "sugar",
      "toast",
      "apron",
      "baker",
      "butter",
      "citrus",
      "cookie",
      "dinner",
      "flour",
      "garlic",
      "kettle",
      "ladle",
      "pepper",
      "pickle",
      "recipe",
      "simmer",
      "whisk",
      "refrigerator",
      "ingredients",
      "tablecloth",
      "dishwasher",
      "breadcrumbs",
    ],
    bonus: ["cupcake", "pancake", "shortbread", "breakfast"],
  },
  weather: {
    label: "Weather",
    scene: "Storm-watch station",
    words: [
      "breeze", "cloudburst", "drizzle", "forecast", "frost", "hurricane",
      "lightning", "monsoon", "rainbow", "snowflake", "sunshine", "tempest",
      "thunder", "tornado", "umbrella", "barometer", "atmosphere", "downpour",
      "heatwave", "meteorology", "thunderstorm", "precipitation", "temperature", "windchill",
    ],
    bonus: ["cumulonimbus", "weathervane", "microclimate", "cyclogenesis", "cloudscape", "rainshadow"],
  },
  dinosaurs: {
    label: "Dinosaurs",
    scene: "Jurassic dig camp",
    words: [
      "fossil", "raptor", "herd", "claw", "skeleton", "jurassic",
      "cretaceous", "triceratops", "stegosaurus", "diplodocus", "pterosaur", "ankylosaurus",
      "sauropod", "theropod", "footprint", "excavation", "prehistoric", "paleontology",
      "tyrannosaurus", "velociraptor", "brachiosaurus", "archaeopteryx", "spinosaurus", "iguanodon",
    ],
    bonus: ["pterodactyl", "fossilhunter", "mesozoic", "allosaurus", "pachycephalo", "prehistorian"],
  },
  mythology: {
    label: "Mythology",
    scene: "Temple of legends",
    words: [
      "oracle", "titan", "nymph", "phoenix", "dragon", "griffin",
      "odyssey", "trident", "labyrinth", "ambrosia", "centaur", "cyclops",
      "minotaur", "pegasus", "valkyrie", "pantheon", "underworld", "immortal",
      "mythology", "prophecy", "enchantment", "constellation", "thunderbolt", "shapechanger",
    ],
    bonus: ["storyteller", "mountolympus", "goldenfleece", "excalibur", "ragnarok", "legendarium"],
  },
  wildlife: {
    label: "Wildlife",
    scene: "Nature reserve",
    words: [
      "badger", "beaver", "bobcat", "cheetah", "elephant", "falcon",
      "giraffe", "gorilla", "hedgehog", "jaguar", "leopard", "meerkat",
      "otter", "panther", "penguin", "raccoon", "reindeer", "wolverine",
      "orangutan", "chimpanzee", "rhinoceros", "hippopotamus", "camouflage", "biodiversity",
    ],
    bonus: ["conservation", "wilderness", "migration", "naturalist", "ecosystem", "endangered"],
  },
  mountains: {
    label: "Mountains",
    scene: "Alpine basecamp",
    words: [
      "alpine", "ascent", "avalanche", "boulder", "canyon", "climber",
      "crampon", "glacier", "gondola", "granite", "horizon", "icefall",
      "meadow", "ridge", "summit", "valley", "waterfall", "trailhead",
      "mountaineer", "switchback", "snowcapped", "expedition", "altimeter", "backcountry",
    ],
    bonus: ["basecamp", "rockclimbing", "mountainrange", "everest", "wilderness", "headwaters"],
  },
  travel: {
    label: "Travel",
    scene: "Grand tour departure",
    words: [
      "airport", "backpack", "compass", "cruise", "journey", "luggage",
      "passport", "postcard", "railway", "resort", "souvenir", "ticket",
      "tourist", "voyage", "weekend", "itinerary", "destination", "adventure",
      "exploration", "sightseeing", "reservation", "international", "hotairballoon", "circumnavigate",
    ],
    bonus: ["wanderlust", "roadtrip", "traveller", "departure", "wayfinder", "landmark"],
  },
  literature: {
    label: "Literature",
    scene: "Old library reading room",
    words: [
      "author", "chapter", "dialogue", "fiction", "heroine", "library",
      "memoir", "novella", "poetry", "reader", "stanza", "story",
      "thriller", "bookplate", "character", "manuscript", "paperback", "plotline",
      "illustration", "storytelling", "bibliophile", "protagonist", "anthology", "imagination",
    ],
    bonus: ["bookseller", "pagekeeper", "masterpiece", "cliffhanger", "wordsmith", "literature"],
  },
  science: {
    label: "Science",
    scene: "Discovery laboratory",
    words: [
      "atom", "beaker", "cellular", "climate", "crystal", "energy",
      "formula", "genetics", "gravity", "laboratory", "molecule", "neutron",
      "photon", "plasma", "quantum", "research", "spectrum", "theory",
      "experiment", "microscope", "photosynthesis", "electromagnet", "biochemistry", "nanotechnology",
    ],
    bonus: ["breakthrough", "scientist", "hypothesis", "observatory", "radioactivity", "bioluminescent"],
  },
  history: {
    label: "History",
    scene: "Museum time gallery",
    words: [
      "archive", "artifact", "bronze", "castle", "chronicle", "empire",
      "heritage", "kingdom", "medieval", "museum", "relic", "revolution",
      "scroll", "treaty", "vintage", "century", "civilisation", "archaeology",
      "renaissance", "exploration", "independence", "constitution", "historiography", "commemoration",
    ],
    bonus: ["timekeeper", "excavation", "dynasty", "anniversary", "historian", "manuscript"],
  },
  sports: {
    label: "Sports",
    scene: "Championship arena",
    words: [
      "athlete", "baton", "coach", "cycling", "football", "goalkeeper",
      "gymnast", "hockey", "marathon", "medal", "referee", "rowing",
      "stadium", "swimming", "tennis", "training", "triathlon", "volleyball",
      "championship", "scoreboard", "sportsmanship", "weightlifting", "skateboarding", "decathlon",
    ],
    bonus: ["tournament", "photofinish", "recordbreaker", "victorylap", "competitor", "celebration"],
  },
  art: {
    label: "Art",
    scene: "Colourful studio",
    words: [
      "canvas", "charcoal", "collage", "colour", "drawing", "easel",
      "gallery", "mosaic", "mural", "palette", "pastel", "portrait",
      "sculpture", "sketch", "studio", "texture", "watercolour", "ceramics",
      "illustrator", "masterpiece", "perspective", "printmaking", "brushstroke", "composition",
    ],
    bonus: ["impressionism", "exhibition", "selfportrait", "creativity", "artisanal", "curator"],
  },
  theatre: {
    label: "Theatre",
    scene: "Backstage rehearsal",
    words: [
      "actor", "applause", "audience", "balcony", "costume", "curtain",
      "director", "drama", "ensemble", "interval", "lighting", "matinee",
      "musical", "orchestra", "rehearsal", "script", "spotlight", "stagecraft",
      "choreography", "improvisation", "performance", "playwright", "understudy", "showstopper",
    ],
    bonus: ["encore", "boxoffice", "greenroom", "production", "storytelling", "theatregoer"],
  },
  technology: {
    label: "Technology",
    scene: "Future maker lab",
    words: [
      "browser", "circuit", "coding", "console", "digital", "download",
      "keyboard", "network", "pixel", "robot", "screen", "sensor",
      "server", "software", "tablet", "wireless", "algorithm", "automation",
      "cybersecurity", "microprocessor", "programming", "virtualreality", "cryptography", "innovation",
    ],
    bonus: ["artificial", "cloudcomputing", "smartphone", "technology", "prototype", "neuralnetwork"],
  },
  wellbeing: {
    label: "Wellbeing",
    scene: "Peaceful retreat",
    words: [
      "balance", "breathe", "calmness", "comfort", "energy", "gratitude",
      "harmony", "healthy", "journal", "kindness", "laughter", "nature",
      "nourish", "relax", "sleep", "stretch", "sunlight", "walking",
      "mindfulness", "meditation", "resilience", "selfcare", "tranquillity", "rejuvenation",
    ],
    bonus: ["wellbeing", "positivity", "restorative", "contentment", "peacefulness", "compassion"],
  },
  festivals: {
    label: "Festivals",
    scene: "Lantern celebration",
    words: [
      "banner", "carnival", "confetti", "costume", "dancing", "fireworks",
      "lantern", "music", "parade", "picnic", "ribbon", "sparkle",
      "stage", "streetfood", "tradition", "weekend", "celebration", "community",
      "illumination", "masquerade", "performance", "procession", "spectacular", "togetherness",
    ],
    bonus: ["festivalgoer", "grandfinale", "firecracker", "merrymaking", "showground", "headliner"],
  },
  mysteries: {
    label: "Mysteries",
    scene: "Detective study",
    words: [
      "alibi", "cipher", "clue", "detective", "evidence", "footprint",
      "magnify", "motive", "riddle", "secret", "shadow", "suspect",
      "theory", "witness", "whisper", "codebook", "disappearance", "investigation",
      "fingerprint", "cryptogram", "interrogate", "observation", "puzzlemaster", "unsolved",
    ],
    bonus: ["lookingglass", "mastermind", "breakthrough", "secretpassage", "sleuthing", "conclusion"],
  },
  ...EXTRA_TOPICS,
  ...GENERAL_TOPIC_COLLECTION,
};

const LETTERS = "etaoinshrdlucmfwypvbgkqjxz";
const DIRECTIONS = [
  [-1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
  [1, 0],
  [1, -1],
  [0, -1],
  [-1, -1],
];
const CARDINALS = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
];

export const PUZZLE_DIFFICULTIES = {
  easy: { label: "Easy", size: 10, wordCount: 6, maxLength: 8, longWords: 0, directions: [[0, 1], [1, 0]], twistEvery: 0 },
  medium: { label: "Medium", size: 11, wordCount: 7, maxLength: 10, longWords: 1, longMin: 9, directions: CARDINALS, twistEvery: 0 },
  hard: { label: "Hard", size: 13, wordCount: 9, maxLength: 13, longWords: 2, directions: DIRECTIONS, twistEvery: 3 },
  expert: { label: "Expert", size: 14, wordCount: 10, maxLength: 14, longWords: 3, directions: DIRECTIONS, twistEvery: 2 },
};

const FORWARD = [[0, 1], [1, 0]];

// Kids profiles also describe the permitted book styles and reader-facing directions.
export const KIDS_AGE_BANDS = {
  "4-6": {
    label: "Ages 4–6", size: 7, wordCount: 4, minLength: 3, maxLength: 5,
    directions: FORWARD, longWords: 0, twistEvery: 0, bonus: false, types: ["daily"],
    instruction: "Look for words going right → or down ↓.",
    help: "7 × 7 grid, 4 short words, right or down. No hidden bonus.",
  },
  "7-8": {
    label: "Ages 7–8", size: 9, wordCount: 6, minLength: 3, maxLength: 7,
    directions: [...FORWARD, [0, -1], [-1, 0]], longWords: 0, twistEvery: 0, bonus: true, types: ["daily"],
    instruction: "Look across or down the grid. Words can also go left or up.",
    help: "9 × 9 grid, 6 words, across or down in either direction.",
  },
  "9-10": {
    label: "Ages 9–10", size: 11, wordCount: 8, minLength: 4, maxLength: 9,
    directions: DIRECTIONS, longWords: 1, longMin: 7, twistEvery: 0, bonus: true, types: ["daily", "twist"],
    instruction: "Look across, up, down, and diagonally. Words can go backwards.",
    help: "11 × 11 grid, 8 words, with diagonals and optional Zaney Twist.",
  },
};

export const KIDS_PROGRESS_LEVELS = ["easy", "medium", "hard"];

const KIDS_WARMUP_PROFILES = {
  "4-6": {
    easy: { size: 5, wordCount: 3, maxLength: 4 },
    medium: { size: 6, wordCount: 3 },
  },
  "7-8": {
    easy: { size: 7, wordCount: 4, maxLength: 5, directions: FORWARD, instruction: KIDS_AGE_BANDS["4-6"].instruction },
    medium: { size: 8, wordCount: 5, maxLength: 6 },
  },
  "9-10": {
    easy: { size: 8, wordCount: 5, maxLength: 6, directions: FORWARD, instruction: KIDS_AGE_BANDS["4-6"].instruction },
    medium: { size: 10, wordCount: 7, maxLength: 8, directions: CARDINALS, instruction: KIDS_AGE_BANDS["7-8"].instruction },
  },
};

export function kidsPuzzleProfile(ageBand, difficulty) {
  const band = KIDS_AGE_BANDS[ageBand];
  const warmup = KIDS_WARMUP_PROFILES[ageBand]?.[difficulty];
  return warmup ? { ...band, longWords: 0, bonus: false, ...warmup } : band;
}

export function themeKeys() {
  return Object.keys(THEMES);
}

export function puzzleCount() {
  return themeKeys().length * PUZZLES_PER_THEME;
}

export function hashString(text) {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function todayId(date = new Date()) {
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
}

export function dayNumber(dateId = todayId()) {
  return Math.floor(new Date(`${dateId}T00:00:00`).getTime() / 86400000);
}

export function normalizeWords(words, maxLength = 10, minLength = 4) {
  const seen = new Set();
  return words
    .map((word) => String(word || "").toLowerCase().replace(/[^a-z]/g, ""))
    .filter((word) => word.length >= minLength && word.length <= maxLength)
    .filter((word) => {
      if (seen.has(word)) return false;
      seen.add(word);
      return true;
    });
}

function rngFrom(seed) {
  let value = hashString(seed) || 1;
  return () => {
    value += 0x6d2b79f5;
    let next = value;
    next = Math.imul(next ^ (next >>> 15), next | 1);
    next ^= next + Math.imul(next ^ (next >>> 7), next | 61);
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
}

function choose(rng, items) {
  return items[Math.floor(rng() * items.length)];
}

function shuffle(items, rng) {
  return [...items]
    .map((item) => ({ item, score: rng() }))
    .sort((a, b) => a.score - b.score)
    .map(({ item }) => item);
}

function pickThemeWords(theme, size, wordCount, mode, rng, difficulty) {
  const candidates = shuffle(normalizeWords(theme.words, difficulty?.maxLength ?? size, difficulty?.minLength), rng);
  const longerWords = candidates.filter((word) => word.length >= (difficulty?.longMin ?? 10));
  const longerTarget = difficulty?.longWords ?? (mode === "timed" || mode === "twist" ? 2 : 1);
  const selectedLonger = longerWords.slice(0, longerTarget);
  if (difficulty && mode === "twist" && !selectedLonger.length) {
    const bendable = candidates.find((word) => word.length >= 5);
    if (bendable) selectedLonger.push(bendable);
  }
  const selected = new Set(selectedLonger);
  return [...selectedLonger, ...candidates.filter((word) => !selected.has(word))].slice(0, wordCount);
}

function inBounds(size, row, col) {
  return row >= 0 && row < size && col >= 0 && col < size;
}

function straightPath(size, word, rng, directions = DIRECTIONS) {
  const [dr, dc] = choose(rng, directions);
  const row = Math.floor(rng() * size);
  const col = Math.floor(rng() * size);
  const endRow = row + dr * (word.length - 1);
  const endCol = col + dc * (word.length - 1);
  if (!inBounds(size, endRow, endCol)) return null;
  return Array.from({ length: word.length }, (_, index) => ({
    row: row + dr * index,
    col: col + dc * index,
  }));
}

function bentPath(size, word, rng) {
  if (word.length < 5) return straightPath(size, word, rng);
  const first = choose(rng, CARDINALS);
  const secondOptions = CARDINALS.filter(([dr, dc]) => dr !== -first[0] || dc !== -first[1]);
  const second = choose(rng, secondOptions);
  const split = 2 + Math.floor(rng() * Math.max(1, word.length - 3));
  const row = Math.floor(rng() * size);
  const col = Math.floor(rng() * size);
  const path = [];

  for (let index = 0; index < split; index += 1) {
    path.push({ row: row + first[0] * index, col: col + first[1] * index });
  }

  const pivot = path[path.length - 1];
  for (let index = 1; path.length < word.length; index += 1) {
    path.push({ row: pivot.row + second[0] * index, col: pivot.col + second[1] * index });
  }

  const keys = new Set(path.map((cell) => `${cell.row},${cell.col}`));
  if (keys.size !== path.length) return null;
  if (path.some((cell) => !inBounds(size, cell.row, cell.col))) return null;
  return path;
}

function canPlace(grid, word, path) {
  return path.every(({ row, col }, index) => !grid[row][col] || grid[row][col] === word[index]);
}

function writeWord(grid, word, path) {
  path.forEach(({ row, col }, index) => {
    grid[row][col] = word[index];
  });
}

function placeWord(grid, entry, rng, useTwist, directions) {
  for (let attempt = 0; attempt < 900; attempt += 1) {
    const path = useTwist && attempt < 520 ? bentPath(grid.length, entry.word, rng) : straightPath(grid.length, entry.word, rng, directions);
    if (path && canPlace(grid, entry.word, path)) {
      writeWord(grid, entry.word, path);
      return { ...entry, path, twist: path.some((cell, index) => index > 1 && directionChanged(path, index)) };
    }
  }
  return null;
}

function directionChanged(path, index) {
  const prev = path[index - 1];
  const before = path[index - 2];
  const current = path[index];
  return current.row - prev.row !== prev.row - before.row || current.col - prev.col !== prev.col - before.col;
}

function fillGrid(grid, rng) {
  return grid.map((row) =>
    row.map((letter) => letter || LETTERS[Math.floor(Math.pow(rng(), 1.8) * LETTERS.length)]),
  );
}

export function generatePuzzle(options = {}) {
  const keys = themeKeys();
  const mode = options.mode || "daily";
  const seed = String(options.seed || todayId());
  const autoTheme = keys[hashString(seed) % keys.length];
  const kidsProfile = !options.custom && Object.hasOwn(KIDS_AGE_BANDS, options.ageBand)
    ? kidsPuzzleProfile(options.ageBand, options.difficulty)
    : null;
  const catalogue = kidsProfile ? KIDS_TOPICS : THEMES;
  const themeKey = Object.hasOwn(catalogue, options.theme) ? options.theme : kidsProfile ? Object.keys(catalogue)[0] : autoTheme;
  const theme = catalogue[themeKey];
  const difficulty = options.custom ? null : kidsProfile || PUZZLE_DIFFICULTIES[options.difficulty];
  const customWords = options.custom?.words ? normalizeWords(options.custom.words, Number(options.custom.size) || 12) : null;
  const size = difficulty?.size ?? Math.max(10, Math.min(14, Number(options.custom?.size || options.size || (mode === "timed" ? 13 : 12))));
  const wordCount = difficulty?.wordCount ?? Math.max(6, Math.min(10, Number(options.wordCount || (mode === "timed" ? 9 : 8))));
  const rng = rngFrom(`${seed}:${themeKey}:pick`);
  const picked = customWords?.slice(0, 10) || pickThemeWords(theme, size, wordCount, mode, rng, difficulty);
  const customBonus = normalizeWords([options.custom?.bonus || ""], size)[0];
  let bonusChoices = normalizeWords(theme.bonus, difficulty?.maxLength ?? size, difficulty?.minLength).filter((word) => !picked.includes(word));
  if (difficulty && !bonusChoices.length) {
    bonusChoices = normalizeWords(theme.words, difficulty.maxLength, difficulty.minLength).filter((word) => !picked.includes(word));
  }
  const bonusWord = difficulty?.bonus === false ? null
    : customBonus && !picked.includes(customBonus) ? customBonus : choose(rng, bonusChoices);
  const entries = [
    ...picked.map((word, index) => ({ word, label: word.toUpperCase(), bonus: false, order: index })),
    ...(bonusWord ? [{ word: bonusWord, label: bonusWord.toUpperCase(), bonus: true, order: picked.length }] : []),
  ].sort((a, b) => b.word.length - a.word.length);
  const firstBend = entries.find((entry) => !entry.bonus && entry.word.length >= 5);

  for (let retry = 0; retry < 35; retry += 1) {
    const placeRng = rngFrom(`${seed}:${themeKey}:place:${retry}`);
    const grid = Array.from({ length: size }, () => Array(size).fill(""));
    const placed = [];
    let failed = false;

    for (const entry of entries) {
      const shouldTwist = mode === "twist" && (difficulty
        ? entry === firstBend || (difficulty.twistEvery > 0 && (entry.bonus || entry.order % difficulty.twistEvery === 0))
        : entry.bonus || entry.order % 3 === 0);
      const placement = placeWord(grid, entry, placeRng, shouldTwist, difficulty?.directions);
      if (!placement) {
        failed = true;
        break;
      }
      placed.push(placement);
    }

    if (!failed && (!difficulty || mode !== "twist" || placed.some((entry) => !entry.bonus && entry.twist))) {
      const finalGrid = fillGrid(grid, placeRng);
      const words = placed
        .filter((entry) => !entry.bonus)
        .sort((a, b) => a.order - b.order);
      const bonus = placed.find((entry) => entry.bonus) || null;
      return {
        id: options.id || `${mode}-${themeKey}-${seed}`,
        seed,
        mode,
        themeKey,
        themeLabel: theme.label,
        scene: theme.scene,
        size,
        grid: finalGrid,
        words,
        bonus,
        twistCount: placed.filter((entry) => entry.twist).length,
      };
    }
  }

  throw new Error(`Could not generate finishable puzzle for ${themeKey}:${seed}.`);
}

export function validatePuzzle(puzzle) {
  if (!puzzle || !Array.isArray(puzzle.grid) || !puzzle.grid.length) return false;
  const size = puzzle.grid.length;
  const entries = [...(puzzle.words || []), ...(puzzle.bonus ? [puzzle.bonus] : [])];
  return entries.every((entry) => {
    if (!entry.word || !Array.isArray(entry.path) || entry.path.length !== entry.word.length) return false;
    return entry.path.every(({ row, col }, index) => {
      return inBounds(size, row, col) && puzzle.grid[row][col] === entry.word[index];
    });
  });
}

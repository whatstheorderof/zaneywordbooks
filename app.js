import {
  PUZZLES_PER_THEME,
  KIDS_AGE_BANDS,
  PUZZLE_DIFFICULTIES,
  THEMES,
  dayNumber,
  generatePuzzle,
  normalizeWords,
  puzzleCount,
  themeKeys,
  todayId,
  validatePuzzle,
} from "./data/search-engine.js?v=book-studio-15";
import {
  BOOK_DIFFICULTY_OPTIONS,
  BOOK_SUBTITLE_LIMIT,
  BOOK_TYPES,
  BRAND_STYLES,
  DEFAULT_BOOK_CONFIG,
  KIDS_DIFFICULTY_OPTIONS,
  MAX_BOOK_PUZZLES,
  TRIM_SIZES,
  bookKeyFor,
  createBookPlan,
  manifestForPlan,
  normalizeBookConfig,
  registryEntryForPlan,
  registryEntryFromManifest,
  slugify,
  upsertRegistryEntry,
} from "./data/book-engine.js?v=book-studio-15";
import { KIDS_TOPICS } from "./data/kids-topics.js?v=book-studio-15";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const STORAGE = {
  settings: "zaney-search-settings",
  stats: "zaney-search-stats",
  books: "zaney-word-book-registry",
};

const MODES = {
  daily: "Daily",
  relax: "Relax",
  timed: "Timed",
  twist: "Zaney Twist",
};

const defaultSettings = {
  mode: "daily",
  theme: "ocean",
};

let settings = loadJson(STORAGE.settings, defaultSettings);
let stats = loadJson(STORAGE.stats, {
  played: 0,
  wins: 0,
  currentStreak: 0,
  bestStreak: 0,
  bonusFound: 0,
  unlocked: {},
  seen: {},
});

let state = null;
let selecting = false;
let noticeTimer = null;
let timer = null;
let latestPuzzleJson = "";
let bookPlan = null;
let bookDraft = null;
let bookRegistry = loadArray(STORAGE.books);
let activeBookKey = null;
let bookPreview = null;

function loadJson(key, fallback) {
  try {
    return { ...fallback, ...JSON.parse(localStorage.getItem(key)) };
  } catch {
    return { ...fallback };
  }
}

function loadArray(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function saveJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function dailyTheme(dateId = todayId()) {
  const keys = themeKeys();
  return keys[dayNumber(dateId) % keys.length];
}

function buildGameSeed(mode) {
  if (mode === "daily") return todayId();
  return `${mode}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function createGame(custom = null) {
  stopTimer();
  const mode = custom ? "custom" : settings.mode;
  const seed = custom?.seed || buildGameSeed(mode);
  const theme = custom?.themeKey || (mode === "daily" ? dailyTheme(seed) : settings.theme);
  const puzzle = generatePuzzle({
    id: custom?.id,
    mode: custom?.twist ? "twist" : mode,
    seed,
    theme,
    custom,
  });

  state = {
    puzzle,
    custom,
    mode,
    selected: [],
    found: new Set(),
    bonusFound: false,
    done: false,
    failed: false,
    startedAt: Date.now(),
    timeLimit: mode === "timed" ? 180 : 0,
  };

  startTimer();
}

function startTimer() {
  stopTimer();
  if (!state?.timeLimit) return;
  timer = setInterval(() => {
    if (!state || state.done) return stopTimer();
    if (secondsLeft() <= 0) {
      state.done = true;
      state.failed = true;
      finishGame();
      render();
    } else {
      renderTimer();
    }
  }, 1000);
}

function stopTimer() {
  if (timer) clearInterval(timer);
  timer = null;
}

function secondsLeft() {
  if (!state?.timeLimit) return 0;
  return Math.max(0, state.timeLimit - Math.floor((Date.now() - state.startedAt) / 1000));
}

function formatTime(total) {
  const minutes = Math.floor(total / 60);
  const seconds = String(total % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function renderTimer() {
  const node = $(".timer-value");
  if (node) node.textContent = formatTime(secondsLeft());
}

function coordKey(cell) {
  return `${cell.row},${cell.col}`;
}

function sameCell(a, b) {
  return a.row === b.row && a.col === b.col;
}

function isAdjacent(a, b) {
  return Math.max(Math.abs(a.row - b.row), Math.abs(a.col - b.col)) <= 1;
}

function samePath(a, b) {
  return a.length === b.length && a.every((cell, index) => sameCell(cell, b[index]));
}

function reversed(path) {
  return [...path].reverse();
}

function pathText(path) {
  return path.map(({ row, col }) => state.puzzle.grid[row][col]).join("");
}

function foundPathKeys() {
  const keys = new Map();
  for (const [wordIndex, entry] of state.puzzle.words.entries()) {
    if (!state.found.has(entry.word)) continue;
    entry.path.forEach((cell) => keys.set(coordKey(cell), wordIndex % 8));
  }
  if (state.bonusFound && state.puzzle.bonus) {
    state.puzzle.bonus.path.forEach((cell) => keys.set(coordKey(cell), 8));
  }
  return keys;
}

function selectedKeys() {
  return new Set(state?.selected.map(coordKey) || []);
}

function addSelection(cell) {
  if (!canSelect() || !selecting) return;
  const current = state.selected;
  const existing = current.findIndex((item) => sameCell(item, cell));
  if (existing >= 0) {
    state.selected = current.slice(0, existing + 1);
    paintSelection();
    return;
  }
  const last = current[current.length - 1];
  if (!last || isAdjacent(last, cell)) {
    state.selected = [...current, cell];
    paintSelection();
  }
}

function paintSelection() {
  const keys = selectedKeys();
  $$("[data-cell]").forEach((node) => {
    node.classList.toggle("selected", keys.has(node.dataset.cell));
  });
}

function finishSelection() {
  if (!state || !state.selected.length) return;
  const path = state.selected;
  const match = findPathMatch(path);

  if (match?.bonus) {
    state.bonusFound = true;
    notify(`Bonus word found: ${match.word.toUpperCase()}`);
  } else if (match) {
    state.found.add(match.word);
    notify(`${match.word.toUpperCase()} found`);
  } else if (path.length >= 4) {
    notify(`${pathText(path).toUpperCase()} is not on this map`);
  }

  state.selected = [];

  if (!state.done && state.found.size === state.puzzle.words.length) {
    state.done = true;
    finishGame();
  }

  render();
}

function canSelect() {
  if (!state || state.failed) return false;
  if (!state.done) return true;
  return Boolean(state.puzzle.bonus && !state.bonusFound);
}

function findPathMatch(path) {
  const entries = [
    ...state.puzzle.words.filter((entry) => !state.found.has(entry.word)),
    ...(state.puzzle.bonus && !state.bonusFound ? [state.puzzle.bonus] : []),
  ];
  return entries.find((entry) => samePath(path, entry.path) || samePath(path, reversed(entry.path)));
}

function finishGame() {
  stopTimer();
  const puzzle = state.puzzle;
  const won = !state.failed && state.found.size === puzzle.words.length;
  const shouldTrack = state.mode === "daily" && !state.custom && !stats.seen[puzzle.id];

  if (won) {
    stats.unlocked[puzzle.themeKey] = true;
    if (state.bonusFound) stats.bonusFound += 1;
  }

  if (shouldTrack) {
    stats.seen[puzzle.id] = won ? "win" : "loss";
    stats.played += 1;
    if (won) {
      stats.wins += 1;
      stats.currentStreak += 1;
      stats.bestStreak = Math.max(stats.bestStreak, stats.currentStreak);
    } else {
      stats.currentStreak = 0;
    }
  }

  saveJson(STORAGE.stats, stats);
}

function shareText() {
  const puzzle = state.puzzle;
  const count = `${state.found.size}/${puzzle.words.length}`;
  const bonus = state.bonusFound ? " + bonus" : "";
  const mode = MODES[state.mode] || "Custom";
  return [
    `Zaney Search ${puzzle.seed}`,
    `${mode} ${puzzle.themeLabel}: ${count}${bonus}`,
    state.done && !state.failed ? "Illustration unlocked." : "Still searching.",
    `${location.origin}${location.pathname}`,
  ].join("\n");
}

async function shareGame() {
  const text = shareText();
  try {
    if (navigator.share) {
      await navigator.share({ title: "Zaney Search", text });
      return;
    }
    await navigator.clipboard.writeText(text);
    notify("Copied share text");
  } catch {
    notify("Share cancelled");
  }
}

function notify(message) {
  clearTimeout(noticeTimer);
  const node = $(".notice");
  if (node) node.textContent = message;
  noticeTimer = setTimeout(() => {
    const latest = $(".notice");
    if (latest) latest.textContent = "";
  }, 1900);
}

function renderTopbar() {
  return `
    <header class="topbar">
      <a class="brand" href="#">
        <span class="brand-word">
          <span>Zaney</span>
          <span>Search</span>
        </span>
        <span class="brand-doodle" aria-hidden="true"></span>
      </a>
      <div class="generator-callout">
        <span>Create puzzles and print books</span>
        <span class="maker-links"><a href="#generator">Puzzle Generator</a><a href="#book-exporter">Book Studio</a></span>
      </div>
      ${renderModeTabs()}
      <div class="top-stats" aria-label="Player stats">
        <div><strong>${scorePoints().toLocaleString()}</strong><span>Points</span></div>
        <div><strong>${stats.currentStreak}</strong><span>Day Streak</span></div>
        <button class="menu-button" data-action="new" aria-label="New puzzle"><span></span><span></span><span></span></button>
      </div>
    </header>
  `;
}

function renderBookTopbar() {
  return `
    <header class="topbar book-topbar">
      <a class="brand book-brand" href="#book-exporter" aria-label="Zaney Word Book Studio home">
        <span class="brand-word">
          <span>Zaney</span>
          <span>Word</span>
        </span>
        <span class="brand-doodle" aria-hidden="true"></span>
      </a>
      <div class="book-topbar-title">
        <h1>Book Studio</h1>
        <p>Build and export paperback interiors.</p>
      </div>
    </header>
  `;
}

function scorePoints() {
  return stats.wins * 250 + state.found.size * 35 + (state.bonusFound ? 100 : 0);
}

function renderModeTabs() {
  return `
    <div class="mode-bar" role="toolbar" aria-label="Game modes">
      <button class="mode-chip ${settings.mode === "daily" ? "selected" : ""}" data-mode="daily">
        <span class="mode-icon sun"></span>
        Daily
      </button>
      <button class="mode-chip ${settings.mode === "relax" ? "selected" : ""}" data-mode="relax">
        <span class="mode-icon leaf"></span>
        Relax
      </button>
      <button class="mode-chip ${settings.mode === "timed" ? "selected" : ""}" data-mode="timed">
        <span class="mode-icon clock"></span>
        Timed
      </button>
      <button class="mode-chip twist ${settings.mode === "twist" ? "selected" : ""}" data-mode="twist">
        Twist
      </button>
    </div>
  `;
}

function renderThemeControls() {
  const visibleTheme = settings.mode === "daily" && state?.puzzle ? state.puzzle.themeKey : settings.theme;
  return `
    <div class="tool-row">
      <label>
        <span>Theme</span>
        <select data-setting="theme" ${settings.mode === "daily" ? "disabled" : ""}>
          ${themeKeys()
            .map(
              (key) => `
                <option value="${key}" ${visibleTheme === key ? "selected" : ""}>${THEMES[key].label}</option>
              `,
            )
            .join("")}
        </select>
      </label>
      <span class="catalog-count">${puzzleCount().toLocaleString()} validated puzzles</span>
      <a class="studio-link" href="#book-exporter">Create a print book</a>
    </div>
  `;
}

function renderGrid() {
  const found = foundPathKeys();
  const selected = selectedKeys();
  const puzzle = state.puzzle;

  return `
    <div class="grid-wrap">
      <div class="letter-grid" style="--grid-size:${puzzle.size}" aria-label="Word search grid">
        ${puzzle.grid
          .map((row, rowIndex) =>
            row
              .map((letter, colIndex) => {
                const key = `${rowIndex},${colIndex}`;
                return `
                  <button
                    class="cell ${found.has(key) ? `found found-${found.get(key)}` : ""} ${selected.has(key) ? "selected" : ""}"
                    data-cell="${key}"
                    aria-label="${letter.toUpperCase()} row ${rowIndex + 1} column ${colIndex + 1}"
                  >
                    ${letter}
                  </button>
                `;
              })
              .join(""),
          )
          .join("")}
      </div>
    </div>
  `;
}

function renderWordList() {
  return `
    <div class="word-list" aria-label="Words to find">
      ${state.puzzle.words
        .map(
          (entry, index) => `
            <span class="word-chip ${state.found.has(entry.word) ? "found" : ""}">
              <span class="check-dot dot-${index % 8}" aria-hidden="true"></span>
              ${entry.label}
            </span>
          `,
        )
        .join("")}
    </div>
  `;
}

function renderSidePanel() {
  const puzzle = state.puzzle;
  const complete = state.done && !state.failed;
  const timed = state.mode === "timed";
  const bonusLabel = puzzle.bonus
    ? state.bonusFound
      ? puzzle.bonus.label
      : `${puzzle.bonus.word.length} letters, hidden`
    : "None";

  return `
    <aside class="side-panel">
      <section class="words-panel">
        <h2><span></span>Words to Find<span></span></h2>
        ${renderWordList()}
      </section>

      <section class="bonus-box ${state.bonusFound ? "found" : ""}">
        <span><i aria-hidden="true"></i> Bonus word (hidden)</span>
        <strong>${bonusLabel}</strong>
      </section>

      <section class="unlock-box ${complete ? "unlocked" : ""}">
        <div class="unlock-copy">
          <span>${complete ? "Puzzle complete!" : "Complete to unlock"}</span>
          <strong>${puzzle.scene}</strong>
        </div>
        ${renderIllustration(puzzle.themeKey, complete)}
      </section>

      <button class="primary" data-action="share" ${state.found.size || state.done ? "" : "disabled"}>Share your find</button>

      <div class="ad-slot" aria-label="Advertisement">
        <span>Advertisement</span>
        <strong>Reserved for Google AdSense</strong>
      </div>
    </aside>
  `;
}

function renderBoardFooter() {
  const elapsed = Math.floor((Date.now() - state.startedAt) / 1000);
  const timeLabel = state.timeLimit ? formatTime(secondsLeft()) : formatTime(elapsed);
  return `
    <footer class="board-footer">
      <div><span>Found</span><strong>${state.found.size}<small>/${state.puzzle.words.length}</small></strong></div>
      <div><span>${state.timeLimit ? "Time Left" : "Time"}</span><strong class="timer-value">${timeLabel}</strong></div>
      <div><span>Best Streak</span><strong>${stats.bestStreak}<small> days</small></strong></div>
      <button class="footer-new" data-action="new"><span aria-hidden="true"></span>New Puzzle</button>
      <button class="gear-button" data-action="share" aria-label="Share">Share</button>
    </footer>
  `;
}

function renderSceneRail(side) {
  const label = state.puzzle.themeLabel;
  return `
    <aside class="scene-rail ${side}" aria-hidden="true">
      ${side === "left" ? `<div class="hanging-sign"><span>${label}</span><i></i></div><div class="crab-art"></div>` : `<div class="lighthouse-art"></div>`}
    </aside>
  `;
}

function renderIllustration(themeKey, unlocked) {
  const locked = unlocked ? "" : "locked";
  const content = {
    ocean: `<circle cx="70" cy="56" r="22"/><path d="M18 108c28-22 52-22 80 0s52 22 80 0"/><path d="M118 83c20-13 36-12 48 3-14 13-30 14-48-3Z"/><path d="M43 96c6-20 15-27 27-22-2 16-11 25-27 22Z"/>`,
    forest: `<path d="M30 114 57 38l27 76Z"/><path d="M76 114 105 28l35 86Z"/><path d="M116 113c7-24 19-34 36-29 0 22-12 32-36 29Z"/><circle cx="48" cy="80" r="5"/>`,
    space: `<circle cx="87" cy="70" r="34"/><circle cx="122" cy="42" r="10"/><path d="M28 112c34-28 83-31 134-8"/><path d="M52 40 66 52 52 64 38 52Z"/>`,
    candy: `<path d="M54 44h76v55H54z"/><path d="m54 44-22 15 22 15M130 44l22 15-22 15"/><circle cx="92" cy="71" r="20"/><path d="M80 59c12 15 22 21 36 23"/>`,
    music: `<path d="M70 34v70"/><path d="M70 38h58v48"/><circle cx="55" cy="106" r="16"/><circle cx="113" cy="88" r="16"/><path d="M28 62c18-19 35-19 53 0"/>`,
    garden: `<path d="M91 112V69"/><circle cx="91" cy="58" r="15"/><circle cx="73" cy="64" r="15"/><circle cx="109" cy="64" r="15"/><path d="M39 114c13-29 33-35 57-18M98 101c19-22 38-22 57 0"/>`,
    city: `<path d="M30 113V58h28v55M72 113V34h34v79M119 113V70h33v43"/><path d="M80 49h8M96 49h8M80 69h8M96 69h8M39 74h8M128 85h8"/>`,
    kitchen: `<path d="M48 95h89l-12 19H60z"/><path d="M69 78c-12-20 4-25-1-43M94 78c-12-20 4-25-1-43M119 78c-12-20 4-25-1-43"/><path d="M37 83h111"/>`,
  }[themeKey] || `<path d="M49 93V41h86v52zM43 93h98M65 58h54M65 70h54M65 82h36"/>`;

  return `
    <svg class="theme-art ${locked}" viewBox="0 0 184 132" role="img" aria-label="${unlocked ? "Unlocked scene" : "Locked scene"}">
      <rect x="8" y="8" width="168" height="116" rx="8"></rect>
      <g>${content}</g>
    </svg>
  `;
}

function renderGame() {
  const puzzle = state.puzzle;
  const twistNote = puzzle.twistCount ? `<span>${puzzle.twistCount} twist paths</span>` : "";
  const failed = state.failed ? `<span class="rare-note">Time up</span>` : "";

  return `
    <div class="shell game-shell">
      ${renderTopbar()}
      <main class="game-layout">
        ${renderSceneRail("left")}
        <section class="play-area">
          <div class="game-head">
            <div>
              <h1>${puzzle.themeLabel} search</h1>
              <p>
                <span>${puzzle.seed}</span>
                <span>${state.found.size}/${puzzle.words.length} found</span>
                ${twistNote}
                ${failed}
              </p>
            </div>
            <div class="notice" role="status"></div>
          </div>
          ${renderThemeControls()}
          ${renderGrid()}
          ${renderBoardFooter()}
        </section>
        ${renderSidePanel()}
        ${renderSceneRail("right")}
      </main>
    </div>
  `;
}

function renderGenerator() {
  return `
    <div class="shell">
      ${renderTopbar()}
      <main class="generator-layout">
        <section class="generator-panel">
          <h1>Puzzle generator</h1>
          <form id="generator-form">
            <label>
              <span>Theme name</span>
              <input name="title" autocomplete="off" placeholder="Birthday reef" />
            </label>
            <label>
              <span>Words</span>
              <textarea name="words" rows="7" placeholder="coral, shell, tide, pearl, lagoon, anchor, island, dolphin" required></textarea>
            </label>
            <label>
              <span>Bonus word</span>
              <input name="bonus" autocomplete="off" placeholder="treasure" />
            </label>
            <label class="toggle">
              <input type="checkbox" name="twist" />
              <span>Add Zaney Twist paths</span>
            </label>
            <button class="primary" type="submit">Create puzzle</button>
          </form>
        </section>
        <section class="generator-output">
          <div class="output-status">${puzzleCount().toLocaleString()} built-in finishable puzzles. Custom puzzles are validated before sharing.</div>
          <pre id="puzzle-output"></pre>
          <button data-action="copy-puzzle" disabled>Copy JSON</button>
          <a class="custom-link" href="#" hidden>Play custom puzzle</a>
          <a class="custom-link book-studio-link" href="#book-exporter">Open Book Studio</a>
        </section>
      </main>
    </div>
  `;
}

function renderBookPage(plan, pageNumber, content, options = {}) {
  const side = pageNumber % 2 ? "recto" : "verso";
  const classes = ["book-page", side, options.className || ""].filter(Boolean).join(" ");
  const runningHead = options.section
    ? `<div class="book-running-head">${escapeHtml(side === "verso" ? plan.config.title : options.section)}</div>`
    : "";
  const pageNumberHtml = options.showNumber === false ? "" : `<div class="book-folio">${pageNumber}</div>`;
  return `
    <article class="${classes}" data-book-page="${pageNumber}">
      ${runningHead}
      ${content}
      ${pageNumberHtml}
    </article>
  `;
}

function renderTitlePage(plan) {
  const { title, subtitle, subtitleMode, series, volume, author, imprint } = plan.config;
  const subtitleHtml = escapeHtml(subtitle);
  const printSubtitle = subtitleMode === "auto" ? subtitleHtml.replaceAll(" · ", "&nbsp;·&nbsp;") : subtitleHtml;
  const age = plan.config.audience === "kids" ? KIDS_AGE_BANDS[plan.config.ageBand].label : "";
  const dense = title.length > 65 || title.length + subtitle.length + series.length + author.length + imprint.length > 285;
  return `
    <div class="book-title-page${dense ? " book-title-dense" : ""}">
      <div class="book-title-block">
        <p class="book-kicker">${escapeHtml(series)}<br />Volume ${volume}${age ? ` · ${age}` : ""}</p>
        <span class="book-brand-mark" aria-hidden="true"><i></i><i></i><i></i></span>
        <h1>${escapeHtml(title)}</h1>
        <p class="book-subtitle">${printSubtitle}</p>
        <p class="book-author">${escapeHtml(author)}</p>
      </div>
      <div class="book-imprint">${escapeHtml(imprint)}</div>
    </div>
  `;
}

function renderLegalPage(plan) {
  const year = new Date(plan.createdAt).getFullYear();
  return `
    <div class="book-legal-page">
      <div>
        <p class="legal-title">${escapeHtml(plan.config.title)}</p>
        <p>Copyright © ${year} ${escapeHtml(plan.config.author)}. All rights reserved.</p>
        <p>Published by ${escapeHtml(plan.config.imprint)}.</p>
        <p>No part of this book may be reproduced or distributed without permission, except brief quotations used in reviews.</p>
      </div>
    </div>
  `;
}

function renderGuideExample({ word, grid, path, caption }) {
  const example = {
    size: grid.length,
    grid: grid.map((row) => [...row]),
    words: [{ path: path.map(([row, col]) => ({ row, col })) }],
  };
  return `
    <figure class="book-guide-example">
      <div class="book-guide-example-head">Example · ${escapeHtml(word)}</div>
      ${renderPrintGrid(example, true)}
      <figcaption>${escapeHtml(caption)}</figcaption>
    </figure>
  `;
}

function kidsGuide(profile, typeKey, ascending) {
  if (typeKey === "twist") {
    return {
      overview: "Some words turn a corner. Follow the letters without skipping any squares.",
      rules: ["Find the first letter of a word.", "Move along a row or column. If the next letter is not ahead, look to either side.", "Draw a line through the word. It can turn once."],
      example: BOOK_TYPES.twist.guide.example,
      tip: "Some words go in a straight line. Check those first.",
    };
  }
  return {
    overview: ascending ? "Start with the easy puzzles. Read the directions above each grid as you go." : profile.instruction,
    rules: ["Pick a word from the list.", "Find its first letter. Follow the letters in order.", "Circle the word, then cross it off the list."],
    example: {
      word: "CAT",
      grid: ["BIRD", "CATS", "MULE", "FROG"],
      path: [[1, 0], [1, 1], [1, 2]],
      caption: "Start at C. Read right to find CAT.",
    },
    tip: profile.bonus ? "After the list, try to find the hidden bonus word." : "Try looking across each row, one at a time.",
  };
}

function renderTypeGuidePage(plan, typeKey) {
  const type = BOOK_TYPES[typeKey];
  const profile = plan.config.audience === "kids" ? KIDS_AGE_BANDS[plan.config.ageBand] : null;
  const guide = profile ? kidsGuide(profile, typeKey, plan.config.difficulty === "ascending") : type.guide;
  const label = profile && typeKey === "daily" ? "Word Search" : type.label;
  return `
    <div class="book-front-copy">
      <span class="book-section-label">How to play</span>
      <h2>${escapeHtml(label)}</h2>
      <p class="book-lede">${escapeHtml(guide.overview)}</p>
      <div class="book-guide-layout">
        <ol class="book-steps">
          ${guide.rules.map((rule) => `<li>${escapeHtml(rule)}</li>`).join("")}
        </ol>
        ${renderGuideExample(guide.example)}
      </div>
      <p class="book-guide-tip"><strong>Tip.</strong> ${escapeHtml(guide.tip)}</p>
    </div>
  `;
}

function renderContentsPage(plan) {
  const firstPuzzle = plan.pages.frontMatterPages + 1;
  const firstSolution = firstPuzzle + plan.puzzles.length + plan.pages.sectionSpacerPages;
  const guides = plan.config.types.map((key, index) => [
    plan.config.audience === "kids" && key === "daily" ? "Word Search" : BOOK_TYPES[key].label, 4 + index,
  ]);
  const topics = [...new Set(plan.puzzles.map((puzzle) => puzzle.themeLabel))].sort((a, b) => a.localeCompare(b));
  const listedTopics = topics.slice(0, 36);
  const puzzleSections = [[`Puzzles 1-${plan.puzzles.length}`, firstPuzzle]];
  if (plan.config.difficulty === "ascending") {
    puzzleSections.length = 0;
    for (const [index, puzzle] of plan.puzzles.entries()) {
      if (puzzle.difficulty === plan.puzzles[index - 1]?.difficulty) continue;
      puzzleSections.push([`${PUZZLE_DIFFICULTIES[puzzle.difficulty].label} puzzles`, firstPuzzle + index]);
    }
  }
  const contentsLine = ([label, page]) => `<li><span>${escapeHtml(label)}</span><i aria-hidden="true"></i><span>${page}</span></li>`;
  return `
    <div class="book-front-copy book-contents">
      <h2>Contents</h2>
      <div class="book-contents-sections">
        <section>
          <h3 class="book-section-label">How to play</h3>
          <ul class="book-contents-list">${guides.map(contentsLine).join("")}</ul>
        </section>
        <ul class="book-contents-list book-contents-main">
          ${[...puzzleSections, ["Solutions", firstSolution]].map(contentsLine).join("")}
        </ul>
      </div>
      <section class="book-topics">
        <h3 class="book-section-label">${topics.length > listedTopics.length ? `Featured topics · ${topics.length} in this volume` : "Topics in this volume"}</h3>
        <ul>${listedTopics.map((topic) => `<li>${escapeHtml(topic)}</li>`).join("")}</ul>
      </section>
    </div>
  `;
}

// Join adjacent letters with equal directions into one rounded highlight.
function renderWordTrace(path, size, bonus = false) {
  const segments = [];
  let start = path[0];
  for (let index = 1; index < path.length; index += 1) {
    const end = path[index];
    const previous = path[index - 1];
    const next = path[index + 1];
    const dx = end.col - previous.col;
    const dy = end.row - previous.row;
    if (next && next.col - end.col === dx && next.row - end.row === dy) continue;
    const x = ((start.col + 0.5) / size) * 100;
    const y = ((start.row + 0.5) / size) * 100;
    const length = (Math.hypot(end.col - start.col, end.row - start.row) / size) * 100;
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
    segments.push(`<i style="--trace-x:${x}%;--trace-y:${y}%;--trace-length:${length}%;--trace-angle:${angle}deg"></i>`);
    start = end;
  }
  return `<span class="word-trace${bonus ? " word-trace-bonus" : ""}">${segments.join("")}</span>`;
}

function renderPrintGrid(puzzle, solution = false) {
  const traces = solution
    ? `<div class="word-traces" aria-hidden="true">${puzzle.words.map(({ path }) => renderWordTrace(path, puzzle.size)).join("")}${puzzle.bonus ? renderWordTrace(puzzle.bonus.path, puzzle.size, true) : ""}</div>`
    : "";
  return `
    <div class="print-letter-grid ${solution ? "solution-grid" : ""}" style="--print-grid-size:${puzzle.size}">
      ${traces}
      ${puzzle.grid.flat().map((letter) => `<span>${letter.toUpperCase()}</span>`).join("")}
    </div>
  `;
}

function renderPuzzlePage(puzzle) {
  const words = puzzle.words.map(({ label }) => label).sort();
  const difficulty = PUZZLE_DIFFICULTIES[puzzle.difficulty]?.label;
  return `
    <div class="print-puzzle">
      <header class="print-puzzle-head">
        <div class="print-puzzle-meta"><span>Puzzle ${puzzle.number}</span><span>${escapeHtml(puzzle.typeLabel)}${difficulty ? ` · ${difficulty}` : ""}</span></div>
        <h2>${escapeHtml(puzzle.themeLabel)}</h2>
        <p class="print-instruction">${escapeHtml(puzzle.typeInstruction)}</p>
      </header>
      <div class="puzzle-board">${renderPrintGrid(puzzle)}</div>
      <div class="print-word-panel">
        <h3>Words to find</h3>
        <ul class="print-word-list">
          ${words.map((word) => `<li>${escapeHtml(word)}</li>`).join("")}
        </ul>
        ${puzzle.bonus ? `<p><strong>Bonus.</strong> Find one unlisted ${puzzle.bonus.word.length}-letter word.</p>` : ""}
      </div>
    </div>
  `;
}

function renderSolutionTile(puzzle) {
  return `
    <section class="solution-tile">
      <h3>${puzzle.number}. ${escapeHtml(puzzle.themeLabel)}</h3>
      ${renderPrintGrid(puzzle, true)}
      ${puzzle.bonus ? `<p>Bonus · <strong>${escapeHtml(puzzle.bonus.label)}</strong></p>` : ""}
    </section>
  `;
}

function* renderBookPages(plan) {
  let pageNumber = 1;
  yield renderBookPage(plan, pageNumber++, renderTitlePage(plan), { showNumber: false });
  yield renderBookPage(plan, pageNumber++, renderLegalPage(plan), { showNumber: false });
  yield renderBookPage(plan, pageNumber++, renderContentsPage(plan), { className: "contents-book-page" });
  for (const typeKey of plan.config.types) {
    yield renderBookPage(plan, pageNumber++, renderTypeGuidePage(plan, typeKey), { className: `howto-book-page type-guide-${typeKey}` });
  }

  for (const puzzle of plan.puzzles) {
    yield renderBookPage(plan, pageNumber++, renderPuzzlePage(puzzle), { className: "puzzle-page", section: "Puzzles" });
  }

  for (let index = 0; index < plan.pages.sectionSpacerPages; index += 1) {
    yield renderBookPage(plan, pageNumber++, "", { showNumber: false });
  }

  yield renderBookPage(
    plan,
    pageNumber++,
    `<div class="solution-divider"><h2>Solutions</h2><p>Follow the marked paths to check your answers.${plan.puzzles.some(({ bonus }) => bonus) ? " The darker path marks the bonus word." : ""}</p></div>`,
    { className: "solution-divider-page" },
  );

  for (let index = 0; index < plan.puzzles.length; index += plan.pages.solutionsPerPage) {
    const chunk = plan.puzzles.slice(index, index + plan.pages.solutionsPerPage);
    const first = chunk[0].number;
    const range = chunk.length === 1 ? first : `${first}-${chunk.at(-1).number}`;
    yield renderBookPage(
      plan,
      pageNumber++,
      `<div class="solutions-page"><h2>${chunk.length === 1 ? "Solution" : "Solutions"} ${range}</h2><div class="solution-grid-layout count-${plan.pages.solutionsPerPage}">${chunk.map(renderSolutionTile).join("")}</div></div>`,
      { className: "solutions-book-page", section: "Answer key" },
    );
  }

  for (let index = 0; index < plan.pages.paddingPages; index += 1) {
    const notes = index === 0
      ? `<div class="notes-page"><h2>Notes</h2>${Array.from({ length: 10 }, () => "<i></i>").join("")}</div>`
      : "";
    yield renderBookPage(plan, pageNumber++, notes, { showNumber: index === 0 });
  }

  if (pageNumber - 1 !== plan.pages.pageCount) {
    throw new Error(`Page-plan mismatch: expected ${plan.pages.pageCount}, rendered ${pageNumber - 1}.`);
  }
}

function appendBookPreviewPages(preview, limit = 8) {
  const pages = [];
  while (pages.length < limit) {
    const next = preview.pages.next();
    if (next.done) break;
    pages.push(next.value);
  }
  if (pages.length) preview.node.insertAdjacentHTML("beforeend", pages.join(""));
  return pages.length === limit;
}

function mountBookPreview(plan) {
  const node = $(".book-pages");
  const frame = $(".book-preview-frame");
  const updateScale = () => {
    const style = getComputedStyle(frame);
    const width = frame.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    node.style.setProperty("--book-preview-scale", Math.min(1, width / ((plan?.pages.paper.width ?? 6) * 96)));
  };
  const resize = new ResizeObserver(updateScale);
  resize.observe(frame);
  const preview = { node, resize, ready: Promise.resolve() };
  bookPreview = preview;
  if (!plan) return;

  preview.pages = renderBookPages(plan);
  preview.ready = new Promise((resolve, reject) => {
    const renderBatch = () => {
      try {
        if (node.isConnected && appendBookPreviewPages(preview)) {
          setTimeout(renderBatch, 0);
        } else {
          preview.pages = null;
          resolve();
        }
      } catch (error) {
        reject(error);
      }
    };
    renderBatch();
  });
  preview.ready.catch((error) => {
    if (node.isConnected) $(".book-status").textContent = error.message;
  });
}

function updateBookPageStyle(plan) {
  let node = $("#book-page-size");
  if (!node) {
    node = document.createElement("style");
    node.id = "book-page-size";
    document.head.append(node);
  }
  node.textContent = `@page { size: ${plan.pages.paper.width}in ${plan.pages.paper.height}in; margin: 0; }`;
}

function configForLibraryEntry(entry) {
  return entry?.config || {
    ...DEFAULT_BOOK_CONFIG,
    title: entry?.title || DEFAULT_BOOK_CONFIG.title,
    subtitle: entry?.subtitle,
    subtitleMode: undefined,
    series: entry?.series || DEFAULT_BOOK_CONFIG.series,
    volume: entry?.volume || 1,
    trim: entry?.trim || DEFAULT_BOOK_CONFIG.trim,
    ink: entry?.ink || DEFAULT_BOOK_CONFIG.ink,
    puzzleCount: entry?.puzzleCount || entry?.signatures?.length || DEFAULT_BOOK_CONFIG.puzzleCount,
  };
}

function nextVolumeForEdition(source) {
  const used = new Set(bookRegistry.map(({ bookKey }) => bookKey));
  for (let offset = 1; offset <= 999; offset += 1) {
    const volume = (source.volume + offset - 1) % 999 + 1;
    if (!used.has(bookKeyFor({ ...source, volume }))) return volume;
  }
  throw new Error("All 999 volumes are used in this series and edition. Choose a different series to start another book.");
}

function renderTrimOptions(selected) {
  const groups = ["Regular", "Large"];
  return groups
    .map((group) => {
      const options = Object.entries(TRIM_SIZES)
        .filter(([, trim]) => trim.group === group)
        .map(([key, trim]) => `<option value="${key}" ${selected === key ? "selected" : ""}>${trim.label}${trim.recommended ? " · Recommended" : ""}</option>`)
        .join("");
      return `<optgroup label="KDP ${group} trim sizes">${options}</optgroup>`;
    })
    .join("");
}

function bookStatusLabel(entry) {
  return { exported: "PDF exported", imported: "Imported", saved: "Saved" }[entry?.status] || "Saved";
}

function renderBookLibrary() {
  const entries = [...bookRegistry].sort((a, b) => {
    const seriesOrder = String(a.series || "").localeCompare(String(b.series || ""));
    return seriesOrder || (Number(a.volume) || 0) - (Number(b.volume) || 0);
  });
  return `
    <section class="book-library" aria-label="Created books library">
      <header>
        <div><span>Created books</span><strong>${entries.length} ${entries.length === 1 ? "book" : "books"}</strong></div>
        <button type="button" data-action="new-library-book">+ New book</button>
      </header>
      <div class="book-library-list">
        ${entries.length
          ? entries.map((entry) => {
            const trim = TRIM_SIZES[entry.trim || entry.config?.trim];
            const active = activeBookKey === entry.bookKey;
            const age = entry.config?.audience === "kids" ? KIDS_AGE_BANDS[entry.config.ageBand]?.label : "";
            return `
              <article class="book-library-card ${active ? "active" : ""}">
                <div class="library-book-spine" aria-hidden="true"></div>
                <div class="library-book-copy">
                  <span>${escapeHtml(entry.series)} · Volume ${entry.volume}</span>
                  <strong>${escapeHtml(entry.title)}</strong>
                  ${entry.config?.subtitle ? `<p>${escapeHtml(entry.config.subtitle)}</p>` : ""}
                  <small>${age ? `${age} · ` : ""}${trim?.label || "KDP trim"} · ${entry.config?.bleed === "full" || entry.bleed === "full" ? "Bleed" : "No bleed"} · ${entry.puzzleCount || entry.signatures?.length || 0} puzzles · ${entry.pageCount || "–"} pages</small>
                </div>
                <div class="library-book-actions">
                  <span class="library-status ${escapeHtml(entry.status || "saved")}">${bookStatusLabel(entry)}</span>
                  <button type="button" data-open-book="${escapeHtml(entry.bookKey)}">Open</button>
                  <button type="button" data-duplicate-book="${escapeHtml(entry.bookKey)}">Duplicate</button>
                </div>
              </article>
            `;
          }).join("")
          : `<div class="book-library-empty"><strong>Your series starts here.</strong><span>Save this book and it will appear in the library with its protected puzzle register.</span></div>`}
      </div>
    </section>
  `;
}

function renderBookStudio() {
  if (!bookPlan && !bookDraft) {
    const latest = [...bookRegistry].sort((a, b) => String(b.updatedAt || b.exportedAt || "").localeCompare(String(a.updatedAt || a.exportedAt || "")))[0];
    if (latest) {
      bookPlan = createBookPlan(configForLibraryEntry(latest), bookRegistry);
      activeBookKey = latest.bookKey;
    } else {
      bookPlan = createBookPlan(DEFAULT_BOOK_CONFIG, bookRegistry);
    }
  }
  if (!bookDraft) updateBookPageStyle(bookPlan);
  const config = bookDraft ?? bookPlan.config;
  const pages = bookDraft ? null : bookPlan.pages;
  const trim = TRIM_SIZES[config.trim];
  const style = [
    `--book-width:${pages?.paper.width ?? trim.width}in`,
    `--book-height:${pages?.paper.height ?? trim.height}in`,
    `--book-inside:${pages?.margins.inside ?? 0.5}in`,
    `--book-outside:${pages?.margins.outside ?? 0.45}in`,
    `--book-top:${pages?.margins.top ?? 0.58}in`,
    `--book-bottom:${pages?.margins.bottom ?? 0.58}in`,
    `--book-bleed-bottom:${pages?.bleed.bottom ?? 0}in`,
  ].join(";");

  return `
    <div class="shell book-studio-shell">
      ${renderBookTopbar()}
      <main class="book-studio">
        <aside class="book-controls">
          ${renderBookLibrary()}
          <p class="book-draft-notice" role="status" ${bookDraft ? "" : "hidden"}>${bookDraft ? `New draft · Volume ${config.volume}. Name your book and build its interior.` : ""}</p>
          <form id="book-form">
            <fieldset>
              <legend>Book identity</legend>
              <label><span>Title</span><input name="title" value="${escapeHtml(config.title)}" required /></label>
              <label><span>Subtitle</span><textarea name="subtitle" rows="2" maxlength="${BOOK_SUBTITLE_LIMIT}" aria-describedby="book-subtitle-help"${config.subtitleMode === "auto" ? " readonly" : ""}>${escapeHtml(config.subtitle)}</textarea></label>
              <input type="hidden" name="subtitleMode" value="${config.subtitleMode}" />
              <div class="book-field-actions">
                <button type="button" data-action="toggle-subtitle"></button>
                <p class="book-field-help" id="book-subtitle-help"></p>
              </div>
              <div class="book-form-row identity-fields">
                <label><span>Series</span><input name="series" value="${escapeHtml(config.series)}" required /></label>
                <label><span>Volume</span><input name="volume" type="number" min="1" max="999" value="${config.volume}" /></label>
              </div>
              <div class="book-form-row">
                <label><span>Author / creator</span><input name="author" value="${escapeHtml(config.author)}" /></label>
                <label><span>Imprint</span><input name="imprint" value="${escapeHtml(config.imprint)}" /></label>
              </div>
            </fieldset>

            <fieldset>
              <legend>Print format</legend>
              <div class="book-form-row print-fields">
                <label class="trim-field"><span>Amazon KDP trim size</span><select name="trim">${renderTrimOptions(config.trim)}</select></label>
                <label><span>Page edges</span><select name="bleed"><option value="none" ${config.bleed === "none" ? "selected" : ""}>No bleed</option><option value="full" ${config.bleed === "full" ? "selected" : ""}>Full bleed</option></select></label>
                <label><span>Interior ink</span><select name="ink"><option value="bw" ${config.ink === "bw" ? "selected" : ""}>Black & white</option><option value="color" ${config.ink === "color" ? "selected" : ""}>Premium color</option></select></label>
              </div>
              ${pages ? `<p class="trim-guidance"><strong>${trim.group} trim · ${config.bleed === "full" ? "Full PDF size with blank bleed buffer" : "No bleed"}</strong><span>Finished book ${trim.width} × ${trim.height} in · PDF ${pages.paper.width} × ${pages.paper.height} in · all printable content remains inside the trim safety zone</span></p>` : ""}
              <div class="book-form-row identity-fields">
                <label><span>Brand style</span><select name="brand" aria-describedby="book-brand-help">${Object.entries(BRAND_STYLES).map(([key, brand]) => `<option value="${key}" ${config.brand === key ? "selected" : ""}>${brand.label}</option>`).join("")}</select></label>
                <label><span>Puzzles</span><input name="puzzleCount" type="number" min="20" max="${MAX_BOOK_PUZZLES}" value="${config.puzzleCount}" /></label>
              </div>
              <p class="book-field-help" id="book-brand-help" aria-live="polite"></p>
            </fieldset>

            <fieldset>
              <legend>Puzzle styles</legend>
              <div class="book-form-row">
                <label><span>Audience</span><select name="audience"><option value="general" ${config.audience === "general" ? "selected" : ""}>General</option><option value="kids" ${config.audience === "kids" ? "selected" : ""}>Kids</option></select></label>
                <label id="book-age-field"><span>Age band</span><select name="ageBand" aria-describedby="book-age-help">${Object.entries(KIDS_AGE_BANDS).map(([key, band]) => `<option value="${key}" ${config.ageBand === key ? "selected" : ""}>${band.label}</option>`).join("")}</select></label>
              </div>
              <div class="book-check-grid type-checks" id="book-style-options"></div>
              <label><span>Difficulty</span><select name="difficulty" aria-describedby="book-difficulty-help"></select></label>
              <p class="book-field-help" id="book-difficulty-help"></p>
              <p class="book-field-help" id="book-age-help"></p>
            </fieldset>

            <fieldset>
              <legend id="book-topic-legend">Topics</legend>
              <label><span>Search topics</span><input type="search" id="book-topic-search" autocomplete="off" /></label>
              <div class="book-topic-controls">
                <button type="button" data-select-topics="all">Select all</button>
                <button type="button" data-select-topics="none">Clear</button>
                <span id="book-topic-count" aria-live="polite">${config.themes.length} selected</span>
              </div>
              <div class="book-check-grid theme-checks" id="book-topic-options"></div>
              <p class="book-field-help" id="book-topic-empty" hidden>No matching topics.</p>
              <div class="book-field-actions">
                <p class="book-field-help" id="book-topic-help" aria-live="polite"></p>
                <button type="button" data-action="fit-topic-count" hidden>Fit all topics</button>
              </div>
            </fieldset>
            <button class="primary book-build-button" type="submit">${bookDraft ? "Build interior" : "Build fresh interior"}</button>
          </form>

          ${pages ? `<div class="book-production-card">
            <div><span>Interior</span><strong>${pages.pageCount} pages</strong></div>
            <div><span>Safe gutter</span><strong>${pages.margins.inside.toFixed(3)} in</strong></div>
            <div><span>How-to pages</span><strong>${pages.instructionPages}</strong></div>
            <div><span>Repeat check</span><strong>${bookPlan.repeatCheck.duplicates === 0 ? "Clear" : "Review"}</strong></div>
          </div>` : ""}
          <p class="book-status" role="status">${pages ? `${bookPlan.puzzles.length} finishable puzzles · 0 repeats · ${bookPlan.repeatCheck.comparedAgainstPuzzles} earlier puzzle signatures checked` : ""}</p>
          <p class="book-draft-notice" id="book-proof-status" role="status" hidden>Settings changed. Build the interior to update the proof before saving or exporting.</p>
          <div class="book-export-actions">
            <button type="button" data-action="save-library-book" ${bookDraft ? "disabled" : ""}>Save to book library</button>
            <button class="primary" type="button" data-action="export-book" ${bookDraft ? "disabled" : ""}>Export print PDF</button>
            <button type="button" data-action="download-manifest" ${bookDraft ? "disabled" : ""}>Download production manifest</button>
            <label class="manifest-import"><span>Restore no-repeat history</span><input type="file" accept="application/json,.json" data-action="import-manifest" /></label>
          </div>
          <div class="print-help"><strong>PDF handoff</strong><span>The export opens the system print dialog. Choose “Save as PDF”, use 100% scale, keep headers and footers off, and retain the exact page size.${config.bleed === "full" ? " The added bleed bands remain blank, with all text and artwork held safely inside trim. Select Bleed in KDP's Paperback Content settings." : " Select No bleed in KDP's Paperback Content settings."}</span></div>
        </aside>

        <section class="book-preview-frame" aria-label="Book interior preview">
          <div class="preview-toolbar"><div><span>${bookDraft ? "New draft" : "Live interior proof"}</span><strong>${escapeHtml(config.title)}</strong></div><div><span id="book-preview-brand"></span><span id="book-preview-ink"></span>${pages ? `<span>${trim.label}</span><span>${config.bleed === "full" ? "Blank bleed buffer" : "No bleed"}</span><span>${pages.pageCount} pages</span>` : ""}</div></div>
          <div class="book-pages layout-${trim.layout} bleed-${config.bleed}${config.audience === "kids" ? " kids-book" : ""}" style="${style}">${pages ? "" : `<div class="book-draft-preview"><span class="book-brand-mark" aria-hidden="true"><i></i><i></i><i></i></span><h2>${escapeHtml(config.title)}</h2><p>${escapeHtml(config.subtitle)}</p></div>`}</div>
        </section>
      </main>
    </div>
  `;
}

function updateBookBrand(form) {
  const brandKey = form.elements.brand.value;
  const brand = BRAND_STYLES[brandKey];
  const ink = form.elements.ink.value;
  const config = bookDraft ?? bookPlan.config;
  config.brand = brandKey;
  config.ink = ink;
  if (!bookDraft) {
    bookPlan.brand = brand;
    bookPlan.pages.maxPages = bookPlan.pages.trim.maxPages[ink];
  }

  const preview = $(".book-pages");
  preview.dataset.brand = brandKey;
  preview.dataset.ink = ink;
  for (const color of ["ink", "accent", "highlight", "soft"]) {
    preview.style.setProperty(`--brand-${color}`, brand[color]);
  }
  preview.style.setProperty("--brand-heading", `"${brand.headingFont}"`);
  preview.style.setProperty("--brand-heading-weight", brand.headingWeight);
  preview.style.setProperty("--brand-body", `"${brand.bodyFont}"`);
  $("#book-preview-brand").textContent = brand.label;
  $("#book-preview-brand").style.setProperty("--preview-accent", brand.accent);
  $("#book-preview-ink").textContent = ink === "color" ? "Premium color" : "B&W";
  $("#book-brand-help").textContent = ink === "color" ? brand.typography : `${brand.typography} · Grayscale`;
  // Start fetching the faces that will be used on off-screen pages, too.
  loadBookFonts(brand).catch(() => {});
}

async function loadBookFonts(brand) {
  const faces = new Set([
    `${brand.headingWeight} 24pt "${brand.headingFont}"`,
    `400 11pt "${brand.bodyFont}"`,
    `italic 400 11pt "${brand.bodyFont}"`,
    `700 11pt "${brand.bodyFont}"`,
    '400 8pt "Zaney Book Sans"',
    '700 8pt "Zaney Book Sans"',
    '600 12pt "Zaney Clear"',
  ]);
  const loaded = await Promise.all([...faces].map((face) => document.fonts.load(face, "Aa0123456789")));
  if (loaded.some((matches) => matches.length === 0)) throw new Error("A print font could not be loaded.");
}

function isGenerator() {
  return location.hash === "#generator";
}

function isBookExporter() {
  return !location.hash || location.hash === "#book-exporter";
}

function parseCustomPuzzle() {
  if (!location.hash.startsWith("#puzzle=")) return null;
  try {
    const payload = JSON.parse(atob(decodeURIComponent(location.hash.replace("#puzzle=", ""))));
    const words = normalizeWords(payload.words || [], 14);
    if (words.length < 6) return null;
    return {
      id: payload.id || `custom-${Date.now()}`,
      seed: payload.seed || "custom",
      title: payload.title || "Custom search",
      themeKey: THEMES[payload.themeKey] ? payload.themeKey : "ocean",
      words,
      bonus: normalizeWords([payload.bonus || ""], 14)[0],
      size: Number(payload.size) || 12,
      twist: Boolean(payload.twist),
    };
  } catch {
    return null;
  }
}

function render() {
  bookPreview?.resize.disconnect();
  bookPreview = null;
  if (isGenerator()) {
    stopTimer();
    $("#app").innerHTML = renderGenerator();
    bindEvents();
    return;
  }

  if (isBookExporter()) {
    stopTimer();
    $("#app").innerHTML = renderBookStudio();
    bindEvents();
    mountBookPreview(bookDraft ? null : bookPlan);
    return;
  }

  const custom = parseCustomPuzzle();
  const shouldCreate = !state || (custom ? state.puzzle.id !== custom.id : state.custom || state.mode !== settings.mode);
  if (shouldCreate) createGame(custom);
  $("#app").innerHTML = renderGame();
  bindEvents();
}

function updateSetting(key, value) {
  settings = { ...settings, [key]: value };
  saveJson(STORAGE.settings, settings);
  createGame();
  render();
}

function bindEvents() {
  $$("[data-mode]").forEach((button) => {
    button.addEventListener("click", () => updateSetting("mode", button.dataset.mode));
  });

  $$("[data-setting]").forEach((control) => {
    control.addEventListener("change", () => updateSetting(control.dataset.setting, control.value));
  });

  $$("[data-action='new']").forEach((button) => {
    button.addEventListener("click", () => {
      if (settings.mode === "daily") settings.mode = "relax";
      createGame();
      render();
    });
  });

  $$("[data-action='share']").forEach((button) => button.addEventListener("click", shareGame));

  const grid = $(".letter-grid");
  if (grid) {
    grid.addEventListener("pointerdown", handlePointerDown);
    grid.addEventListener("pointermove", handlePointerMove);
  }

  const form = $("#generator-form");
  if (form) form.addEventListener("submit", handleGenerator);

  const copy = $("[data-action='copy-puzzle']");
  if (copy) copy.addEventListener("click", copyPuzzleJson);

  const bookForm = $("#book-form");
  if (bookForm) {
    bookForm.addEventListener("submit", handleBookBuild);
    for (const field of [bookForm.elements.brand, bookForm.elements.ink]) {
      field.addEventListener("change", () => {
        if (bookDraft || bookForm.elements.audience.value === bookPlan.config.audience) updateBookBrand(bookForm);
      });
    }
    bindBookAudienceControls(bookForm);
    updateBookBrand(bookForm);
    bindBookSetup(bookForm);
  }

  const exportBookButton = $("[data-action='export-book']");
  if (exportBookButton) exportBookButton.addEventListener("click", exportBookPdf);

  const manifestButton = $("[data-action='download-manifest']");
  if (manifestButton) manifestButton.addEventListener("click", downloadBookManifest);

  const manifestInput = $("[data-action='import-manifest']");
  if (manifestInput) manifestInput.addEventListener("change", importBookManifest);

  const saveBookButton = $("[data-action='save-library-book']");
  if (saveBookButton) saveBookButton.addEventListener("click", saveCurrentBook);

  $(".book-studio")?.addEventListener("click", handleBookLibraryClick);
}

function bindBookAudienceControls(form) {
  const topicOptions = $("#book-topic-options", form);
  const styleOptions = $("#book-style-options", form);
  const search = $("#book-topic-search", form);
  const config = bookDraft ?? bookPlan.config;
  const choicesByAudience = new Map([[config.audience, config.themes]]);
  const difficultyByAudience = new Map([[config.audience, config.difficulty]]);
  const brandByAudience = new Map([[config.audience, config.brand]]);
  const stylesByPreset = new Map([[config.audience === "kids" ? config.ageBand : "general", config.types]]);
  const difficultySelect = form.elements.difficulty;
  let visibleAudience = config.audience;
  let visiblePreset = config.audience === "kids" ? config.ageBand : "general";

  function filterTopics() {
    const query = search.value.trim().toLowerCase();
    const items = $$("[data-topic]", topicOptions);
    for (const item of items) item.hidden = !item.textContent.toLowerCase().includes(query);
    $("#book-topic-empty", form).hidden = items.some((item) => !item.hidden);
  }

  function updateDifficultyHelp() {
    const options = visibleAudience === "kids" ? KIDS_DIFFICULTY_OPTIONS : BOOK_DIFFICULTY_OPTIONS;
    $("#book-difficulty-help", form).textContent = options[difficultySelect.value].description;
  }

  function renderAudience() {
    const audience = form.elements.audience.value;
    const kids = audience === "kids";
    const profile = kids ? KIDS_AGE_BANDS[form.elements.ageBand.value] : null;
    visibleAudience = audience;
    visiblePreset = kids ? form.elements.ageBand.value : "general";
    const types = profile?.types ?? DEFAULT_BOOK_CONFIG.types;
    const selectedTypes = stylesByPreset.get(visiblePreset) ?? (kids ? ["daily"] : types);
    const catalogue = kids ? KIDS_TOPICS : THEMES;
    const topics = Object.entries(catalogue).sort(([, a], [, b]) => a.label.localeCompare(b.label));
    const selectedTopics = new Set(choicesByAudience.get(audience) ?? Object.keys(catalogue));

    $("#book-age-field", form).hidden = !kids;
    $("#book-age-help", form).hidden = !kids;
    $("#book-age-help", form).textContent = profile?.help ?? "";
    const difficultyOptions = kids ? KIDS_DIFFICULTY_OPTIONS : BOOK_DIFFICULTY_OPTIONS;
    const difficulty = difficultyByAudience.get(audience) ?? "standard";
    difficultySelect.innerHTML = Object.entries(difficultyOptions)
      .map(([key, option]) => `<option value="${key}" ${key === difficulty ? "selected" : ""}>${option.label}</option>`).join("");
    updateDifficultyHelp();
    $("#book-topic-legend", form).textContent = `${kids ? "Kids topics" : "Topics"} · ${topics.length}`;
    styleOptions.innerHTML = types.map((key) => `<label><input type="checkbox" name="types" value="${key}" ${selectedTypes.includes(key) ? "checked" : ""}/><span>${kids && key === "daily" ? "Word Search" : BOOK_TYPES[key].label}</span></label>`).join("");
    topicOptions.innerHTML = topics.map(([key, topic]) => `<label data-topic><input type="checkbox" name="themes" value="${key}" ${selectedTopics.has(key) ? "checked" : ""}/><span>${escapeHtml(topic.label)}</span></label>`).join("");
    filterTopics();
  }

  function changeAudience() {
    choicesByAudience.set(visibleAudience, $$("input:checked", topicOptions).map((box) => box.value));
    difficultyByAudience.set(visibleAudience, difficultySelect.value);
    stylesByPreset.set(visiblePreset, $$("input:checked", styleOptions).map((box) => box.value));
    const audience = form.elements.audience.value;
    if (visibleAudience !== audience) {
      brandByAudience.set(visibleAudience, form.elements.brand.value);
      form.elements.brand.value = brandByAudience.get(audience) ?? (audience === "kids" ? "kids" : "original");
      search.value = "";
      // Audience is pending until rebuild. Leave the current interior and brand in place.
      $("#book-brand-help", form).textContent = "Build the interior to apply the audience and its selected brand.";
    }
    renderAudience();
    if (bookDraft) updateBookBrand(form);
  }

  form.elements.audience.addEventListener("change", changeAudience);
  form.elements.ageBand.addEventListener("change", changeAudience);
  difficultySelect.addEventListener("change", updateDifficultyHelp);
  search.addEventListener("input", filterTopics);
  for (const button of $$("[data-select-topics]", form)) {
    button.addEventListener("click", () => {
      for (const box of $$("input", topicOptions)) box.checked = button.dataset.selectTopics === "all";
      updateBookSetup(form);
    });
  }
  renderAudience();
}

function cellFromEvent(event) {
  const target = document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-cell]");
  if (!target) return null;
  const [row, col] = target.dataset.cell.split(",").map(Number);
  return { row, col };
}

function handlePointerDown(event) {
  const cell = event.target.closest("[data-cell]");
  if (!cell || !canSelect()) return;
  event.preventDefault();
  const [row, col] = cell.dataset.cell.split(",").map(Number);
  selecting = true;
  state.selected = [{ row, col }];
  paintSelection();
}

function handlePointerMove(event) {
  if (!selecting) return;
  const cell = cellFromEvent(event);
  if (cell) addSelection(cell);
}

function handlePointerUp() {
  if (!selecting) return;
  selecting = false;
  finishSelection();
}

function handleGenerator(event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const words = normalizeWords(String(form.get("words") || "").split(/[\s,]+/), 14);
  const output = $("#puzzle-output");
  const copy = $("[data-action='copy-puzzle']");
  const link = $(".custom-link");

  if (words.length < 6) {
    output.textContent = "Add at least 6 words, each 4 to 14 letters.";
    return;
  }

  const puzzle = {
    id: `custom-${todayId()}-${words[0]}`,
    seed: `custom-${todayId()}`,
    title: String(form.get("title") || "Custom search").trim(),
    themeKey: settings.theme || "ocean",
    words: words.slice(0, 10),
    bonus: normalizeWords([form.get("bonus") || ""], 14)[0],
    size: Math.max(12, ...words.map((word) => word.length), normalizeWords([form.get("bonus") || ""], 14)[0]?.length || 0),
    twist: Boolean(form.get("twist")),
  };

  const generated = generatePuzzle({
    id: puzzle.id,
    mode: puzzle.twist ? "twist" : "custom",
    seed: puzzle.seed,
    theme: puzzle.themeKey,
    custom: puzzle,
  });

  if (!validatePuzzle(generated)) {
    output.textContent = "This set could not be validated. Try shorter words.";
    return;
  }

  latestPuzzleJson = JSON.stringify({ ...puzzle, placedWords: generated.words, bonusPlacement: generated.bonus }, null, 2);
  output.textContent = latestPuzzleJson;
  copy.disabled = false;
  const compact = { ...puzzle };
  link.href = `#puzzle=${encodeURIComponent(btoa(JSON.stringify(compact)))}`;
  link.hidden = false;
}

async function copyPuzzleJson() {
  if (!latestPuzzleJson) return;
  await navigator.clipboard.writeText(latestPuzzleJson);
  $("[data-action='copy-puzzle']").textContent = "Copied";
}

function bookConfigFromForm(formNode) {
  const form = new FormData(formNode);
  const selectedTopics = new Set(form.getAll("themes"));
  const catalogue = form.get("audience") === "kids" ? KIDS_TOPICS : THEMES;
  const topicOrder = new Set([...(bookDraft ?? bookPlan.config).themes, ...Object.keys(catalogue)]);
  return {
    title: form.get("title"),
    subtitle: form.get("subtitle"),
    subtitleMode: form.get("subtitleMode"),
    series: form.get("series"),
    volume: form.get("volume"),
    author: form.get("author"),
    imprint: form.get("imprint"),
    trim: form.get("trim"),
    bleed: form.get("bleed"),
    ink: form.get("ink"),
    brand: form.get("brand"),
    puzzleCount: form.get("puzzleCount"),
    audience: form.get("audience"),
    ageBand: form.get("ageBand"),
    difficulty: form.get("difficulty"),
    types: form.getAll("types"),
    themes: [...topicOrder].filter((key) => selectedTopics.has(key)),
  };
}

function updateBookSetup(form) {
  const source = bookConfigFromForm(form);
  const config = normalizeBookConfig(source);
  const automatic = source.subtitleMode === "auto";
  const topicCount = source.themes.length;
  const hasPuzzleSelection = topicCount > 0 && source.types.length > 0;
  const subtitle = form.elements.subtitle;
  subtitle.readOnly = automatic;
  if (automatic) subtitle.value = hasPuzzleSelection ? config.subtitle : "";
  const missingSubtitle = !automatic && !subtitle.value.trim();
  subtitle.setCustomValidity(missingSubtitle ? "Enter a subtitle or use the automatic option." : "");
  $("[data-action=toggle-subtitle]", form).textContent = automatic ? "Edit subtitle" : "Use automatic subtitle";
  const subtitleHelp = $("#book-subtitle-help", form);
  let subtitleMessage = "Your wording is kept when book settings change.";
  if (automatic) {
    subtitleMessage = hasPuzzleSelection ? "Based on your puzzle count, audience, styles, topics, and difficulty."
      : "Choose at least one puzzle style and one topic to generate a subtitle.";
  }
  if (subtitleHelp.textContent !== subtitleMessage) subtitleHelp.textContent = subtitleMessage;

  const topicsToFit = Math.min(topicCount, config.puzzleCount);
  const maxTopicsForBook = Math.min(topicCount, MAX_BOOK_PUZZLES);
  const topicSummary = `${topicCount} selected`;
  const topicCountLabel = $("#book-topic-count", form);
  if (topicCountLabel.textContent !== topicSummary) topicCountLabel.textContent = topicSummary;
  const topicMessage = !topicCount ? "Choose at least one topic."
    : topicsToFit < topicCount ? `This book will use ${topicsToFit} of ${topicCount} selected topics, one per puzzle.`
    : "All selected topics will appear in the book.";
  const topicHelp = $("#book-topic-help", form);
  if (topicHelp.textContent !== topicMessage) topicHelp.textContent = topicMessage;
  const fitTopics = $("[data-action=fit-topic-count]", form);
  fitTopics.hidden = config.puzzleCount >= maxTopicsForBook;
  fitTopics.textContent = `Use ${maxTopicsForBook} puzzles`;

  const draftPreview = $(".book-draft-preview");
  if (draftPreview) {
    $("h2", draftPreview).textContent = config.title;
    $("p", draftPreview).textContent = missingSubtitle || (automatic && !hasPuzzleSelection) ? "" : config.subtitle;
    $(".preview-toolbar strong").textContent = config.title;
  }

  const needsBuild = !bookDraft && (form.querySelector(":invalid") || !hasPuzzleSelection
    || Object.entries(config).some(([key, value]) => JSON.stringify(value) !== JSON.stringify(bookPlan.config[key])));
  $("#book-proof-status").hidden = !needsBuild;
  for (const button of $$(".book-export-actions button")) {
    button.disabled = Boolean(bookDraft || needsBuild || button.hasAttribute("aria-busy"));
  }
}

function bindBookSetup(form) {
  form.addEventListener("input", ({ target }) => {
    if (target.matches("textarea, input[type=text], input:not([type]), input[type=number]")) updateBookSetup(form);
  });
  form.addEventListener("change", () => updateBookSetup(form));
  $("[data-action=toggle-subtitle]", form).addEventListener("click", () => {
    const mode = form.elements.subtitleMode;
    mode.value = mode.value === "auto" ? "custom" : "auto";
    updateBookSetup(form);
    if (mode.value === "custom") form.elements.subtitle.focus();
  });
  $("[data-action=fit-topic-count]", form).addEventListener("click", () => {
    const selected = $$("#book-topic-options input:checked", form).length;
    form.elements.puzzleCount.value = Math.min(selected, MAX_BOOK_PUZZLES);
    updateBookSetup(form);
    form.elements.puzzleCount.focus();
  });
  updateBookSetup(form);
}

function afterNextPaint() {
  return new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
}

async function handleBookBuild(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = $(".book-build-button", form);
  if (button.disabled) return;
  const label = button.textContent;
  const status = $(".book-status");
  button.disabled = true;
  button.textContent = "Building interior…";
  try {
    await afterNextPaint();
    if (!form.isConnected || !form.reportValidity()) return;
    const config = bookConfigFromForm(form);
    if (!config.themes.length) throw new Error("Select at least one topic.");
    if (!config.types.length) throw new Error("Select at least one puzzle style.");
    bookPlan = createBookPlan(config, bookRegistry);
    bookDraft = null;
    activeBookKey = bookRegistry.some((entry) => entry.bookKey === bookPlan.bookKey) ? bookPlan.bookKey : null;
    render();
    $(".book-preview-frame")?.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    if (status.isConnected) status.textContent = error.message;
  } finally {
    button.disabled = false;
    button.textContent = label;
  }
}

function registerCurrentBook(status = "saved") {
  if (!bookPlan || bookDraft) return null;
  const existing = bookRegistry.find((entry) => entry.bookKey === bookPlan.bookKey) || null;
  const entry = registryEntryForPlan(bookPlan, status, existing);
  const entries = upsertRegistryEntry(bookRegistry, entry);
  saveJson(STORAGE.books, entries);
  bookRegistry = entries;
  activeBookKey = entry.bookKey;
  const library = $(".book-library");
  const scrollTop = $(".book-library-list", library).scrollTop;
  library.outerHTML = renderBookLibrary();
  $(".book-library-list").scrollTop = scrollTop;
  return entry;
}

function saveCurrentBook() {
  const status = $(".book-status");
  try {
    const entry = registerCurrentBook("saved");
    if (entry) status.textContent = `${entry.title} is saved in your book library with ${entry.signatures.length} protected puzzles.`;
  } catch (error) {
    status.textContent = error.message;
  }
}

function handleBookLibraryClick(event) {
  const button = event.target.closest(".book-library button");
  if (!button) return;
  if (button.dataset.action === "new-library-book") createNewLibraryBook();
  if (button.dataset.openBook) openLibraryBook(button);
  if (button.dataset.duplicateBook) duplicateLibraryBook(button.dataset.duplicateBook);
}

function createNewLibraryBook() {
  const source = normalizeBookConfig(bookConfigFromForm($("#book-form")));
  openNewBookDraft(source, {
    title: source.audience === "kids" ? "Untitled Zaney Word Kids Book" : "Untitled Zaney Word Book",
    subtitleMode: "auto",
  });
}

function openNewBookDraft(source, identity = {}) {
  try {
    bookDraft = normalizeBookConfig({ ...source, ...identity, volume: nextVolumeForEdition(source) });
    activeBookKey = null;
    render();
    const title = $("#book-form").elements.title;
    title.focus();
    title.select();
  } catch (error) {
    const notice = $(".book-draft-notice");
    notice.textContent = error.message;
    notice.hidden = false;
  }
}

async function openLibraryBook(button) {
  const entry = bookRegistry.find((book) => book.bookKey === button.dataset.openBook);
  if (!entry) return;
  button.disabled = true;
  button.textContent = "Opening…";
  try {
    await afterNextPaint();
    if (!button.isConnected) return;
    bookPlan = createBookPlan(configForLibraryEntry(entry), bookRegistry);
    bookDraft = null;
    activeBookKey = entry.bookKey;
    render();
    const status = $(".book-status");
    if (status) status.textContent = `Opened ${entry.title} from the book library.`;
  } catch (error) {
    const status = $(".book-status");
    if (status) status.textContent = error.message;
  } finally {
    button.disabled = false;
    button.textContent = "Open";
  }
}

function duplicateLibraryBook(bookKey) {
  const entry = bookRegistry.find((book) => book.bookKey === bookKey);
  if (!entry) return;
  openNewBookDraft(normalizeBookConfig(configForLibraryEntry(entry)));
}

async function exportBookPdf(event) {
  if (!bookPlan || bookDraft) return;
  const plan = bookPlan;
  const brand = plan.brand;
  const button = event.currentTarget;
  button.disabled = true;
  button.setAttribute("aria-busy", "true");
  button.textContent = "Preparing PDF…";
  try {
    await Promise.all([afterNextPaint(), bookPreview.ready, loadBookFonts(brand)]);
  } catch {
    if (button.isConnected) $(".book-status").textContent = "Could not prepare the interior for printing. Reload Book Studio and try exporting again.";
    return;
  } finally {
    button.removeAttribute("aria-busy");
    button.textContent = "Export print PDF";
    if (button.isConnected) updateBookSetup($("#book-form"));
  }
  if (!button.isConnected || bookPlan !== plan || bookDraft) return;
  if (plan.brand !== brand) {
    $(".book-status").textContent = "The brand changed. Export again to use the selected style.";
    return;
  }
  if (button.disabled) return;
  try {
    if (!registerCurrentBook("exported")) return;
  } catch (error) {
    $(".book-status").textContent = error.message;
    return;
  }
  const originalTitle = document.title;
  document.title = `${slugify(bookPlan.config.title)}-volume-${bookPlan.config.volume}-interior`;
  const restoreTitle = () => {
    document.title = originalTitle;
    window.removeEventListener("afterprint", restoreTitle);
  };
  window.addEventListener("afterprint", restoreTitle);
  window.print();
}

function downloadBookManifest() {
  if (!bookPlan || bookDraft) return;
  const existing = bookRegistry.find((entry) => entry.bookKey === bookPlan.bookKey);
  registerCurrentBook(existing?.status === "exported" ? "exported" : "saved");
  const manifest = manifestForPlan(bookPlan);
  const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: "application/json" });
  const href = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = href;
  link.download = `${bookPlan.bookKey}-manifest.json`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(href);
  const status = $(".book-status");
  if (status) status.textContent = "Manifest downloaded and this volume is now protected by the no-repeat registry.";
}

async function importBookManifest(event) {
  const status = $(".book-status");
  const file = event.currentTarget.files?.[0];
  if (!file) return;
  try {
    const manifest = JSON.parse(await file.text());
    const entry = registryEntryFromManifest(manifest);
    bookRegistry = upsertRegistryEntry(bookRegistry, entry);
    saveJson(STORAGE.books, bookRegistry);
    bookPlan = createBookPlan(configForLibraryEntry(entry), bookRegistry);
    bookDraft = null;
    activeBookKey = entry.bookKey;
    render();
    const latestStatus = $(".book-status");
    if (latestStatus) latestStatus.textContent = `Restored ${entry.signatures.length} protected puzzle signatures from ${entry.title}.`;
  } catch (error) {
    if (status) status.textContent = error.message;
    event.currentTarget.value = "";
  }
}

document.addEventListener("pointerup", handlePointerUp);
window.addEventListener("beforeprint", () => {
  // The browser's print shortcut can arrive while the preview is still filling.
  if (bookPreview?.pages) appendBookPreviewPages(bookPreview, Infinity);
});
window.addEventListener("hashchange", () => {
  state = null;
  render();
});

createGame(parseCustomPuzzle());
render();

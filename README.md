# Zaney Word Book Studio

Zaney Word Book Studio is a static, Vercel-ready interface for building no-repeat Amazon KDP paperback interiors. The puzzle game engine remains underneath the studio to generate and validate every puzzle and solution.

## What is included

- Book Studio as the primary interface at the root URL
- Daily Classic, Relaxed Search, Timed Challenge, and Zaney Twist book formats
- 245,700 generated puzzle slots across 351 general topics
- Longer answer words up to 14 letters, with shorter word limits for easier print puzzles
- Validation tooling that checks every advertised puzzle is finishable
- Hidden bonus word in every puzzle
- Shareable results through the native share sheet or clipboard fallback
- Local daily streak and play stats
- Unlock illustration after every completed puzzle
- Book Studio at `/` or `#book-exporter` for assembling print-ready paperback interiors and managing a created-book library
- A quiet ad placement ready for Google AdSense wiring once an AdSense account and publisher id exist

## Local use

Open `index.html` directly, or serve the folder:

```bash
python3 -m http.server 4173
```

## Validation

Run the checker before shipping:

```bash
npm run check
```

The checker generates every built-in puzzle slot and verifies that every target word and bonus word has a valid path in the final grid.

It also stress-tests the book engine at every supported trim size, confirms even and minimum page counts, validates mirrored gutter margins, and checks that puzzle signatures do not repeat across volumes.

## Generator

Open `#generator`, enter at least six words, optionally add a bonus word, and create a custom puzzle. The generator validates the puzzle before producing JSON or a shareable link.

## Book Studio

Open the site root—or `#book-exporter`—to create a paperback interior using the Zaney Word puzzle and solution engine.

- Set the title, series, volume, author, imprint, brand, trim size, bleed mode, and ink choice.
- New books get a subtitle based on puzzle count, styles, topics, difficulty, and the age band for Kids editions. Select **Edit subtitle** to use your own wording. The subtitle appears in the library, the production manifest, and the PDF title page.
- Start an editable draft with **New book**, then build its interior before saving or printing. Reopen a saved book or duplicate it to start another volume with the same settings.
- Include any mix of Daily Classic, Relaxed Search, Timed Challenge, and Zaney Twist puzzles.
- Give every selected puzzle variation its own front-matter how-to page, complete with rules, a highlighted example grid, and a solving tip.
- Search and select from 351 general topics, from songbirds and plate tectonics to printmaking, scenic railways, and world cuisines.
- Set a fixed difficulty from Easy to Expert, interleave levels with Mixed, or use Ascending to progress from Easy to Expert. Original settings retain each puzzle style's established grid and word count.
- Select Kids under Audience for age bands 4–6, 7–8, and 9–10. Each band has age-specific grids, vocabulary, and directions. Kids editions use larger puzzle type and a separate catalogue of 206 topics. Ages 9–10 also support Zaney Twist.
- Brand styles update the proof as soon as you select them. Each uses its own typography for headings and reading text, while puzzle grids use a shared high-legibility font. Black-and-white interiors retain the typography and motifs in grayscale. Fonts are bundled with the site and loaded before the PDF print dialog opens.
- Kids editions offer a consistent level or Ascending difficulty. The ascending option has Easy, Medium, and Hard sections that build to the age band's full challenge.
- Generate 20 to 120 puzzles per volume.
- **Select all** keeps the whole catalogue available. Each puzzle uses a different topic until the selected topics run out, up to 120 puzzles per book. The selection for a built volume is reproducible. Rebuild after changes to book content or print format to keep the proof, library, and exported PDF in sync.
- Choose from all 16 standard KDP paperback trim presets, from 5 x 8 in through A4, including portrait, square, and landscape formats.
- Export either no-bleed pages at the finished trim size or full-size bleed pages with a deliberately blank 0.125 in outside extension and blank 0.125 in top and bottom extensions; all printable content remains inside the finished trim safety zone.
- Preview title, copyright, instructions, puzzle, solution, and notes pages at their physical trim dimensions.
- Export through the system print dialog using **Save as PDF**, 100% scale, no browser headers or footers, and the page size supplied by the app.
- Download the JSON production manifest and keep it with the source files for each volume.
- Re-import manifests to restore the no-repeat history on another browser or machine.

The browser stores the created-book library and exact puzzle-signature registry when a book is saved, exported, or backed up as a manifest. A different volume in the same series is checked against every registered grid. Re-saving the same series and volume replaces its registry entry instead of consuming the puzzles twice. Keep the manifest files as a portable audit trail and backup of every book's configuration, seeds, and signatures.

On a Vercel deployment, this library belongs to the current browser and domain; it does not automatically sync between computers. Download each manifest to move or restore a book on another device. A shared cloud library can be added later without changing the book-engine or manifest format.

The exported file is the **interior manuscript**, not a wraparound cover. Build the cover after the final page count is known by using Amazon KDP's cover calculator/template, because spine width depends on page count and paper choice.

The built-in layouts support both no-bleed and full-size bleed paperback interiors and exceed KDP's minimum outside and gutter margins. Full-size bleed exports keep their added bands completely blank, including page furniture and backgrounds. The engine also enforces KDP's 24-page minimum and even pagination. Select the matching bleed choice in KDP's Paperback Content settings, and always run the final PDF through KDP Print Previewer before publishing.

## Deploying to Vercel

This project is intentionally static: there is no build step, server runtime, or paid database dependency. Push the folder to GitHub, import the repository in Vercel, keep the project root at this folder, and leave the framework preset as **Other**. Vercel serves `index.html` directly; the game, generator, and Book Studio use hash routes, so no rewrite is needed.

Before publishing, run:

```bash
npm run check
```

The included `vercel.json` enables clean URLs and adds conservative browser security headers. Use a preview deployment first, test `/#book-exporter`, and then promote that same deployment to production.

For Google Ads, add the AdSense script and publisher id after account approval. The app already reserves a non-invasive ad slot.

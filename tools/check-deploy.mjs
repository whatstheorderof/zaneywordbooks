import { access, readFile } from "node:fs/promises";
import { constants } from "node:fs";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const requiredStaticFiles = ["index.html", "app.js", "styles.css", "vercel.json", "data/extra-topics.js", "data/kids-topics.js", "data/general-topic-collection.js", "data/kids-topic-collection.js", "assets/fonts/fonts.css"];
await Promise.all(requiredStaticFiles.map((file) => access(new URL(`../${file}`, import.meta.url), constants.R_OK)));

const index = await readFile(new URL("../index.html", import.meta.url), "utf8");
const vercel = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url), "utf8"));

const app = await readFile(new URL("../app.js", import.meta.url), "utf8");
const fontStyles = await readFile(new URL("../assets/fonts/fonts.css", import.meta.url), "utf8");
const fontFiles = [...fontStyles.matchAll(/url\("\.\/([^"]+)"\)/g)].map(([, file]) => file);
assert(fontFiles.length > 0, "The print stylesheet has no bundled fonts.");
await Promise.all(fontFiles.map((file) => access(new URL(`../assets/fonts/${file}`, import.meta.url), constants.R_OK)));

assert(index.includes("<title>Zaney Word Book Studio</title>"), "The production title does not identify the Book Studio.");
assert(index.includes('src="app.js?v=book-studio-15"'), "The production entry point is missing the current app module.");
assert(index.includes('href="styles.css?v=book-studio-14"'), "The production entry point is missing the current stylesheet.");
assert(index.includes('href="assets/fonts/fonts.css?v=1"'), "The production entry point is missing the print fonts.");
assert(app.includes('return !location.hash || location.hash === "#book-exporter";'), "The Book Studio is not the primary root interface.");
assert(vercel.cleanUrls === true, "Vercel clean URLs must remain enabled.");
assert(vercel.trailingSlash === false, "Vercel trailing slashes must remain disabled.");
assert(Array.isArray(vercel.headers) && vercel.headers.length >= 1, "Vercel response headers are not configured.");

console.log("OK: static Vercel entry point and deployment configuration validated.");

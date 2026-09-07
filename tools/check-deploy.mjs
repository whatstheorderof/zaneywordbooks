import { access, readFile } from "node:fs/promises";
import { constants } from "node:fs";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const requiredStaticFiles = ["index.html", "app.js", "styles.css", "vercel.json"];
await Promise.all(requiredStaticFiles.map((file) => access(new URL(`../${file}`, import.meta.url), constants.R_OK)));

const index = await readFile(new URL("../index.html", import.meta.url), "utf8");
const vercel = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url), "utf8"));

assert(index.includes('src="app.js?v=book-studio-2"'), "The production entry point is missing the current app module.");
assert(index.includes('href="styles.css?v=book-studio-2"'), "The production entry point is missing the current stylesheet.");
assert(vercel.cleanUrls === true, "Vercel clean URLs must remain enabled.");
assert(vercel.trailingSlash === false, "Vercel trailing slashes must remain disabled.");
assert(Array.isArray(vercel.headers) && vercel.headers.length >= 1, "Vercel response headers are not configured.");

console.log("OK: static Vercel entry point and deployment configuration validated.");

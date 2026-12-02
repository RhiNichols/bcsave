/**
 * Pull the adoptable-dog list from ShelterManager and write src/data/dogs.json
 * plus WebP photos into public/dogs/.
 *
 * ShelterManager is BCSAVE's system of record — volunteers add dogs there, not
 * here. This script is the only bridge; nothing about dog data is hand-edited.
 *
 * The public `html_adoptable_animals` method needs no credentials but returns
 * HTML, so we parse it. If the ShelterManager service login ever turns up,
 * switch to `json_adoptable_animals` and most of src/lib/asm-core.mjs can go.
 *
 * The parser is imported, never copied. This file used to keep its own copy of
 * it, which meant a fix applied to the shared one silently did not reach the
 * build — see the note in src/lib/asm-core.mjs.
 *
 *   node scripts/fetch-dogs.mjs [--force-images]
 */
import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { ADOPTABLE_URL, fetchText, parseFeed, fetchPhoto, pool, prunePhotos } from "./lib/asm.mjs";
import { flaggedUrl, STATUS_FLAGS, idsIn } from "../src/lib/asm-core.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const IMG_DIR = path.join(ROOT, "public", "dogs");
const DATA = path.join(ROOT, "src", "data", "dogs.json");

const FORCE = process.argv.includes("--force-images");

async function main() {
  console.log(`Fetching ${ADOPTABLE_URL}`);
  const html = await fetchText(ADOPTABLE_URL);

  const dogs = parseFeed(html);
  console.log(`Parsed ${dogs.length} dogs`);

  // Coming Soon and Trial Adoption are ShelterManager flags, not fields on the
  // adoptable feed, so they come from a second request each. Nearly all of
  // these dogs are already in the feed above — the flag only says how to show
  // them. A flag feed that fails to load leaves every dog unflagged rather
  // than failing the build: a missing badge is better than no site.
  for (const { flag, status } of STATUS_FLAGS) {
    try {
      const ids = new Set(idsIn(await fetchText(flaggedUrl(flag))));
      let hit = 0;
      for (const d of dogs) {
        if (ids.has(String(d.id))) {
          d.status = status;
          hit++;
        }
      }
      if (ids.size === 0) {
        // A flag nobody uses and a flag that doesn't exist return the same
        // empty page — verified against a deliberately nonsense flag name,
        // byte for byte. So a rename in ShelterManager silently empties a
        // whole category here and the only symptom is a filter chip quietly
        // never appearing. Say so loudly instead.
        console.warn(
          `  flag "${flag}": NOTHING RETURNED. Either no dog carries it right ` +
            `now, or the flag has been renamed in ShelterManager and this ` +
            `string no longer matches. Check Settings → Lookup Data → Animal Flags.`
        );
      } else {
        console.log(`  flag "${flag}": ${ids.size} in ShelterManager, ${hit} matched`);
      }
    } catch (err) {
      console.warn(`  flag "${flag}" could not be read (${err.message}) — skipping`);
    }
  }

  await fs.mkdir(IMG_DIR, { recursive: true });

  const jobs = dogs.flatMap((d) =>
    d._photos.map((url, i) => ({ dog: d, url, stem: `${d.slug}-${i}`, i }))
  );
  console.log(`Resolving ${jobs.length} photos (${FORCE ? "forced" : "cached"})…`);

  const ok = new Map();
  let downloaded = 0;
  await pool(jobs, 8, async (job) => {
    try {
      const existed = existsSync(path.join(IMG_DIR, `${job.stem}.webp`));
      if (await fetchPhoto(job.url, IMG_DIR, job.stem, { force: FORCE })) {
        ok.set(`${job.dog.slug}:${job.i}`, `/dogs/${job.stem}`);
        if (!existed) downloaded++;
      }
    } catch (err) {
      console.warn(`  photo failed ${job.stem}: ${err.message}`);
    }
  });

  for (const d of dogs) {
    d.images = d._photos.map((_, i) => ok.get(`${d.slug}:${i}`)).filter(Boolean);
    delete d._photos;
  }

  const withPhotos = dogs.filter((d) => d.images.length);
  const dropped = dogs.length - withPhotos.length;

  await fs.writeFile(DATA, JSON.stringify(withPhotos, null, 2) + "\n");

  // Photos of dogs who have left the feed (adopted, renamed, or no longer
  // marked adoptable). Reached only after a good fetch and parse — the
  // fallback in the catch below never prunes.
  const keep = new Set(
    withPhotos.flatMap((d) =>
      d.images.flatMap((stem) => {
        const base = path.basename(stem);
        return [`${base}.webp`, `${base}-t.webp`];
      })
    )
  );
  const pruned = await prunePhotos(IMG_DIR, keep);

  console.log(
    `Wrote ${withPhotos.length} dogs to src/data/dogs.json ` +
      `(${downloaded} new photos${dropped ? `, ${dropped} dogs dropped for having none` : ""}` +
      `${pruned ? `, ${pruned} old photo files removed` : ""})`
  );
}

main().catch((err) => {
  console.error(`fetch-dogs failed: ${err.message}`);

  // A scheduled rebuild must never be able to take the site down. If
  // ShelterManager is unreachable, fall back to the dogs.json already in the
  // repo — stale by a few hours beats a failed deploy. Only fail hard when
  // there is no snapshot to fall back to.
  if (existsSync(DATA)) {
    console.warn("Falling back to the committed src/data/dogs.json.");
    console.warn("Dogs will be stale until the next successful fetch.");
    process.exit(0);
  }

  console.error("No existing dogs.json to fall back to — failing the build.");
  process.exit(1);
});

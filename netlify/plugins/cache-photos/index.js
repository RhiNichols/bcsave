/**
 * Keep the dog and alumni photos between Netlify builds.
 *
 * The fetch scripts already avoid re-downloading: fetchPhoto in
 * scripts/lib/asm.mjs returns early when both the detail and thumbnail files
 * are already on disk. On a laptop and in GitHub Actions that works, because
 * the files survive — Actions restores them with actions/cache.
 *
 * Netlify starts every build on a clean filesystem, so that check found
 * nothing and the build re-downloaded all 512 photos from ShelterManager,
 * about 213 MB a time at ~436 KB per original. That was the whole of the 4 GB
 * of ShelterManager bandwidth seen over roughly nineteen builds, and it was
 * the rescue's own account paying for it.
 *
 * This is deliberately a local plugin rather than one off npm: it is six lines
 * of Netlify's own build utilities, and a dependency on someone else's package
 * to copy two folders is a liability the project does not need.
 */
const PATHS = ["public/dogs", "public/alumni"];

export const onPreBuild = async ({ utils }) => {
  const restored = await utils.cache.restore(PATHS);
  console.log(
    restored
      ? "cache-photos: restored photos from the last build"
      : "cache-photos: no cache yet — this build downloads every photo"
  );
};

export const onPostBuild = async ({ utils }) => {
  await utils.cache.save(PATHS);
  console.log("cache-photos: saved photos for the next build");
};

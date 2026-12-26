---
kaynak: https://developer.samsung.com/smarttv/develop/guides/web-app-flash-storage-optimization-guide.html
indirilme: 2026-12-26
---

# Web App (HTML5) Flash Storage Optimization Guide

> **Terminology:** Here, **"flash"** means the device's **flash memory (storage)** where the app is installed and stored. (It has nothing to do with Adobe Flash.)

> **Nature of this document:** This is a **best-practice guide**. It is not intended to mandate compliance or to trigger any action based on compliance — use it as a reference for better app quality and user experience.

---

## Contents

1. [Why storage (size) optimization matters](#1-why-storage-size-optimization-matters)
2. [What takes up space](#2-what-takes-up-space)
3. [Minimize bundle (code) size with build options](#3-minimize-bundle-code-size-with-build-options)
4. [Image & graphics asset optimization](#4-image--graphics-asset-optimization)
5. [Fonts & other assets](#5-fonts--other-assets)
6. [What not to bundle](#6-what-not-to-bundle)
7. [Managing storage that accumulates after install](#7-managing-storage-that-accumulates-after-install)

---

## 1. Why storage (size) optimization matters

A TV's flash storage is limited and shared by the system and many apps. A large app package causes the following problems.

- **Installs/updates are slower and more likely to fail.** The larger the size, the longer the download/write, and installs/updates can fail when storage is tight.
- **It pressures storage.** When one app takes a lot of space, there's less room for other apps to install and less system cache space, degrading the whole device's usability.
- **It leads to loading cost.** Larger code/assets increase parse/decode load, lengthening startup and affecting RAM usage too.
- **The problem doesn't end at install time.** The cache/stored data the app creates while running occupies the same flash. Even if you make the package small, occupied space keeps growing if you don't manage this.

Conversely, keeping the app small makes installs/updates fast, reduces download traffic, frees storage, and improves startup performance.

> **Core principle:** **① Don't ship what you don't need · ② Ship what you do need in its smallest form · ③ Manage what accumulates after install · ④ Automate this in your build pipeline.** If you rely on doing it by hand every time, something will always slip through.

> This document is a companion to the **Memory Optimization Guide**, which covers RAM (runtime memory). Making assets smaller reduces not only storage but also the runtime memory spent on decoding/parsing.

---

## 2. What takes up space

First, understand what dominates your app package's size. Usually the order of magnitude is as follows.

| Asset | Description | Main way to reduce |
| --- | --- | --- |
| **Images** | Backgrounds, posters, icons, sprites | Resize · lightweight formats · compression (Section 4) |
| **JavaScript/CSS bundle** | App code + libraries | minify · tree-shaking · dependency diet (Section 3) |
| **Fonts** | Web fonts (especially CJK) | Subset · WOFF2 (Section 5) |
| **Local media** | Intro videos, sound effects, etc. | Minimize · compress · switch to streaming (Section 5) |
| **Other data** | JSON and static files bundled in | Minimize · move to runtime fetch (Section 5) |
| **Files that tag along** | Source maps, tests/mocks, original images, unused assets | Exclude from packaging (Section 6) |

**Measure first.** Use a bundle analyzer to see with your own eyes which modules/assets take up space before you touch anything.

- Bundle analysis: `webpack-bundle-analyzer`, `rollup-plugin-visualizer`, `source-map-explorer`
- File assets: sort your build output (dist) directory by file size and review the biggest first
- Final package: record the package size for each release to keep a trend. This value directly determines the space it takes on the device.

> Often a handful of large items account for most of the size. Before polishing many small ones, it's more efficient to handle **the largest assets first**.

---

## 3. Minimize bundle (code) size with build options

The JavaScript/CSS you load takes storage by itself. Most popular bundlers/frameworks provide size optimization by default in their **production build**, so simply turning the options on correctly yields a big win.

> **Option names and defaults change between tool versions.** The config examples below are meant to convey the gist. When applying them for real, **check the current version's options in the official docs** linked at the end of each subsection.

### 3.1 Common principles (regardless of framework)

- **Always ship a production build.** Development builds include warnings, debug code, and source maps, which are large.
- **Minify:** JS with Terser/esbuild, CSS with cssnano/esbuild — strip whitespace/comments and shorten identifiers.
- **Tree-shaking (remove unused code):** Works well only with ES modules (`import`/`export`). Choose libraries that support tree-shaking (ESM, `sideEffects: false`).
- **Remove unused CSS:** Use PurgeCSS, or the purge/content settings of frameworks like Tailwind, to drop classes you don't use.
- **Exclude source maps from the package.** Source map files are very large. Don't include them in the shipped package; store them separately if needed.
- **Dependency diet:** Don't pull in a heavy library whole for one or two features; use only the parts you need, or consider a lighter alternative or your own implementation. Also remove duplicate dependencies that do the same thing.
- **Don't let multiple versions of the same library get bundled together.** As the dependency tree deepens, it's common for two or three different versions of the same library to be included. Check for duplicate versions with `npm ls <package>`, and unify versions (dedupe, `overrides`/`resolutions`) so only one copy remains. (Verify with a bundle analyzer.)
- **Don't inline images as base64.** base64 is **about 33% larger** than the raw bytes, and when mixed into a JS/CSS bundle it also lives in runtime memory as a string. Set the bundler's inline threshold small (or 0) and keep images as separate files. (webpack `Rule.parser.dataUrlCondition.maxSize`, Vite `build.assetsInlineLimit`)
- **Avoid excessive transpilation/polyfills.** Lowering syntax the target platform already supports (down-leveling) needlessly grows the code. Set your build target to the target environment.
- **Set a size budget and enforce it in the build.** Define a baseline for total output size so the build warns/fails when exceeded — this structurally blocks size regressions. (`size-limit`, `bundlesize`; Angular has built-in `budgets` — see 3.6)

> **Know precisely — the scope of code splitting:** Splitting code per screen with dynamic `import()` benefits **initial load time and runtime memory**, but **does not reduce the total amount of code bundled into the package.** What reduces storage (total size) is **tree-shaking, minify, removing dependencies, and removing unused CSS**. Apply the two separately.

### 3.2 webpack

- `mode: 'production'` (auto-enables Terser minification, tree-shaking, scope hoisting)
- `optimization.usedExports`, `optimization.minimize: true`
- CSS: `css-minimizer-webpack-plugin`
- Analysis: `webpack-bundle-analyzer`

```
// webpack.config.js (essentials)
module.exports = {
  mode: 'production',        // apply production optimizations at once
  devtool: false,            // keep source maps out of the package
  optimization: {
    usedExports: true,       // tree-shaking
    minimize: true,          // Terser minification
    splitChunks: { chunks: 'all' }, // split common modules (dedupe)
  },
  module: {
    rules: [
      {
        test: /\.(png|jpe?g|webp|svg)$/i,
        type: 'asset/resource',   // output as separate files, no base64 inlining
      },
    ],
  },
};
```

Official docs: [Production](https://webpack.js.org/guides/production/) · [Tree Shaking](https://webpack.js.org/guides/tree-shaking/)

### 3.3 Vite / Rollup

- A Vite production build (`vite build`) performs minify + tree-shaking by default.
- `build.sourcemap: false` to exclude source maps.
- `build.minify` (esbuild by default, or terser), `build.rollupOptions.output.manualChunks` to shape chunks.
- Analysis: `rollup-plugin-visualizer`.

```
// vite.config.js (essentials)
export default {
  build: {
    minify: 'esbuild',       // fast, strong minification
    sourcemap: false,        // exclude source maps from the package
    cssMinify: true,
    assetsInlineLimit: 0,    // disable base64 image inlining
    rollupOptions: {
      output: { manualChunks: { vendor: ['large-shared-library'] } },
    },
  },
};
```

Official docs: [Vite — Building for Production](https://vite.dev/guide/build.html) · [Rollup — Configuration Options](https://rollupjs.org/configuration-options/)

### 3.4 React

- Always ship a **production build** (`NODE_ENV=production`) — development builds include warnings and validation code and are large.
- Keep dev-only tools (tests, mocks, debug panels) out of the production bundle.
- If the runtime weight is a burden, consider an interface-compatible lightweight alternative (e.g., the Preact family).
- Use `React.lazy()` + `Suspense` for per-screen splitting (benefits initial load/memory — see the note in 3.1 for the total-size perspective).

Official docs: [Build a React App from Scratch](https://react.dev/learn/build-a-react-app-from-scratch)

### 3.5 Vue

- The production build removes development warnings and hints.
- SFCs (`.vue`) and `<script setup>` reduce unnecessary code at compile time.
- Reduce unused global component/plugin registrations, and import in a tree-shakable form.

Official docs: [Production Deployment](https://vuejs.org/guide/best-practices/production-deployment.html)

### 3.6 Angular

- **Build with the production configuration** (AOT compilation and the build optimizer are enabled by default).
- Set **bundle budgets** so the build warns/fails when size exceeds a threshold, preventing size regressions.

```
// angular.json (essentials) — cap bundle size
"budgets": [
  { "type": "initial", "maximumWarning": "500kb", "maximumError": "1mb" }
]
```

Official docs: [Building Angular apps](https://angular.dev/tools/cli/build) (includes size budget configuration)

---

## 4. Image & graphics asset optimization

Images usually account for the largest share of an app package. The key is to **not create images you don't need, keep only one copy of what you do need, size it to the minimum needed for display, use the most efficient format, and compress it as much as possible.** The impact shrinks toward the bottom, so apply these **from the top down**.

### 4.1 First, check whether it needs to be an image at all

The smallest image is **no image**. The following need no file at all if drawn with CSS or code.

- **Solid/gradient backgrounds** → `background-color`, `linear-gradient`
- **Rounded corners/borders/shadows** → `border-radius`, `border`, `box-shadow`
- **Dividers/dotted lines** → `border`, `outline`
- **Repeating patterns** → `repeating-linear-gradient`
- **Simple shapes (circles, triangles, badge backgrounds, ribbons)** → CSS or inline SVG
- **Gauges/progress bars/simple charts** → draw with CSS or Canvas

```
/* CSS instead of an image: gradient background + rounded corners + shadow */
.poster-overlay {
  background: linear-gradient(to top, rgba(0, 0, 0, .8), transparent);
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, .4);
}
```
> It's common to turn a design mockup into a file just because it arrived as an image. **Go through your asset list and ask "can this be done with CSS?" for each one.** Not only does size drop, but color/size changes become easier too.

### 4.2 Keep one copy of an asset and handle variants with code

Keeping **color/direction/state variants** of the same graphic as separate files multiplies the asset count. Handle variants with CSS.

- **Color variants** → keep SVG with `fill="currentColor"` and control via CSS `color`. For raster icons, use `mask-image` + `background-color`, or `filter`.
- **Direction variants** → don't keep left/right arrows as two files; use `transform: scaleX(-1)`, and `rotate(180deg)` for up/down. RTL layout support works the same way.
- **State variants (normal / focus / selected)** → instead of a per-state image set, change only color/size/opacity with CSS.
- **Size variants** → a single SVG covers all sizes.

```
/* Handle color/direction variants with one icon copy */
.icon { color: #999; }                    /* SVG uses fill="currentColor" */
.icon:focus,
.icon.is-selected { color: #fff; }
.icon--flip { transform: scaleX(-1); }    /* reuse the left arrow as a right arrow */
```
> Turning 24 icons into files across 3 colors × 2 directions yields 144 files. Reusing the same asset keeps it at 24.

### 4.3 Resize to display size

- Don't bundle a 4K original for an image shown at 200×300. Bundling a file pre-resized to the display size greatly reduces size.
- If you need different assets per resolution (FHD/4K), prepare only the sizes you actually use.

### 4.4 Prefer lightweight formats

- **Photos / complex images → WebP recommended.** Smaller than JPEG/PNG at equal quality. It's widely supported by TV web engines, making it the safest choice.
- **Even smaller alternative → AVIF.** Higher compression, but **it may not be supported depending on the web engine version.** Always verify support on your target platform's Chromium version, and use WebP if you're unsure.
- **Logos / icons / simple shapes → SVG.** Being vector, they're small and crisp regardless of resolution. Bundle multiple icons as an **SVG sprite**.
- **Animation → avoid GIF.** Animated GIFs are large and use a lot of decode memory. Use **CSS animations** for simple UI motion (loading spinners, emphasis effects), and **animated WebP** when raster animation is truly required.
- **If you don't need transparency**, use a format without an alpha channel (JPEG/lossy WebP).

### 4.5 Squeeze further with lossless/lossy compression tools

Even after choosing a format, re-compressing with a dedicated tool can reduce size further with no (or minimal) quality loss.

- **PNG (lossless):** **zopflipng** (powerful but slow), oxipng/OptiPNG. If the color count is low, **pngquant** (palette-based lossy) saves a lot.
- **JPEG:** MozJPEG (`cjpeg`), jpegtran (lossless re-compression).
- **WebP:** `cwebp` (lossy via `-q`, lossless via `-lossless`).
- **SVG:** SVGO (remove metadata, redundant decimals, comments).
- **General:** Strip unnecessary metadata such as EXIF.

```
# Lossless PNG optimization (zopflipng)
zopflipng -m in.png out.png

# For PNGs with few colors, palette lossy compression is far more effective
pngquant --quality=65-85 --output out.png in.png

# JPEG → WebP (photos: lossy, quality 75-85 recommended)
cwebp -q 80 photo.jpg -o photo.webp

# Logo / transparent PNG → lossless WebP
cwebp -lossless logo.png -o logo.webp

# SVG optimization
svgo icon.svg -o icon.min.svg
```
> **Lossy vs lossless:** For photos, lossy compression (WebP/JPEG around quality 75-85) gives the best quality-per-byte. Use lossless or a palette (pngquant) for logos, transparent images, and UI elements that must stay crisp. Always **check quality by eye after compression** and adjust the quality value.

### 4.6 Automate it in the build pipeline

Image optimization is easy to forget if done by hand each time. Handle it automatically at build time.

- General purpose: the **imagemin** family of plugins (`imagemin-webp`, `imagemin-pngquant`, `imagemin-zopfli`, `imagemin-mozjpeg`, `imagemin-svgo`)
- Node pipeline: **sharp** (fast resize + format conversion)
- Bundler plugins: Vite/webpack image-optimization plugins that convert/compress automatically at build time

```
// Example: automate resize + WebP conversion with sharp (build script)
import sharp from 'sharp';

await sharp('poster_original.jpg')
  .resize(400, 600)          // resize to display size
  .webp({ quality: 80 })     // lightweight format + lossy compression
  .toFile('poster_400x600.webp');
```
> **Keep the originals separately.** Optimization (resize/lossy compression) is irreversible, so keep the source originals in your repository/asset store and bundle the optimized versions **only into the build output**.

---

## 5. Fonts & other assets

### 5.1 Fonts

- **Bundle only the weights/styles you truly need.** Limit to Regular/Bold and exclude unused Light, Thin, Italic.
- Use **subset fonts** that contain only the characters you actually use. This is especially effective for **CJK (Chinese/Japanese/Korean)**, where a full-glyph font can reach several MB.
- Use **WOFF2** — the best-compressed font format.
- If the platform's **built-in fonts are enough, not bundling a web font at all** is the surest saving.

### 5.2 Local media

- Minimize the count and length of media (intro videos, sound effects) bundled into the package, and compress with an appropriate codec/bitrate.
- Where possible, don't bundle it locally — **stream/download it at runtime** to keep it out of the package size. But you must also have a cleanup policy so fetched files don't keep piling up on the device (Section 7).

### 5.3 Other data

- Minimize **large JSON/static data** bundled in, and if it isn't needed on the first screen, move it out of the package via a runtime `fetch`. Here too, cap the response cache so it doesn't grow without bound (Section 7).

---

## 6. What not to bundle

**What you didn't ship needs no optimization.** No matter how much you shrink things with compression/resizing, nothing is a surer saving than leaving out features and files you don't need in the first place.

### 6.1 Re-examine the features and assets themselves

The question that should come before technical optimization is **"is this really needed?"** As releases pile up, unused things accumulate.

- **Low-usage features** — if you have usage metrics, check them and remove or defer to the next release screens/features that are barely used. **Dropping one feature often has more impact than compressing dozens of assets.**
- **Large decorative assets** — intro videos, splash animations, full-screen background illustrations. If it's a flourish users skip every time, it's not worth paying for in size.
- **Frame-image animations** — especially expensive. First consider whether a CSS animation can give the same impression (4.1).
- **Experiment/event leftovers** — A/B test variants, seasonal event assets, and pilot features are often left behind after they end.

> This judgment is hard for a developer to make alone. It's more effective to have a step that **reviews "what can be dropped this time" together with planning/design before release**.

### 6.2 Things that commonly tag along

Files that got in **by accident** often take more space than the assets you added on purpose. Removing such files has no effect on app behavior, so it's **the lowest-risk, surest saving**.

- **Development source tree:** `node_modules/`, `.git/`, build caches, dev config files
- **Source maps:** `.map` files and the `//# sourceMappingURL` comments that point to them
- **Test/dev tools:** test files and snapshots, Storybook, mock APIs/sample data, debug panels
- **Design originals:** PSD/AI/Sketch files, un-optimized high-resolution original images — keep originals in the repository and bundle only the optimized versions.
- **Documents:** README, changelogs, bundles of dependency license text (in the minimum form required if you have a notice obligation)
- **Unused assets:** images, icons, fonts, and JSON no longer referenced after a UI refresh or plan change
- **Duplicate assets:** the same image included several times under different names (comparing file hashes finds these easily)
- **Unused locales:** translation files/region-specific assets for unsupported languages. If you support many languages, consider loading only the selected language at runtime.

### 6.3 Use an "include list," not an "exclude list"

Listing what to exclude misses things every time a new file appears. Structure it as **explicitly specifying only what to bundle**.

- Configure the build so the output directory (`dist`) contains **only the files needed to run**, and package that directory as-is.
- Add a step just before packaging that **prints the file list and sizes for a visual check**. Unexpected files are usually caught at this step.

```
# Show the 20 largest files in the output (pre-release check)
find dist -type f -printf '%s\t%p\n' | sort -rn | head -20

# Find duplicate files (same content hash)
find dist -type f -exec md5sum {} + | sort | uniq -w32 -d
```
> Put this check into your release script, and record the total output size alongside it — combined with the size budget from 3.1, it prevents size regressions.

---

## 7. Managing storage that accumulates after install

**Storage isn't fixed at install time.** The cache/data the app creates as it runs occupies the same flash, and without a cap it keeps growing. It's not rare for an app with a small install size to occupy several times that a few months later.

### 7.1 What accumulates

| Store | What accumulates | Management point |
| --- | --- | --- |
| **Cache API / Service Worker** | Image/JS/API-response caches | Version the cache name; delete old-version caches |
| **IndexedDB** | Content lists, thumbnails, watch history | Cap item count/total; clean up old items |
| **localStorage** | Settings, tokens, small state values | Don't put large data/images in it |
| **HTTP cache** | Network responses | Control lifetime via cache headers |
| **App data area** | Downloaded media/thumbnails | Cap total downloads; provide a user delete option |

### 7.2 How to do it

- **Set caps.** Set limits on **both count and total** — e.g., "thumbnail cache: max 200 items / 20MB" — and when exceeded, evict the least recently used first (LRU).
- **Set lifetimes.** Give re-fetchable data (content metadata, etc.) a TTL and delete it on expiry. Data kept "just in case it's needed" is the main cause of accumulation.
- **Delete old-version caches on app update.** Put a version in the cache name and remove the previous cache once the new version activates. Skip this cleanup and one copy of the cache piles up with every update.
- **Check usage yourself.** Read current usage with `navigator.storage.estimate()` and clean up on your own when a threshold is crossed. (Check support on your target web engine.)
- **Give users a way to delete.** Offering "Clear cache" in the settings screen lets users short on storage resolve it without uninstalling the app.

```
// Remove old-version caches on app update (Service Worker)
const CACHE_NAME = 'app-v12';   // bump the version each release

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(
        names.filter((name) => name !== CACHE_NAME)
             .map((name) => caches.delete(name))   // delete previous-version caches
      )
    )
  );
});
```
```
// Check usage and clean up on your own
async function checkStorage() {
  if (!navigator.storage?.estimate) return;

  const { usage } = await navigator.storage.estimate();
  if (usage > 30 * 1024 * 1024) {   // e.g. over 30MB
    await trimThumbnailCache();     // delete least recently used items first
  }
}
```
> **If what you removed from the package just piles up in the cache instead, the saving disappears.** The strategy of moving large JSON/media to a runtime `fetch` (5.2, 5.3) leads to real storage savings **only when a cap and cleanup policy are in place too**.

---

## In closing

Storage (flash) optimization comes down to four points:

1. **Don't ship what you don't need** — start by clearing out unneeded features/decorative assets, remove unused code/CSS/dependencies/font weights, exclude dev files that tag along, and move large data/media to runtime.
2. **Ship what you do need in its smallest form** — don't make an image out of what CSS can draw, handle variants of the same asset with code, and use production builds (minify/tree-shaking), image resize/lightweight formats/compression, and font subsetting/WOFF2.
3. **Manage what accumulates after install** — put caps and lifetimes on cache/stored data, and clean up old-version caches on app update.
4. **Automate in the build pipeline and measure** — bake image optimization and bundle minimization into the build, and keep watching the bundle analyzer and final package size to prevent size regressions.

A small app installs and updates fast, saves storage, and even starts faster.

---

[↑ Back to top](#web-app-html5-flash-storage-optimization-guide)

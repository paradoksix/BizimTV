// TV önizlemesi için logonun zemini silinir. Yalnızca bu sayfadaki süstür; Stremio'ya giden adres değişmez.

/** Komşu noktayla aradaki en büyük zemin farkı. Yumuşak renk geçişi bunun altında, logonun kenarı üstünde kalır. */
const STEP = 14;
/** Aynı zemin sayılan renk farkı. */
const NEAR = 24;
const SOLID = 32;
/** Bundan koyu renk, TV'nin ekranında seçilmez. */
const DARK = 60;
const MAX_SIDE = 256;

/**
 * Zemini siler, koyu ekranda kaybolacak parçaları açar ve logonun sınırlarını döndürür.
 * Zemin ayrılamıyorsa `undefined` döner; görsel olduğu gibi gösterilir.
 * @param {Uint8ClampedArray} source RGBA noktalar
 * @param {number} width
 * @param {number} height
 */
export function cutOut(source, width, height) {
  const pixels = source.slice();
  const count = width * height;
  const gap = (/** @type {number} */ a, /** @type {number} */ b) =>
    Math.max(Math.abs(source[a * 4] - source[b * 4]), Math.abs(source[a * 4 + 1] - source[b * 4 + 1]), Math.abs(source[a * 4 + 2] - source[b * 4 + 2]));
  const removed = new Uint8Array(count);
  let left = 0;
  for (let i = 0; i < count; i++) {
    if (source[i * 4 + 3] < SOLID) removed[i] = 1;
    else left++;
  }
  const first = left;

  /** Kalan noktaların sınırları. Tek başına duran lekeler sayılmaz. */
  const bounds = () => {
    const columns = new Uint32Array(width), rows = new Uint32Array(height);
    for (let i = 0; i < count; i++) if (!removed[i]) { columns[i % width]++; rows[Math.floor(i / width)]++; }
    const x = columns.findIndex((n) => n > 1), y = rows.findIndex((n) => n > 1);
    if (x < 0 || y < 0) return undefined;
    return { x, y, width: columns.findLastIndex((n) => n > 1) - x + 1, height: rows.findLastIndex((n) => n > 1) - y + 1 };
  };

  let box = bounds();
  // İkinci tur, zeminin çevresinde ince bir çerçeve varsa gerekir.
  for (let turn = 0; box && turn < 3; turn++) {
    const { x, y, width: w, height: h } = box;
    const rim = [];
    for (let i = 0; i < w; i++) rim.push(y * width + x + i, (y + h - 1) * width + x + i);
    for (let i = 1; i < h - 1; i++) rim.push((y + i) * width + x, (y + i) * width + x + w - 1);
    const solid = rim.filter((i) => !removed[i]);
    // Kenarı dolu olmayan görsel zaten saydamdır. Yuvarlatılmış köşeler payı düşürür.
    if (solid.length < rim.length * 0.6) break;

    // Doldurma, kenarda en çok görülen renkten başlar; kenara değen logo silinmez.
    const shades = new Map();
    for (const i of solid) {
      const shade = (source[i * 4] >> 4) << 8 | (source[i * 4 + 1] >> 4) << 4 | source[i * 4 + 2] >> 4;
      if (!shades.has(shade)) shades.set(shade, []);
      shades.get(shade).push(i);
    }
    /** @type {number[]} */
    const queue = [...shades.values()].reduce((most, one) => (one.length > most.length ? one : most));
    const ground = queue[queue.length >> 1];
    const flat = solid.filter((i) => gap(i, ground) <= NEAR).length > solid.length * 0.9;
    const before = left;
    const remove = (/** @type {number} */ i) => { removed[i] = 1; left--; };
    queue.forEach(remove);
    for (let at = queue.pop(); at !== undefined; at = queue.pop()) {
      const column = at % width;
      for (const next of [column > 0 ? at - 1 : -1, column < width - 1 ? at + 1 : -1, at - width, at + width]) {
        if (next < 0 || next >= count || removed[next] || gap(at, next) > STEP) continue;
        remove(next);
        queue.push(next);
      }
    }
    // Harflerin içinde kalan zemin.
    if (flat && before - left > first * 0.1) for (let i = 0; i < count; i++) if (!removed[i] && gap(i, ground) <= NEAR) remove(i);
    box = bounds();
    if (before - left > first * 0.1) break;
    if (turn === 2) return undefined;
  }
  // Geriye bir şey kalmadıysa zemin sanılan, görselin kendisidir. Kenarı hâlâ doluysa zemin düz değildir.
  if (!box || left < first * 0.02) return undefined;
  if (left > first * 0.9 && left < first) return undefined;

  for (let i = 0; i < count; i++) {
    if (removed[i]) pixels[i * 4 + 3] = 0;
    else soften(i);
  }
  brighten();
  return { pixels, box };

  /** Zemine bakan koyu parça, TV ekranı da koyu olduğu için rengi korunarak açılır. Açık bir şeklin içindeki yazıya ve kontura dokunulmaz. */
  function brighten() {
    const dark = (/** @type {number} */ i) => !removed[i] && 0.299 * pixels[i * 4] + 0.587 * pixels[i * 4 + 1] + 0.114 * pixels[i * 4 + 2] < DARK;
    const seen = new Uint8Array(count);
    for (let start = 0; start < count; start++) {
      if (seen[start] || !dark(start)) continue;
      const part = [start];
      seen[start] = 1;
      let ground = 0, bright = 0;
      for (let at = 0; at < part.length; at++) {
        const i = part[at], column = i % width;
        for (const next of [column > 0 ? i - 1 : -1, column < width - 1 ? i + 1 : -1, i - width, i + width]) {
          if (next < 0 || next >= count || removed[next]) ground++;
          else if (!dark(next)) bright++;
          else if (!seen[next]) { seen[next] = 1; part.push(next); }
        }
      }
      if (ground <= bright * 2) continue;
      for (const i of part) {
        const [r, g, b] = pixels.subarray(i * 4, i * 4 + 3);
        const lift = 255 - Math.max(r, g, b) - Math.min(r, g, b);
        for (let c = 0; c < 3; c++) pixels[i * 4 + c] += lift;
      }
    }
  }

  /** Kenar noktasında logo ile zemin karışıktır; zeminin payı saydamlığa çevrilir. */
  function soften(/** @type {number} */ i) {
    const column = i % width, row = Math.floor(i / width);
    let ground = -1, ink = i;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (column + dx < 0 || column + dx >= width || row + dy < 0 || row + dy >= height) continue;
      const other = i + dy * width + dx;
      if (removed[other] && source[other * 4 + 3] >= SOLID && ground < 0) ground = other;
    }
    if (ground < 0) return;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (column + dx < 0 || column + dx >= width || row + dy < 0 || row + dy >= height) continue;
      const other = i + dy * width + dx;
      if (!removed[other] && gap(other, ground) > gap(ink, ground)) ink = other;
    }
    const share = gap(i, ground) / gap(ink, ground);
    if (share > 0.95) return;
    for (let c = 0; c < 3; c++) pixels[i * 4 + c] = source[ink * 4 + c];
    pixels[i * 4 + 3] = source[i * 4 + 3] * share;
  }
}

/** Yüklenmiş logonun zeminsiz hâli. Ayrılamıyorsa görselin kendisi döner. */
export function bareLogo(/** @type {HTMLImageElement} */ picture) {
  const scale = Math.min(1, MAX_SIDE / Math.max(picture.naturalWidth, picture.naturalHeight));
  const width = Math.round(picture.naturalWidth * scale), height = Math.round(picture.naturalHeight * scale);
  if (!width || !height) return picture;
  const canvas = document.createElement("canvas");
  const pen = canvas.getContext("2d", { willReadFrequently: true });
  if (!pen) return picture;
  canvas.width = width;
  canvas.height = height;
  pen.drawImage(picture, 0, 0, width, height);
  const image = pen.getImageData(0, 0, width, height);
  const done = cutOut(image.data, width, height);
  if (!done) return picture;
  image.data.set(done.pixels);
  canvas.width = done.box.width;
  canvas.height = done.box.height;
  pen.putImageData(image, -done.box.x, -done.box.y);
  return canvas;
}

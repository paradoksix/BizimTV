import { fetchShelves } from "../../src/core/library.ts";
import type { Source } from "../../src/core/types.ts";
import { tvFetch } from "./library.ts";
import { type Action, make } from "./navigation.ts";
import { fetchPicture, Pictures } from "./pictures.ts";

/**
 * TV'deki ölçümler. Yalnızca `--deneme` derlemesinde bulunur. Kanal listesinde art arda altı kez sağa
 * basınca başlar ve sonucu ekranda yazar: gerçek hesapla hata ayıklama bağlantısı açılmaz.
 * Sonuç yalnızca sayıdır; kanal, film ya da adres içermez.
 */

interface Deps {
  press(action: Action): void;
  /** Açık kategorinin kanal sayısı. */
  length(): number;
  source(): Source | undefined;
}

/** Kısa listede kayma olmaz; ölçüm gerçekte olduğundan iyi görünürdü. */
const MIN_ROWS = 50;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const round = (value: number) => Math.round(value * 10) / 10;

/** `work` sürerken geçen kareler. */
async function frames(work: () => Promise<void>): Promise<{ kareSn: number; uzun: number; enUzunMs: number }> {
  const times: number[] = [];
  let running = true;
  const step = (now: number) => {
    times.push(now);
    if (running) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  await work();
  running = false;
  const gaps = times.slice(1).map((time, i) => time - times[i]!);
  const total = gaps.reduce((sum, gap) => sum + gap, 0);
  return { kareSn: round((gaps.length / total) * 1000), uzun: gaps.filter((gap) => gap > 50).length, enUzunMs: round(Math.max(...gaps)) };
}

function freeMemory(): number {
  const { tizen } = globalThis as unknown as { tizen: { systeminfo: { getAvailableMemory(): number } } };
  try {
    return Math.round(tizen.systeminfo.getAvailableMemory() / 1e6);
  } catch {
    return 0;
  }
}

/** Dördü yan yana yüklenir. */
async function load(urls: string[], one: (url: string) => Promise<unknown>): Promise<{ ms: number; acilmayan: number }> {
  const started = performance.now();
  const left = [...urls];
  let failed = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let url = left.shift(); url; url = left.shift()) if ((await one(url).catch(() => undefined)) === undefined) failed++;
  }));
  return { ms: Math.round(performance.now() - started), acilmayan: failed };
}

export function installTrial({ press, length, source }: Deps): void {
  let listedAt = 0;
  const watch = new MutationObserver(() => {
    if (!document.querySelector(".kanal")) return;
    listedAt = Math.round(performance.now());
    watch.disconnect();
  });
  watch.observe(document.getElementById("app")!, { childList: true, subtree: true });

  const lights = document.getElementById("isiklar")!;
  async function measure({ rows = 400, steps = 20, posters = 80 } = {}) {
    const before = freeMemory();
    const focused = () => document.querySelector(".kanal.odak .no")?.textContent;
    /** Kumanda basılı tutulmuş gibi saniyede 20 satır; listenin ucunda geri döner. `satir`: gerçekten gidilen satır. */
    const scroll = async () => {
      let satir = 0;
      let way: Action = "down";
      const result = await frames(async () => {
        for (let i = 0; i < rows; i++) {
          const from = focused();
          press(way);
          if (focused() === from) press((way = way === "down" ? "up" : "down"));
          if (focused() !== from) satir++;
          await wait(50);
        }
      });
      return { ...result, satir };
    };
    /** Her adımda durulur, ışık yeni kanala geçer. */
    const walk = () => frames(async () => {
      for (let i = 0; i < steps; i++) {
        press(i < steps / 2 ? "down" : "up");
        await wait(750);
      }
    });
    const [kaydirmaAcik, isikAcik] = [await scroll(), await walk()];
    lights.style.display = "none";
    const [kaydirmaKapali, isikKapali] = [await scroll(), await walk()];
    lights.style.display = "";

    const account = source();
    const shelves = account?.kind === "xtream" ? (await fetchShelves(account, tvFetch)).movie ?? [] : [];
    const urls = [...new Set(shelves.flatMap(({ adult, titles }) => (adult ? [] : titles.flatMap(({ poster }) => poster ?? []))))].slice(0, posters * 2);
    // İki yol ayrı afişlerle ölçülür; ikincisi öncekinin önbelleğinden yararlanmasın.
    const half = Math.floor(urls.length / 2);
    const pictures = new Pictures<ImageBitmap>(fetchPicture, (picture) => picture.close());
    const afisFetch = await load(urls.slice(0, half), (url) => pictures.want(url, 220, 330));
    const afisImg = await load(urls.slice(half), async (url) => {
      const image = new Image(220, 330);
      image.src = url;
      await image.decode();
      return image;
    });
    return { acilisMs: listedAt, kaydirmaAcik, kaydirmaKapali, isikAcik, isikKapali, afisSayisi: half, afisFetch, afisImg, bosBellekMb: [before, freeMemory()] };
  }

  const panel = make("olcum");
  let running = false;
  async function run(): Promise<void> {
    if (running) return;
    document.body.append(panel);
    if (length() < MIN_ROWS) {
      panel.textContent = `Önce en az ${MIN_ROWS} kanallık bir kategoriye geçin.`;
      return;
    }
    running = true;
    panel.textContent = "Ölçülüyor, yaklaşık iki dakika. Kumandaya dokunmayın.";
    const result = await measure().catch((error: unknown) => ({ hata: (error as Error).name }));
    panel.textContent = Object.entries(result).map(([name, value]) => `${name}: ${JSON.stringify(value).replaceAll('"', "")}`).join("\n");
    running = false;
  }

  let streak = 0;
  document.addEventListener("keydown", ({ keyCode }) => {
    streak = keyCode === 39 ? streak + 1 : 0;
    if (!running && keyCode !== 39) panel.remove();
    if (streak === 6) void run();
  });
  Object.assign(window, { olc: measure });
}

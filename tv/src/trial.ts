import { fetchShelves } from "../../src/core/library.ts";
import type { Channel, Source } from "../../src/core/types.ts";
import { tvFetch } from "./library.ts";
import { type Action, make } from "./navigation.ts";
import { BadPicture, fetchPicture, fetchPoster, Pictures } from "./pictures.ts";
import type { AvListener, AvPlay, Platform } from "./platform.ts";

/**
 * TV'deki ölçümler. Yalnızca `--deneme` derlemesinde bulunur ve kumandayla kullanılır, sonucu ekranda
 * yazar: gerçek hesapla hata ayıklama bağlantısı açılmaz. Sonuç kanal, film ya da adres içermez.
 *   yayın sürerken: tampon, açılış ve beklemeler görünür; denetimler açıkken yukarı tuşu tamponu değiştirip yeniden açar
 *   kanal listesinde art arda altı kez sağa: logolar neden gelmiyor
 *   window.olc(): kare hızı ve afişler (TV'de 2027-01-01'de ölçüldü)
 */

interface Deps {
  press(action: Action): void;
  /** Açık kategorinin kanalları. */
  channels(): readonly Channel[];
  /** Kanalı baştan açar. */
  reopen(): void;
  source(): Source | undefined;
}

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

const BUFFERS = [4, 6, 10, 15];
const seconds = (ms: number) => (ms / 1000).toFixed(1).replace(".", ",");

/** Oynatıcının gördüğünü sayar. Ürün kodu değişmez: araya yalnızca deneme derlemesinde girilir. */
const heard = { buffer: BUFFERS[0]!, chosen: undefined as number | undefined, opened: 0, started: 0, first: 0, last: 0, waits: 0, audio: "", on: false };

export function listenTo(platform: Platform): Platform {
  const { av } = platform;
  const spy: AvPlay = {
    getState: () => av.getState(),
    open: (url) => {
      Object.assign(heard, { opened: performance.now(), started: 0, first: 0, last: 0, waits: 0, audio: "", on: true });
      av.open(url);
    },
    setBufferingParam: (option, unit, amount) => av.setBufferingParam(option, unit, (heard.buffer = heard.chosen ?? amount)),
    setListener: (listener) => av.setListener({
      ...listener,
      oncurrentplaytime: (ms) => {
        if (ms > 0 && !heard.started) Object.assign(heard, { started: performance.now(), first: ms, audio: audioOf(av) });
        heard.last = ms;
        listener.oncurrentplaytime(ms);
      },
      // Açılış tamponu sayılmaz.
      onbufferingstart: () => void (heard.started && heard.waits++),
    } as AvListener),
    setDisplayRect: (...rect) => av.setDisplayRect(...rect),
    setDisplayMethod: (mode) => av.setDisplayMethod(mode),
    prepareAsync: (done, failed) => av.prepareAsync(done, failed),
    play: () => av.play(),
    stop: () => av.stop(),
    close: () => {
      heard.on = false;
      av.close();
    },
    pause: () => av.pause(),
    seekTo: (ms, done, failed) => av.seekTo(ms, done, failed),
    getDuration: () => av.getDuration(),
    getTotalTrackInfo: () => av.getTotalTrackInfo(),
    getCurrentStreamInfo: () => av.getCurrentStreamInfo(),
    setSelectTrack: (type, index) => av.setSelectTrack(type, index),
  };
  return { ...platform, av: spy };
}

/** Sesin yalnızca biçimi ve kanal sayısı; başlık gibi serbest metin alınmaz. */
function audioOf(av: AvPlay): string {
  try {
    const track = av.getTotalTrackInfo().find(({ type }) => type === "AUDIO");
    const { fourCC, channels } = JSON.parse(track?.extra_info ?? "{}") as Record<string, unknown>;
    return [fourCC, channels].filter((part) => /^[\w.-]{1,12}$/.test(String(part ?? ""))).join("/");
  } catch {
    return "?";
  }
}

/** Kategorinin ilk 40 kanalında logonun neden gelip gelmediği. */
async function logos(channels: readonly Channel[]): Promise<Record<string, number>> {
  const some = channels.slice(0, 40);
  const urls = some.flatMap(({ logo }) => logo ?? []);
  const count: Record<string, number> = { kanal: some.length, adresli: urls.length, gelen: 0, http: 0, bicim: 0, boy: 0, dosya: 0, ulasilamayan: 0 };
  await load(urls, async (url) => {
    const outcome = await fetchPicture(url, 92, 50).then(({ bitmap }) => (bitmap.close(), "gelen"), (error: unknown) => (error instanceof BadPicture ? error.reason : "ulasilamayan"));
    count[outcome]!++;
    return true;
  });
  return count;
}

export function installTrial({ press, channels, reopen, source }: Deps): void {
  let listedAt = 0;
  const watch = new MutationObserver(() => {
    if (!document.querySelector(".ana:not(.bos)")) return;
    listedAt = Math.round(performance.now());
    watch.disconnect();
  });
  watch.observe(document.getElementById("app")!, { childList: true, subtree: true, attributeFilter: ["class"] });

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
    const pictures = new Pictures(fetchPoster, ({ bitmap }) => bitmap.close());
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
  const print = (text: string) => {
    panel.textContent = text;
    document.body.append(panel);
  };
  let streak = 0;
  document.addEventListener("keydown", ({ keyCode }) => {
    if (keyCode === 38 && document.querySelector(".denetimler")?.checkVisibility()) {
      heard.chosen = BUFFERS[(BUFFERS.indexOf(heard.buffer) + 1) % BUFFERS.length]!;
      reopen();
      return;
    }
    streak = keyCode === 39 ? streak + 1 : 0;
    if (keyCode !== 39) panel.remove();
    if (streak !== 6) return;
    print("Logolar deneniyor");
    void logos(channels()).then((count) => print(`logo: ${JSON.stringify(count).replaceAll('"', "")}`));
  });
  setInterval(() => {
    const watching = heard.on && !document.querySelector(".kanal")?.checkVisibility();
    if (!watching) {
      if (panel.textContent?.startsWith("Tampon")) panel.remove();
      return;
    }
    // Geride: gerçek zamanla oynayan süre arasındaki fark; her kesinti onu büyütür.
    const late = heard.started ? Math.max(0, performance.now() - heard.started - (heard.last - heard.first)) : 0;
    const opening = (heard.started || performance.now()) - heard.opened;
    print(`Tampon ${heard.buffer} sn · açılış ${seconds(opening)} sn · bekleme ${heard.waits} kez · geride ${seconds(late)} sn · ses ${heard.audio}`);
  }, 250);
  Object.assign(window, { olc: measure });
}

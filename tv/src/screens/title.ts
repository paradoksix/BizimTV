import type { Episode, Info } from "../../../src/core/library.ts";
import type { Kind, Title } from "../../../src/core/types.ts";
import { LongList } from "../long-list.ts";
import { make, type Screen } from "../navigation.ts";
import type { Light, Pictures } from "../pictures.ts";
import type { EpisodeRef, Progress } from "../types.ts";
import { findEpisode, inOrder, isDone, resumePoint } from "../viewer.ts";
import { POSTER, titleParts, wideImage } from "./poster.ts";

export type Details = Info & { episodes?: Episode[] };

interface Deps {
  title: Title;
  kind: Kind;
  info(): Promise<Details>;
  /** `from`: 0 baştan. */
  onPlay(from: number, episode?: Episode): void;
  progress(): Progress | undefined;
  isFavorite(): boolean;
  onFavorite(): void;
  /** Film "f12", bölüm "d7-99". */
  isWatched(id: string): boolean;
  onWatched(on: boolean): void;
  pictures: Pictures;
  light: Light;
  /** Arkada yayın sürüyorsa ışık çizilmez. */
  playing(): boolean;
}

interface Button {
  el: HTMLElement;
  shown(): boolean;
  run(): void;
}

const minutesText = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  return [hours > 0 ? `${hours} sa` : "", minutes % 60 > 0 || hours === 0 ? `${minutes % 60} dk` : ""].filter(Boolean).join(" ");
};

export const leftText = (ms: number): string => `${minutesText(Math.max(1, Math.round(ms / 60_000)))} kaldı`;

/** Sağlayıcı süreyi "01:32:00" ya da dakika olarak yazar; başka yazım gösterilmez. */
export function runtimeText(raw: string | undefined): string {
  const clock = /^(\d{1,2}):(\d\d)(?::\d\d)?$/.exec(raw ?? "");
  const minutes = clock ? Number(clock[1]) * 60 + Number(clock[2]) : Number(/^(\d{1,3})(?:\s*(?:min|dk|m)\b.*)?$/i.exec(raw ?? "")?.[1] ?? 0);
  return minutes > 0 ? minutesText(minutes) : "";
}

/** "2. sezon 5. bölüm" */
export const episodeName = ({ season, episode }: Pick<EpisodeRef, "season" | "episode">): string => (season > 0 ? `${season}. sezon ${episode}. bölüm` : `Özel bölüm ${episode}`);
const seasonName = (season: number): string => (season === 0 ? "Özel bölümler" : `${season}. sezon`);
const ROWS = 5;

/** Film ya da dizinin ayrıntısı. Ayrıntı gelmeden de ad ve oynatma düğmesi kullanılır. */
export function titleScreen(deps: Deps): Screen & { update(): void } {
  const { title, kind, pictures, light } = deps;
  const series = kind === "series";
  let details: Details | undefined;
  let failed = false;
  let episodes: Episode[] = [];
  let seasons: number[] = [];
  let column: "buttons" | "seasons" | "episodes" = "buttons";
  let chosen: Button | undefined;
  /** Kumandaya dokunuldu; gelen ayrıntı odağı yerinden oynatmasın. */
  let touched = false;
  /** Her gösterilişte yenilenir; geç gelen ışık gizli ekranda yakılmaz. */
  let showing: object | undefined;

  const parts = titleParts({ name: title.name, title, kind });
  const wide = make("genis");
  const image = wideImage(wide);
  const about = make("ust-not");
  const plot = make("ozet");
  const cast = make("oyuncular");
  const note = make("bolum-notu");
  const left = make("deger");
  const star = make("yildiz");
  const check = make("onay");
  const place = () => {
    const progress = deps.progress();
    return progress && !isDone(progress) ? progress : undefined;
  };
  /** Yarım kalan bölümün bugünkü karşılığı; dosya numarası değişmiş olabilir. */
  const begun = () => {
    const { episode } = place() ?? {};
    return episode && findEpisode(episodes, episode);
  };
  const button = (el: HTMLElement, shown: () => boolean, run: () => void): Button => ({ el, shown, run });
  const buttons: Button[] = [
    button(make("dugme buyuk", "", make("", "Devam et"), left), () => !series && place() !== undefined, () => deps.onPlay(place()!.ms)),
    button(make("dugme buyuk", "Baştan başlat"), () => !series && place() !== undefined, () => deps.onPlay(0)),
    button(make("dugme buyuk", "Oynat"), () => !series && place() === undefined, () => deps.onPlay(0)),
    button(make("dugme buyuk", "Yeniden dene"), () => series && failed, load),
    button(make("dugme buyuk", "", star, make("", "Favori")), () => true, deps.onFavorite),
    button(make("dugme buyuk", "", check, make("", "İzlendi")), () => !series, () => deps.onWatched(!deps.isWatched(title.id))),
  ];
  const seasonHost = make("sezonlar");
  const episodeHost = make("bolumler");
  const el = make(
    `ekran ayrinti${series ? " dizi" : ""}`, "", wide, make("perde ayrinti-perdesi"),
    make("ayrinti-ust", "", make("baslik iki-satir", parts.name), about, plot, cast, make("dugmeler", "", ...buttons.map((one) => one.el)), note),
    seasonHost, episodeHost,
  );
  const seasonList = new LongList<number>(seasonHost, { rowHeight: 78, rows: 6, draw: (season) => make("kategori", seasonName(season)) });
  const episodeList = new LongList<Episode>(episodeHost, { rowHeight: 94, rows: ROWS, draw: drawEpisode });

  function drawEpisode(episode: Episode): HTMLElement {
    const row = make("bolum", "", make("no", String(episode.episode)), make("ad", episode.title || `${episode.episode}. bölüm`));
    const progress = place();
    if (progress && progress.total > 0 && begun() === episode) {
      const filled = make("ilerleme-dolu");
      filled.style.transform = `scaleX(${Math.min(1, progress.ms / progress.total).toFixed(3)})`;
      row.append(make("ilerleme", "", filled));
    }
    if (deps.isWatched(`${title.id}-${episode.id}`)) row.append(make("izlendi"));
    return row;
  }

  const offered = () => buttons.filter(({ shown }) => shown());

  function draw(): void {
    const shown = offered();
    if (!chosen || !shown.includes(chosen)) chosen = shown[0];
    for (const one of buttons) {
      one.el.hidden = !shown.includes(one);
      one.el.classList.toggle("odak", column === "buttons" && one === chosen);
    }
    const progress = place();
    left.textContent = progress && progress.total > 0 ? leftText(progress.total - progress.ms) : "";
    left.hidden = left.textContent === "";
    star.classList.toggle("dolu", deps.isFavorite());
    check.classList.toggle("dolu", deps.isWatched(title.id));
    about.textContent = [details?.year ?? parts.year, runtimeText(details?.runtime), details?.genres?.slice(0, 3).join(", ")].filter(Boolean).join(" · ");
    plot.textContent = details?.plot ?? "";
    cast.textContent = details?.cast?.slice(0, 6).join(", ") ?? "";
    note.textContent = !series || episodes.length > 0 ? "" : failed ? "Bölümler okunamadı" : details ? "Bu dizinin bölümü yok" : "Bölümler yükleniyor";
    seasonHost.hidden = episodeHost.hidden = episodes.length === 0;
    seasonList.activate(column === "seasons");
    episodeList.activate(column === "episodes");
  }

  /** Bölüm sütununu verilen bölümün sezonuyla doldurur. */
  function open(episode: Episode): void {
    seasonList.set(seasons, seasons.indexOf(episode.season));
    const list = episodes.filter(({ season }) => season === episode.season);
    episodeList.set(list, list.indexOf(episode));
  }

  /** Odağı sıradaki bölüme getirir; bilinmiyorsa ilk bölüme. Özel bölümler başa sayılmaz. */
  function settle(): void {
    if (episodes.length === 0) return;
    const progress = deps.progress();
    const next = (progress && resumePoint(episodes, progress)?.episode) ?? (progress?.episode && findEpisode(episodes, progress.episode));
    open(next ?? episodes.find(({ season }) => season > 0) ?? episodes[0]!);
  }

  async function load(): Promise<void> {
    failed = touched = false;
    chosen = undefined;
    draw();
    try {
      const found = await deps.info();
      details = found;
      episodes = inOrder(found.episodes ?? []);
      seasons = [...new Set(episodes.map(({ season }) => season))];
      settle();
      if (episodes.length > 0 && !touched) column = "episodes";
    } catch {
      failed = true;
      // Odak, ne yapılacağını söyleyen düğmeye gelir.
      if (!touched) chosen = undefined;
    }
    draw();
    if (showing) paint();
  }

  /** Geniş görsel yoksa afişin ışığı kalır. */
  function paint(): void {
    if (details?.background) void image.show(details.background);
  }

  async function glow(mine: object): Promise<void> {
    const poster = title.poster ? await pictures.want(title.poster, POSTER.width, POSTER.height) : undefined;
    if (showing === mine && !deps.playing()) light.show(poster, title.name);
  }

  return {
    el,
    update: draw,
    press: (action) => {
      if (action === "back") return false;
      touched = true;
      if (action === "yellow") {
        deps.onFavorite();
      } else if (column === "buttons") {
        const shown = offered();
        const at = shown.indexOf(chosen!);
        if (action === "left" || action === "right") chosen = shown[Math.max(0, Math.min(at + (action === "right" ? 1 : -1), shown.length - 1))];
        if (action === "down" && episodes.length > 0) column = "episodes";
        if (action === "ok") {
          chosen!.run();
          if (el.hidden) return true;
        }
      } else if (action === "up" || action === "down") {
        const list = column === "episodes" ? episodeList : seasonList;
        if (!list.move(action === "down" ? 1 : -1)) {
          if (action === "up") column = "buttons";
        } else if (column === "seasons") {
          episodeList.set(episodes.filter(({ season }) => season === seasonList.item), 0);
        }
      } else if (action === "left") {
        column = "seasons";
      } else if (column === "seasons") {
        if (action === "right" || action === "ok") column = "episodes";
      } else if (action === "ok") {
        const episode = episodeList.item!;
        deps.onPlay(begun() === episode ? place()!.ms : 0, episode);
        return true;
      }
      draw();
      return true;
    },
    shown: () => {
      const mine = (showing = {});
      void glow(mine);
      if (details) {
        // Oynatıcıdan dönüldü: sıradaki bölüm değişmiş olabilir.
        settle();
        draw();
        paint();
      } else {
        void load();
      }
    },
    hidden: () => {
      showing = undefined;
      image.clear();
    },
  };
}

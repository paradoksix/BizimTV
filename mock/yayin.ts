/** Kısa bir MPEG-TS parçasını, sayaç ve zaman damgalarını ilerleterek hiç bitmeyen canlı yayına çevirir. */

const PACKET = 188;
const WRAP = 2 ** 33;

/** n. turun baytlarını veren işlev. `seconds` parçanın tam süresidir. */
export function looper(clip: Uint8Array, seconds: number): (turn: number) => Uint8Array<ArrayBuffer> {
  const perTurn = new Map<number, number>();
  const counters: [offset: number, pid: number][] = [];
  const clocks: [offset: number, base: number][] = [];
  const stamps: [offset: number, value: number][] = [];
  for (let i = 0; i + PACKET <= clip.length; i += PACKET) {
    const pid = ((clip[i + 1]! & 0x1f) << 8) | clip[i + 2]!;
    const adaptation = clip[i + 3]! & 0x20;
    const payload = clip[i + 3]! & 0x10;
    if (pid === 0x1fff) continue;
    counters.push([i + 3, pid]);
    if (payload) perTurn.set(pid, (perTurn.get(pid) ?? 0) + 1);
    if (adaptation && clip[i + 4]! > 0 && clip[i + 5]! & 0x10) {
      const at = i + 6;
      clocks.push([at, clip[at]! * 2 ** 25 + clip[at + 1]! * 2 ** 17 + clip[at + 2]! * 2 ** 9 + clip[at + 3]! * 2 + (clip[at + 4]! >> 7)]);
    }
    const p = i + 4 + (adaptation ? clip[i + 4]! + 1 : 0);
    const starts = payload && clip[i + 1]! & 0x40 && clip[p] === 0 && clip[p + 1] === 0 && clip[p + 2] === 1;
    if (!starts) continue;
    for (let at = p + 9, flags = clip[p + 7]! >> 6; flags & 2; at += 5, flags = (flags << 1) & 2) {
      stamps.push([at, ((clip[at]! >> 1) & 7) * 2 ** 30 + clip[at + 1]! * 2 ** 22 + (clip[at + 2]! >> 1) * 2 ** 15 + clip[at + 3]! * 2 ** 7 + (clip[at + 4]! >> 1)]);
    }
  }
  return (turn) => {
    const out = new Uint8Array(clip);
    const shift = Math.round(turn * seconds * 90_000);
    for (const [at, pid] of counters) out[at] = (out[at]! & 0xf0) | ((out[at]! + turn * (perTurn.get(pid) ?? 0)) & 15);
    for (const [at, base] of clocks) {
      const v = (base + shift) % WRAP;
      out[at] = v / 2 ** 25;
      out[at + 1] = v / 2 ** 17;
      out[at + 2] = v / 2 ** 9;
      out[at + 3] = v / 2;
      out[at + 4] = (out[at + 4]! & 0x7f) | ((v % 2) << 7);
    }
    for (const [at, value] of stamps) {
      const v = (value + shift) % WRAP;
      out[at] = (out[at]! & 0xf1) | (Math.floor(v / 2 ** 30) << 1);
      out[at + 1] = v / 2 ** 22;
      out[at + 2] = (Math.floor(v / 2 ** 15) << 1) | 1;
      out[at + 3] = v / 2 ** 7;
      out[at + 4] = (v << 1) | 1;
    }
    return out;
  };
}

export interface Ending {
  seconds: number;
  /** Başta beklemeden yollanan yayın, saniye. Gerçek sağlayıcılar çoğu kez birkaç saniye biriktirir. */
  burst: number;
  /** Yayının kaçıncı saniyede kesileceği; yoksa hiç kesilmez. */
  after?: number;
  /** bitir: bağlantı düzgün kapanır. kopar: hatayla kopar. sus: bağlantı açık kalır, veri gelmez. */
  how?: "bitir" | "kopar" | "sus";
}

export function endless(clip: Uint8Array, { seconds, burst, after = Infinity, how = "bitir" }: Ending): ReadableStream<Uint8Array<ArrayBuffer>> {
  const turnBytes = looper(clip, seconds);
  const packets = Math.floor(clip.length / PACKET);
  const started = Date.now();
  let sent = 0;
  let turn = -1;
  let bytes = new Uint8Array();
  let timer: ReturnType<typeof setTimeout> | undefined;
  return new ReadableStream({
    async pull(controller) {
      for (;;) {
        const elapsed = (Date.now() - started) / 1000;
        if (elapsed >= after) {
          if (how === "bitir") return controller.close();
          if (how === "kopar") return controller.error(new Error("yayın koptu"));
          return new Promise(() => {});
        }
        const due = Math.floor(((elapsed + burst) / seconds) * packets);
        if (due > sent) {
          if (Math.floor(sent / packets) !== turn) bytes = turnBytes((turn = Math.floor(sent / packets)));
          const from = sent % packets;
          const to = Math.min(packets, from + due - sent);
          sent += to - from;
          return controller.enqueue(bytes.slice(from * PACKET, to * PACKET));
        }
        await new Promise((resolve) => (timer = setTimeout(resolve, 200)));
      }
    },
    cancel: () => clearTimeout(timer),
  });
}

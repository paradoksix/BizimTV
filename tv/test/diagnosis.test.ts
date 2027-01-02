import { expect, test } from "vitest";
import { eventText, type LastStream, streamText } from "../src/screens/diagnosis.ts";

test.each<[string, LastStream | undefined]>([
  ["Bu açılışta yayın açılmadı", undefined],
  ["TS · 1920×1080 · H264 · AACL 2 kanal", { format: "ts", width: 1920, height: 1080, video: "H264", audio: "AACL", channels: 2 }],
  ["HLS · HEVC · AC-3", { format: "m3u8", width: 1920, video: "HEVC", audio: "AC-3" }],
  ["MKV · 3840×2160", { format: "mkv", width: 3840, height: 2160, channels: 6 }],
  ["Teknik bilgisi okunamadı", {}],
  // Uzantı sağlayıcıdan gelir
  ["H264", { format: "http://panel.example/1", video: "H264" }],
])("son yayın: %s", (text, stream) => {
  expect(streamText(stream)).toBe(text);
});

test("olayın satırı: gün, saat, yer, kod ve kaç kez", () => {
  const at = new Date(2027, 0, 2, 20, 15).getTime();
  expect(eventText({ at, where: "canli", code: "PLAYER_ERROR_CONNECTION_FAILED", times: 3 })).toBe("2 Ocak 20:15 · Canlı yayın · PLAYER_ERROR_CONNECTION_FAILED · 3 kez");
  expect((["film", "liste", "arsiv", "program", "yedek", "uygulama"] as const).map((where) => eventText({ at, where, code: "x" }).split(" · ")[1])).toEqual(["Film", "Yayın listesi", "Film ve dizi listesi", "Program bilgisi", "Yedek", "Uygulama"]);
});

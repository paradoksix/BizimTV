import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { type Action, actionOf, KEYS, Navigator, type Screen } from "../src/navigation.ts";
import { fakeDocument, FakeElement } from "./fake-dom.ts";

let root: FakeElement;
let exits: number;
let navigator: Navigator;
beforeEach(() => {
  vi.stubGlobal("document", fakeDocument);
  root = new FakeElement();
  exits = 0;
  navigator = new Navigator(root as never, () => void exits++);
});
afterEach(() => void vi.unstubAllGlobals());

function screen(name: string, handles: Action[] = []) {
  const el = new FakeElement();
  el.textContent = name;
  const log: string[] = [];
  const made: Screen = {
    el: el as never,
    press: (action) => (log.push(action), handles.includes(action)),
    shown: () => void log.push("shown"),
    hidden: () => void log.push("hidden"),
  };
  return { made, log, el };
}
const visible = () => root.children.filter(({ hidden }) => !hidden).map(({ textContent }) => textContent);
const press = (...actions: Action[]) => actions.forEach((action) => navigator.press(action, false));

test("tuş kodları", () => {
  const none = new Map<number, string>();
  expect([38, 40, 37, 39, 13, 10009].map((code) => actionOf(code, none))).toEqual(["up", "down", "left", "right", "ok", "back"]);
  expect([427, 65, 0, 49].map((code) => actionOf(code, none))).toEqual([undefined, undefined, undefined, undefined]);
});

test("TV'nin kaydettiği tuşlar; CH'ye basma Guide gönderir", () => {
  const names = new Map(KEYS.map((name, i) => [1_000 + i, name]));
  const actions = KEYS.map((_, i) => actionOf(1_000 + i, names));
  expect(Object.fromEntries(KEYS.map((name, i) => [name, actions[i]]))).toEqual({
    ChannelUp: "next", ChannelDown: "previous", Guide: "list", ColorF0Red: "red", ColorF1Green: "green", ColorF2Yellow: "yellow", ColorF3Blue: "blue",
    ...Object.fromEntries(Array.from({ length: 10 }, (_, i) => [String(i), `digit${i}`])),
  });
  expect(actionOf(7, new Map([[7, "MediaPlayPause"]]))).toBeUndefined();
});

test("üste açılan ekran ötekini gizler, Geri geri getirir", () => {
  const [a, b] = [screen("a"), screen("b")];
  navigator.open(a.made);
  navigator.open(b.made);
  expect([visible(), a.log]).toEqual([["b"], ["shown", "hidden"]]);
  press("back");
  expect([visible(), a.log, b.log]).toEqual([["a"], ["shown", "hidden", "shown"], ["shown", "back", "hidden"]]);
  expect(root.children).toHaveLength(1);
});

test("Geri'yi kullanan ekran kapanmaz", () => {
  const [a, b] = [screen("a"), screen("b", ["back"])];
  navigator.open(a.made);
  navigator.open(b.made);
  press("back");
  expect(visible()).toEqual(["b"]);
});

test("returnTo alttaki ekrana döner, üstündekileri kapatır", () => {
  const [a, b, c] = [screen("a"), screen("b"), screen("c")];
  navigator.open(a.made);
  expect(navigator.returnTo(a.made)).toBe(false); // zaten üstte
  navigator.open(b.made);
  navigator.open(a.made);
  navigator.open(c.made);
  expect([navigator.returnTo(b.made), visible(), c.log.at(-1)]).toEqual([true, ["b"], "hidden"]);
  press("back");
  expect(visible()).toEqual(["a"]);
  expect([navigator.returnTo(c.made), visible()]).toEqual([false, ["a"]]);
});

test("replace yığını boşaltır", () => {
  navigator.open(screen("a").made);
  navigator.open(screen("b").made);
  navigator.replace(screen("c").made);
  expect([visible(), root.children.length]).toEqual([["c"], 1]);
  press("back");
  expect(visible()).toHaveLength(2); // ekran ve çıkış sorusu
});

test("son ekranda Geri çıkışı sorar; ilk odak Vazgeç'tedir", () => {
  const a = screen("a");
  navigator.open(a.made);
  press("back");
  expect(root.focused()).toEqual(["Vazgeç"]);
  expect(visible().at(-1)).toContain("ViTV’den çıkılsın mı?");
  press("ok");
  expect([exits, visible()]).toEqual([0, ["a"]]);
  press("back", "right", "ok");
  expect(exits).toBe(1);
});

test("soru açıkken tuş ekrana gitmez, Geri yalnızca soruyu kapatır", () => {
  const a = screen("a");
  navigator.open(a.made);
  let ran = 0;
  navigator.ask({ title: "Hesap değiştirilsin mi?", text: "Açıklama", action: "Değiştir", run: () => void ran++ });
  a.log.length = 0;
  press("down", "right", "left", "right");
  expect([a.log, root.focused()]).toEqual([[], ["Değiştir"]]);
  press("back");
  expect([visible(), ran, a.log]).toEqual([["a"], 0, []]);
  navigator.ask({ title: "Hesap değiştirilsin mi?", action: "Değiştir", run: () => void ran++ });
  press("right", "ok");
  expect([visible(), ran]).toEqual([["a"], 1]);
});

test("basılı tutulan tuş bir kez sayılır; yalnızca yön tuşları ve CH yinelenir", () => {
  const a = screen("a");
  navigator.open(a.made);
  for (const action of ["ok", "back", "down", "list", "yellow", "blue", "digit1", "next", "previous"] as const) navigator.press(action, true);
  expect(a.log).toEqual(["shown", "down", "next", "previous"]);
});

test("altta da duran ekran kapanınca sayfadan çıkarılmaz", () => {
  const [a, b] = [screen("a"), screen("b")];
  navigator.open(a.made);
  navigator.open(b.made);
  navigator.open(a.made);
  press("back");
  expect([visible(), root.children.includes(a.el), a.el.hidden]).toEqual([["b"], true, true]);
  navigator.open(a.made);
  navigator.returnTo(b.made);
  expect([visible(), root.children.includes(a.el)]).toEqual([["b"], true]);
  press("back");
  expect([visible(), root.children.length]).toEqual([["a"], 1]);
});

test("ekranı değiştiren tuş basılı kalınca yenisine geçmez", () => {
  const b = screen("b");
  const a = screen("a");
  const made: Screen = { ...a.made, press: () => (navigator.open(b.made), true) };
  navigator.open(made);
  navigator.press("left", false);
  navigator.press("left", true);
  expect(b.log).toEqual(["shown"]);
  navigator.press("left", false);
  navigator.press("left", true);
  expect(b.log).toEqual(["shown", "left", "left"]);
});

test("ekran kendiliğinden değişirse eski soru kapanır", () => {
  navigator.open(screen("a").made);
  press("back");
  const b = screen("b");
  navigator.replace(b.made);
  expect(visible()).toEqual(["b"]);
  press("down");
  expect(b.log).toEqual(["shown", "down"]);
});

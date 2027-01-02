import { expect, test } from "vitest";
import type { Fetch } from "../../src/core/types.ts";
import { record, redact } from "../../tools/kayit.mjs";
import { scan } from "../../tools/tara.mjs";
import { viaPanel } from "./helpers.ts";

const secrets = { host: "gizli.sunucu.net", username: "ali veli", password: "p&1" };

test("bilgiler her yazımda ayıklanır", () => {
  const out = redact(
    'http://gizli.sunucu.net:80/live/ali%20veli/p%261/1.ts {"password":"p&1","username":"ali veli","url":"GIZLI.sunucu.net"} ?username=ali+veli http://logo.gizli2.net/a.png 81.2.3.4',
    secrets,
  );
  expect(out).not.toMatch(/gizli|ali|p&1|p%261|81\.2\.3\.4/i);
  expect(out).toContain("/live/kullanici/parola/1.ts");
  expect(out).toContain("/a.png");
});

test("bilgisi bilinmeyen adreslerdeki kullanıcı ve şifre de ayıklanır", () => {
  const out = redact("http://baska.net/series/kim/sifre/5.mkv http://baska.net:80/kim/sifre/77", secrets);
  expect(out).not.toMatch(/kim|sifre|baska/);
});

test("kayıt: özet sayı ve alan adı verir, hiçbir çıktı bilgi içermez", async () => {
  // Uydurma sağlayıcı, adı ve şifresi "gerçek" görünen bir hesaba dönüştürülür.
  const f: Fetch = async (url, init) => {
    const reply = await viaPanel(url.replaceAll("gizlikisi", "kullanici").replaceAll("cokgizli", "parola").replaceAll("gizlisunucu.net", "panel.example"), init);
    const text = (await reply.text()).replaceAll("kullanici", "gizlikisi").replaceAll("parola", "cokgizli").replaceAll("panel.example", "gizlisunucu.net");
    return new Response(reply.status === 302 ? "" : text, { status: reply.status === 302 ? 200 : reply.status, headers: { "content-type": "application/json" } });
  };
  const { summary, files } = await record({ base: "http://gizlisunucu.net:8080", username: "gizlikisi", password: "cokgizli" }, f);
  expect(summary.adimlar["canli-kanallar"]).toMatchObject({ durum: 200, sayi: 8, alanlar: expect.arrayContaining(["stream_id", "name"]) });
  expect(summary.adimlar["m3u"]).toMatchObject({ durum: 200, sayi: 9 });
  expect(summary.adimlar["program-1"]).toMatchObject({ durum: 200, sayi: 3 });
  expect(summary.hesap).toMatchObject({ bicimler: ["m3u8", "ts", "rtmp"], enCokBaglanti: "1", durum: "Active" });
  expect(Object.keys(files)).toContain("canli-kanallar.json");
  expect(JSON.stringify({ summary, files })).not.toMatch(/gizlikisi|cokgizli|gizlisunucu/);
  expect(JSON.stringify(summary)).not.toMatch(/TRT|https?:/);
});

test("sağlayıcının bildirdiği asıl sunucu adı da ayıklanır", async () => {
  const f: Fetch = async (url, init) => {
    const reply = await viaPanel(url, init);
    if (reply.status === 302) return new Response("");
    const text = (await reply.text()).replaceAll('"url":"panel.example"', '"url":"hat.asilad.net"').replaceAll("KANAL", "hat.asilad.net");
    return new Response(text.replace('"auth":1', '"auth":1,"message":"AsilAd TV\'ye hoş geldiniz"'), { status: reply.status });
  };
  const { files } = await record({ base: "http://panel.example:8080", username: "kullanici", password: "parola" }, f);
  expect(files["hesap.json"]).toContain("server_info");
  expect(JSON.stringify(files)).not.toMatch(/asilad/i);
});

test("kayıt: şifre istatistiklerde geçen kısa bir sayı olsa da tamamlanır", async () => {
  const f: Fetch = (url, init) => viaPanel(url.replace(/password=\d+/, "password=parola").replace(/\/\d+\/(\d+\.)/, "/parola/$1"), init);
  for (const password of ["2", "20", "200"]) {
    const { summary } = await record({ base: "http://panel.example:8080", username: "kullanici", password }, f);
    expect(summary.adimlar["canli-kanallar"]).toMatchObject({ durum: 200, sayi: 8 });
  }
});

test("kayıt: yanıt vermeyen adım diğerlerini durdurmaz", async () => {
  const f: Fetch = async (url, init) => {
    if (url.includes("get_live_streams")) throw new TypeError(`http://gizli/${url}`);
    return viaPanel(url, init);
  };
  const { summary } = await record({ base: "http://panel.example:8080", username: "kullanici", password: "parola" }, f);
  expect(summary.adimlar["canli-kanallar"]).toEqual({ hata: "TypeError", sure: expect.any(Number) });
  expect(summary.adimlar["canli-kategoriler"]).toMatchObject({ durum: 200, sayi: 6 });
});

// Örnekler parçalı yazılır; yoksa tarama bu dosyanın kendisinde bulgu verirdi.
const host = "gercek" + ".net";

test.each([
  ["yayın adresi", `http://${host}:80/live/veli/123/1.ts`],
  ["liste adresi", `http://${host}/get.php?username=veli&password=1`],
  ["liste adresi, ters sıra", `http://${host}/get.php?password=1&type=m3u&username=veli`],
  ["kısa yayın adresi", `http://${host}:8080/veli/123/4411`],
  ["uzantılı kısa yayın adresi", `#EXTINF:-1,A\nhttp://${host}:8080/veli/123/4411.ts\n`],
  ["JSON'da şifre", `{"username":"veli","pass` + `word":"123"}`],
  ["kurulum adresi", "https://bir.iki" + ".workers.dev/"],
  ["eklenti anahtarı", `/${"a".repeat(43)}/manifest.json`],
  ["özel ağ adresi", "sdb connect 192.168" + ".1.34:26101"],
  ["özel ağ adresi, 10", "TV 10.0" + ".0.7 adresinde"],
  ["özel ağ adresi, 172", "172.20" + ".3.4"],
  ["DUID", "DUID: " + "ABCD2345EFGH6"],
  ["DUID, sorgu", "duid=" + "ABCD2345EFGH6"],
  ["sertifika parolası, komut", "--pass" + "word gercekparola1"],
  ["sertifika parolası, profil", '<profileitem ca="" pass' + 'word="gercekparola1" />'],
  ["sertifika parolası, tırnaklı", "--pass" + 'word "gercekparola1"'],
  ["sertifika parolası, eşittir ve tırnak", "--pass" + "word='gercekparola1'"],
  ["sertifika parolası, tek tırnaklı profil", "pass" + "word='gercekparola1'"],
  ["cihaz anahtarı", "authorization: Bea" + `rer ${"a1_-".repeat(10)}xyz`],
  ["ViTV sunucusu", `{ "sunu` + `cu": "https://${host}" }`],
  ["DUID, iki nokta olmadan", "TV DU" + "ID ABCD2345EFGH6"],
  ["DUID, tabloda", "| DU" + "ID | `ABCD2345EFGH6` |"],
  ["DUID, küçük harf", "du" + "id ABCD2345EFGH6"],
  ["ViTV sunucusu, komut", `node tv/derle.mjs --sunu` + `cu https://${host}`],
  ["ViTV sunucusu, tek tırnak", "sunu" + `cu: 'https://${host}'`],
  ["şifre, boşluklu", "pass" + 'word = "gercekparola1"'],
  ["adresin başında şifre", `http://veli:123` + `@${host}/a.m3u`],
  ["adresin yolunda şifre", `http://${host}/playlist/veli` + "/123/m3u_plus"],
])("tarama yakalar: %s", (_, text) => {
  expect(scan(text)).toHaveLength(1);
});

test.each([
  "http://panel.example:8080/live/kullanici/parola/1.ts",
  "http://localhost:8800/get.php?username=kullanici&password=parola",
  "`${source.base}/live/${path}.${format}`",
  "http://panel.example:8080/kullanici/parola/4411.ts",
  '{"username":"kullanici","password":"parola"}',
  "https://github.com/Stremio/stremio-bugs/issues/3025",
  "192.0.2.7",
  '"version": "10.1.2"',
  "172.32.0.1",
  '<input password="parola">',
  "--password <parola>",
  "--prompt-password",
  "--password 'parola'",
  "password='parola'",
  "Bearer <cihaz anahtarı>",
  "`Bearer ${key}`",
  '{ "sunucu": "https://sunucu.example" }',
  '{ "sunucu": "http://localhost:8811" }',
  "DUID YAZILMAMALIDIR",
  "node tv/derle.mjs [--deneme] [--sunucu <adres>]",
  "http://kullanici:parola@liste.example/playlist/kullanici/parola/m3u",
  "DUID yazılmaz; yerine DEVICE_DUID kullanılır",
])("tarama uydurmayı geçer: %s", (text) => {
  expect(scan(text)).toEqual([]);
});

test("Samsung belgelerindeki örnek ağ adresleri bulgu sayılmaz", () => {
  const text = "192.168" + ".0.10 --pass" + "word gercekparola1";
  expect(scan(text, "docs/samsung/1-kurulum/a.md")).toEqual(["sertifika parolası"]);
  expect(scan(text, "docs/a.md")).toHaveLength(2);
});

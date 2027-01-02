// Hata ayıklama kipindeki uygulamada bir ifade çalıştırır, konsolunu yazar:
//   node tv-deneme/bag.mjs <yerel port> "<ifade>" [dinleme saniyesi]
const [port, ifade, saniye = "1"] = process.argv.slice(2);
const sayfa = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((s) => s.webSocketDebuggerUrl);
const { Browser } = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
console.log(`motor ${Browser}, sayfa ${sayfa.title}`);
const ws = new WebSocket(sayfa.webSocketDebuggerUrl);
ws.onmessage = ({ data }) => {
  const m = JSON.parse(data);
  if (m.id === 2) console.log("sonuç:", JSON.stringify(m.result?.result?.value ?? m.result ?? m.error));
  if (m.method === "Runtime.consoleAPICalled") console.log("konsol:", m.params.args.map((a) => a.value).join(" "));
};
ws.onopen = () => {
  ws.send(JSON.stringify({ id: 1, method: "Runtime.enable" }));
  ws.send(JSON.stringify({ id: 2, method: "Runtime.evaluate", params: { expression: ifade, returnByValue: true } }));
  setTimeout(() => process.exit(0), Number(saniye) * 1000);
};

/** Uydurma sağlayıcıyı yerelde sunar: node mock/serve.ts [port] [kayıt anahtarı] */
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { panel } from "./panel.ts";
import { rehearsal } from "./prova.ts";

const port = Number(process.argv[2] ?? 8800);
const folder = new URL("../tv-deneme/ornek/", import.meta.url);

const extra = rehearsal(async (name) => {
  const bytes = await readFile(new URL(name, folder)).catch(() => undefined);
  return bytes ? new Response(bytes, { headers: { "content-length": String(bytes.length) } }) : new Response("", { status: 404 });
}, process.argv[3]);

createServer(async (incoming, response) => {
  const method = incoming.method ?? "GET";
  const chunks: Buffer[] = [];
  if (method === "POST") for await (const chunk of incoming) chunks.push(chunk);
  const body = method === "POST" ? Buffer.concat(chunks) : undefined;
  const request = new Request(`http://localhost:${port}${incoming.url}`, { method, headers: incoming.headers as Record<string, string>, ...(body ? { body } : {}) });
  const reply = (await extra(request)) ?? (await panel(request));
  response.writeHead(reply.status, Object.fromEntries(reply.headers));
  if (!reply.body) return void response.end();
  // Koparılan yayın ya da ayrılan izleyici sunucuyu düşürmesin.
  await pipeline(Readable.fromWeb(reply.body as never), response).catch(() => response.destroy());
}).listen(port, () => console.log(`uydurma sağlayıcı: http://localhost:${port}`));

/** Uydurma sağlayıcıyı yerelde sunar: node mock/serve.ts [port] */
import { createServer } from "node:http";
import { panel } from "./panel.ts";

const port = Number(process.argv[2] ?? 8800);

createServer(async (request, response) => {
  const reply = await panel(new Request(`http://localhost:${port}${request.url}`));
  response.writeHead(reply.status, Object.fromEntries(reply.headers));
  response.end(Buffer.from(await reply.arrayBuffer()));
}).listen(port, () => console.log(`uydurma sağlayıcı: http://localhost:${port}`));

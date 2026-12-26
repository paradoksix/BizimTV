/** Uydurma sağlayıcının Cloudflare'deki hâli; TV provası için ayrı bir Worker olarak yayınlanır. */
import { panel, VIDEO } from "./panel.ts";

const PASSED = ["content-length", "content-range", "accept-ranges"];

/** Barındıran site videoyu genel dosya türüyle verir ve bazı oynatıcılar onu açmaz; gerçek panel gibi doğru türle verilir. */
async function video(request: Request): Promise<Response> {
  const range = request.headers.get("range");
  const file = await fetch(VIDEO, { method: request.method, headers: range ? { range } : {} });
  const headers = new Headers({ "content-type": "video/mp4" });
  for (const name of PASSED) {
    const value = file.headers.get(name);
    if (value) headers.set(name, value);
  }
  return new Response(file.body, { status: file.status, headers });
}

export default {
  fetch: async (request: Request): Promise<Response> => {
    const reply = await panel(request);
    return reply.headers.get("location") === VIDEO ? video(request) : reply;
  },
};

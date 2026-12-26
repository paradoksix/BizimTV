/** Uydurma sağlayıcının TV provası için geçici olarak yayınlanan hâli. */
import { panel } from "./panel.ts";

export default { fetch: (request: Request) => panel(request) };

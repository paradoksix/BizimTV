/** Panelden girilen gizli değerler; girilene kadar yokturlar. */
interface Secrets {
  SETUP_PASSWORD?: string;
  CONFIG_KEY?: string;
}
interface Env extends Secrets {}
declare namespace Cloudflare {
  interface Env extends Secrets {}
}

import { KVNamespace } from "@cloudflare/workers-types";

// Browser Run binding, see https://developers.cloudflare.com/browser-run/quick-actions/
export interface BrowserRun {
  quickAction(action: "screenshot", options: Record<string, unknown>): Promise<Response>;
}

// Cloudflare Workers environment bindings
export interface Bindings {
  ASSETS: any; // Static Assets binding
  BROWSER: BrowserRun; // Browser Run binding
  KV: KVNamespace; // KV storage binding, stores the latest screenshots
  // Add other bindings here as needed
}

// Hono app context type
export interface HonoEnv {
  Bindings: Bindings;
}

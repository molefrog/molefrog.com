import { Context } from "hono";
import { BrowserRun, HonoEnv } from "../types";

const REVALIDATION_TIME = 60 * 60 * 1000; // 1 hour
const LOCK_TTL = 120; // seconds, how long one refresh keeps others from starting
const KEY_PREFIX = "screenshot:v2:";
const MAX_ATTEMPTS = 3;
const RETRY_DELAY = 10; // seconds

type Target = {
  url: string;
  // wait for this element before capturing
  waitFor?: string;
  // extra CSS injected into the page
  css?: string;
};

const TARGETS: Record<string, Target> = {
  github: {
    url: "https://github.com/molefrog",
    waitFor: ".js-calendar-graph",
    css: `header[role="banner"] { display: none !important; }`,
  },
  fira: { url: "https://firaresearch.com" },
  ficus: { url: "https://ficus.io" },
};

type Metadata = { time: number };

/**
 * Take a screenshot using a Browser Run Quick Action: a single call,
 * no browser session to launch and drive from the Worker.
 */
async function takeScreenshot(target: Target, browser: BrowserRun): Promise<ArrayBuffer> {
  for (let attempt = 1; ; attempt++) {
    const response = await browser.quickAction("screenshot", {
      url: target.url,
      viewport: { width: 1400, height: 860, deviceScaleFactor: 1.5 },
      screenshotOptions: { type: "webp", quality: 85 },
      gotoOptions: { waitUntil: "load", timeout: 20000 },
      ...(target.waitFor && { waitForSelector: { selector: target.waitFor, timeout: 5000 } }),
      addStyleTag: [{ content: `::-webkit-scrollbar { display: none; } ${target.css ?? ""}` }],
    });

    if (response.ok) {
      return response.arrayBuffer();
    }

    // Quick Actions are rate limited (1 request every 10 seconds on the free plan),
    // so two cold screenshots in a row need a short wait in between
    if (response.status === 429 && attempt < MAX_ATTEMPTS) {
      const retryAfter = Number(response.headers.get("retry-after")) || RETRY_DELAY;
      await new Promise((resolve) => setTimeout(resolve, Math.min(retryAfter, RETRY_DELAY) * 1000));
      continue;
    }

    throw new Error(`Browser Run responded with ${response.status}: ${await response.text()}`);
  }
}

function imageResponse(image: ArrayBuffer, time: number): Response {
  return new Response(image, {
    headers: {
      "content-type": "image/webp",
      "cache-control": "public, max-age=3600, s-maxage=604800", // 1 hour browser cache, 7 days CDN cache
      // timestamp that won't be modified by CDN
      "x-screenshot-time": new Date(time).toISOString(),
    },
  });
}

const isStale = (time: number) => Date.now() - time >= REVALIDATION_TIME;

/**
 * Screenshots are kept in KV (shared by all locations) with the edge cache in front of it.
 * A stale screenshot is served right away and refreshed in the background, so visitors
 * only ever wait for the browser when there is no screenshot at all.
 */
export async function handleScreenshot(c: Context<HonoEnv>) {
  const website = c.req.param("website") ?? "";
  const target = Object.hasOwn(TARGETS, website) ? TARGETS[website] : undefined;

  if (!target) {
    return c.text("(ﾉ´ヮ`)ﾉ*: [404]", 404);
  }

  const key = KEY_PREFIX + website;
  const cache = (caches as any).default;
  const cacheUrl = new URL(`/screenshot/${website}`, c.req.url).toString();

  const refresh = async () => {
    const image = await takeScreenshot(target, c.env.BROWSER);
    const time = Date.now();

    await Promise.all([
      c.env.KV.put(key, image, { metadata: { time } satisfies Metadata }),
      cache.put(cacheUrl, imageResponse(image, time)),
    ]);

    return imageResponse(image, time);
  };

  // Refresh in the background, unless another request has started one recently
  const refreshInBackground = () =>
    c.executionCtx.waitUntil(
      (async () => {
        try {
          const lockKey = `${key}:lock`;
          if (await c.env.KV.get(lockKey)) return;
          await c.env.KV.put(lockKey, "1", { expirationTtl: LOCK_TTL });

          await refresh();
        } catch (error) {
          console.error("Background revalidation failed:", error);
        }
      })(),
    );

  try {
    // 1. Edge cache: fastest, but local to one location
    const cached: Response | undefined = await cache.match(cacheUrl);
    const cachedTime = Date.parse(cached?.headers.get("x-screenshot-time") ?? "");

    if (cached && !isStale(cachedTime)) {
      return cached;
    }

    // 2. KV: the latest screenshot taken from any location
    const stored = await c.env.KV.getWithMetadata<Metadata>(key, "arrayBuffer");
    const storedTime = stored.metadata?.time ?? 0;

    if (stored.value) {
      if (isStale(storedTime)) {
        refreshInBackground();
      } else {
        c.executionCtx.waitUntil(cache.put(cacheUrl, imageResponse(stored.value, storedTime)));
      }

      return imageResponse(stored.value, storedTime);
    }

    // The edge cache can outlive the KV entry: stale is still better than waiting
    if (cached) {
      refreshInBackground();
      return cached;
    }

    // 3. Nothing stored yet, take a new screenshot
    return await refresh();
  } catch (error) {
    console.error("Screenshot error:", error);
    return c.text(`Failed to capture screenshot ${error}`, 500);
  }
}

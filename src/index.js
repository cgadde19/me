/* Visitor classifier — anything that is not a real browser counts as an agent. */
const AGENT_RE =
  /(bot|crawler|crawl|spider|scraper|scrapy|headless|phantomjs|selenium|playwright|puppeteer|curl\/|wget\/|python-requests|python-urllib|httpie|go-http-client|java\/|okhttp|node-fetch|undici|axios\/|postman|insomnia|libwww|dart\/|deno|bun\/|gptbot|chatgpt|openai|claude|anthropic|gemini|google-extended|perplexity|copilot|cursor|ccbot|googlebot|bingbot|applebot|amazonbot|byteshuttle|meta-externalagent|youbot|semrushbot|ahrefsbot|mj12bot|dotbot|blexbot|omgili|petalbot|serpstatbot|dataforseobot|zoominfobot|mailto|feedfetcher|rss|lighthouse|custom-client|socket\.io)/i;

function isAgent(request) {
  const accept = request.headers.get("accept") || "";
  if (accept.includes("text/markdown")) return true;
  const ua = request.headers.get("user-agent") || "";
  if (!ua) return true; // no UA at all → not a browser
  return AGENT_RE.test(ua);
}

const STATS_KEY = "stats";

async function handleStats(request, env) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("method not allowed", { status: 405, headers: { allow: "GET" } });
  }
  const bucket = env.VISITORS;
  if (!bucket) {
    return new Response(JSON.stringify({ error: "kv not configured" }), {
      status: 503,
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
    });
  }
  let stats = { humans: 0, agents: 0 };
  try {
    const raw = await bucket.get(STATS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      stats.humans = Number(parsed.humans) || 0;
      stats.agents = Number(parsed.agents) || 0;
    }
  } catch {
    /* fall back to zeros */
  }
  if (isAgent(request)) stats.agents += 1;
  else stats.humans += 1;
  try {
    await bucket.put(STATS_KEY, JSON.stringify(stats));
  } catch {
    /* count was served even if persistence failed */
  }
  const body = JSON.stringify({
    total: stats.humans + stats.agents,
    humans: stats.humans,
    agents: stats.agents,
    updatedAt: new Date().toISOString(),
  });
  return new Response(request.method === "HEAD" ? null : body, {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === "/api/stats") return handleStats(request, env);
    return env.ASSETS.fetch(request);
  },
};
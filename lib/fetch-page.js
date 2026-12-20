const TRACKING = /^(utm_.*|fbclid|gclid|igshid|mc_[ce]id|_g[al].*|om_[ui]|trkid|smid|smtyp|te|nl|emc|uid)$/;
/** The page's own address: no tracking codes, page position, or Google copy. */
export function realAddress(url) {
  const direct = unwrap(url), u = new URL(direct);
  for (const k of [...u.searchParams.keys()]) if (TRACKING.test(k)) u.searchParams.delete(k);
  u.hash = "";
  return u.href;
}
function unwrap(url) {
  const u = new URL(url);
  if (/(^|\.)google\.[a-z.]+$/.test(u.hostname)) {
    const amp = /^\/amp\/(s\/)?(.+)$/.exec(u.pathname);
    if (amp) return `http${amp[1] ? "s" : ""}://${amp[2]}${u.search}`;
    const to = u.pathname === "/url" && (u.searchParams.get("q") ?? u.searchParams.get("url"));
    if (to && /^https?:/.test(to)) return to;
  }
  return url;
}
/** The page's HTML. Throws with a plain reason if the site refuses or fails. */
export async function fetchPage(url) {
  let res;
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(25_000), headers: { "user-agent": "personal-recipe-saver/1.0", accept: "text/html" } });
  } catch (e) { throw new Error(e.name === "TimeoutError" ? "the site took too long to answer" : "the site could not be reached"); }
  if ([401, 402, 403, 429].includes(res.status)) throw new Error("the site refuses automatic requests or needs a login");
  if ([404, 410].includes(res.status)) throw new Error("the page no longer exists");
  if (!res.ok) throw new Error(`the site answered with an error (${res.status})`);
  if (!/html/.test(res.headers.get("content-type") ?? "")) throw new Error("the address is not a web page");
  return res.text();
}

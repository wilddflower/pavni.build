/* the shared garden: every flower a visitor draws is kept here, so everyone sees the same meadow.
   runs as a Vercel function at /api/garden and stores rows in a Supabase table called "flowers" (the SQL to make it is in v3/HANDOFF.md).
   it needs two environment variables in Vercel:  SUPABASE_URL  and  SUPABASE_SERVICE_ROLE_KEY.
   the table has row level security on and no policies, so nothing but this function can read or write it.

   GET   -> the flowers that are not hidden, newest first:  [{ id, u, v, g, t }]   (?limit= up to 300, ?before=<id> for the page after)
   POST  -> plant one: { u, v, g }   u, v = where on the hill; g = 256 digits, one per square of the 16 by 16 drawing (0 = empty, 1 to 8 = a colour)

   to hide a flower: open the table in the Supabase dashboard and tick "hidden" on its row. */
const crypto = require("crypto");
const URL_ = process.env.SUPABASE_URL, KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const N = 16, MOST = 300, PER_HOUR = 6;

async function db(path, opts = {}) {
  const r = await fetch(URL_.replace(/\/$/, "") + "/rest/v1/" + path, Object.assign({}, opts, { headers: Object.assign({ apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" }, opts.headers || {}) }));
  if (!r.ok) throw new Error("db " + r.status);
  return r.status === 204 ? null : r.json();
}
const parse = s => { try { return JSON.parse(s); } catch (e) { return null; } };

module.exports = async (req, res) => {
  if (!URL_ || !KEY) return res.status(503).json({ error: "the garden's storage is not connected yet" });
  try {
    if (req.method === "GET") {
      const q = req.query || {}, limit = Math.min(MOST, Math.max(1, parseInt(q.limit, 10) || MOST)), before = parseInt(q.before, 10);
      const rows = await db("flowers?select=id,u,v,g,created_at&hidden=is.false&order=id.desc&limit=" + limit + (before > 0 ? "&id=lt." + before : ""));
      res.setHeader("Cache-Control", "s-maxage=5, stale-while-revalidate=30");
      return res.status(200).json(rows.map(r => ({ id: r.id, u: r.u, v: r.v, g: r.g, t: Date.parse(r.created_at) })));
    }
    if (req.method === "POST") {
      const b = (typeof req.body === "string" ? parse(req.body) : req.body) || {};
      const u = Number(b.u), v = Number(b.v), g = String(b.g || "");
      if (!(u >= 0 && u <= 1) || !(v >= -0.2 && v <= 1) || g.length !== N * N || !/^[0-8]+$/.test(g) || !/[1-8]/.test(g)) return res.status(400).json({ error: "that doesn't look like a flower" });
      /* at most PER_HOUR flowers an hour from one visitor. the address is never stored, only a one-way hash of it */
      const ip = String(req.headers["x-forwarded-for"] || "someone").split(",")[0].trim();
      const who = crypto.createHash("sha256").update(ip + "|" + KEY.slice(-12)).digest("hex").slice(0, 24);
      const since = new Date(Date.now() - 3600e3).toISOString();
      const recent = await db("flowers?select=id&who=eq." + who + "&created_at=gte." + encodeURIComponent(since) + "&limit=" + (PER_HOUR + 1));
      if (recent.length >= PER_HOUR) return res.status(429).json({ error: "that's a lot of flowers. try again in a little while" });
      const made = await db("flowers", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify({ u: +u.toFixed(4), v: +v.toFixed(4), g, who }) });
      const r = made[0];
      return res.status(201).json({ id: r.id, u: r.u, v: r.v, g: r.g, t: Date.parse(r.created_at) });
    }
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "method not allowed" });
  } catch (e) {
    return res.status(500).json({ error: "the garden is having a moment" });
  }
};

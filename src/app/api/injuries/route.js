// src/app/api/injuries/route.js
// Server-side proxy for SportsRadar — keeps key out of the browser

const SR_KEY  = process.env.SPORTRADAR_API_KEY;
const SR_BASE = "https://api.sportradar.com/nba/trial/v8/en";

export async function GET() {
  if (!SR_KEY) {
    return Response.json({ error: "SPORTRADAR_API_KEY not set" }, { status: 500 });
  }

  try {
    const res = await fetch(
      `${SR_BASE}/league/injuries.json?api_key=${SR_KEY}`,
      { next: { revalidate: 300 } } // cache 5 min — injuries don't change often
    );

    if (!res.ok) {
      return Response.json({ error: `SportsRadar ${res.status}` }, { status: res.status });
    }

    const data = await res.json();

    // Normalise to a flat map: { normalisedName: { status, desc } }
    const index = {};
    for (const p of (data.players || [])) {
      const inj = p.injuries?.[0];
      const key = normName(p.full_name);
      index[key] = {
        id:     p.id,
        status: inj?.status || "Active",
        desc:   inj?.desc   || "",
      };
    }

    return Response.json({ index });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

function normName(n = "") {
  return n.toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z ]/g, "")
    .trim();
}

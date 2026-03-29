// src/app/api/odds/route.js
// Server-side proxy for The Odds API — keeps key out of the browser

const ODDS_KEY = process.env.ODDS_API_KEY;
const ODDS_BASE = "https://api.the-odds-api.com/v4";

const BOOK_KEYS = [
  "bet365","paddypower","williamhill","skybet",
  "ladbrokes_uk","coral","betfair","betvictor","unibet_uk","betway",
];

const ALL_MARKETS = [
  "player_points","player_rebounds","player_assists","player_threes",
  "player_points_rebounds_assists","player_steals","player_blocks",
].join(",");

export async function GET(request) {
  if (!ODDS_KEY) {
    return Response.json({ error: "ODDS_API_KEY not set" }, { status: 500 });
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type"); // "events" | "odds"
  const eventId = searchParams.get("eventId");

  try {
    if (type === "events") {
      const res = await fetch(
        `${ODDS_BASE}/sports/basketball_nba/events?apiKey=${ODDS_KEY}&dateFormat=iso`,
        { next: { revalidate: 60 } } // cache 60s
      );
      if (!res.ok) return Response.json({ error: `Odds API ${res.status}` }, { status: res.status });
      const data = await res.json();
      const remaining = res.headers.get("x-requests-remaining");
      return Response.json({ events: data, remaining });
    }

    if (type === "odds" && eventId) {
      const res = await fetch(
        `${ODDS_BASE}/sports/basketball_nba/events/${eventId}/odds` +
        `?apiKey=${ODDS_KEY}&regions=uk&markets=${ALL_MARKETS}` +
        `&oddsFormat=decimal&bookmakers=${BOOK_KEYS.join(",")}`,
        { next: { revalidate: 120 } }
      );
      if (!res.ok) return Response.json({ error: `Odds API ${res.status}` }, { status: res.status });
      const data = await res.json();
      const remaining = res.headers.get("x-requests-remaining");
      return Response.json({ data, remaining });
    }

    return Response.json({ error: "Invalid type param" }, { status: 400 });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

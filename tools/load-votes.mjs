// Loads real motions and votes from the Tweede Kamer into the `votes` database.
//
//   make votes                      motions since 2025-12-01
//   make votes SINCE=2026-06-01     a smaller, faster slice
//
// Tutor-written and throwaway: it exists so you can query real data from day
// one. It wipes and reloads its four tables on every run. In milestone 2 you
// write the real importer (Python, your schema, re-runnable without wiping).
//
// No dependencies: needs Node 18+ and the running postgres container.

import { spawnSync } from "node:child_process";

const API = process.env.TK_API ?? "https://gegevensmagazijn.tweedekamer.nl/OData/v4/2.0";
const SINCE = process.env.SINCE || "2025-12-01";
const PSQL = (process.env.PSQL ?? "docker compose exec -T postgres psql -U student").split(" ");

if (!/^\d{4}-\d{2}-\d{2}$/.test(SINCE)) fail(`SINCE must look like 2025-12-01, got "${SINCE}"`);

function fail(message) {
  console.error(`\n${message}\nNothing was changed in the database.`);
  process.exit(1);
}

function psql(db, args, input) {
  const [cmd, ...rest] = PSQL;
  const r = spawnSync(cmd, [...rest, "-v", "ON_ERROR_STOP=1", "-q", "-d", db, ...args], {
    input,
    encoding: "utf8",
    maxBuffer: 1 << 28,
  });
  if (r.status !== 0) fail(`psql failed. Is the database up? (make up)\n${r.stderr ?? r.error}`);
  return r.stdout.trim();
}

// The API hands out results in pages; each page links to the next one.
async function fetchAll(entity, params) {
  const query = Object.entries(params).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&");
  let url = `${API}/${entity}?${query}`;
  const rows = [];
  while (url) {
    const res = await fetch(url, { signal: AbortSignal.timeout(120_000) }).catch((e) =>
      fail(`Could not reach the API: ${e.cause?.message ?? e.message}`),
    );
    if (!res.ok) fail(`API answered ${res.status} for ${url}\n${(await res.text()).slice(0, 500)}`);
    const page = await res.json();
    rows.push(...page.value);
    process.stdout.write(`\r  ${entity}: ${rows.length}`);
    url = page["@odata.nextLink"];
  }
  console.log();
  return rows;
}

// Postgres' COPY text format: tab-separated, \N for NULL.
const cell = (v) =>
  v === null || v === undefined
    ? "\\N"
    : String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\n/g, "\\n").replace(/\r/g, "\\r");
const copy = (table, rows) =>
  `COPY ${table} FROM STDIN;\n${rows.map((r) => r.map(cell).join("\t") + "\n").join("")}\\.\n`;

psql("gym", ["-c", "SELECT 1"]); // fail early, before the slow part

console.log(`Fetching motions since ${SINCE} (this can take a few minutes)`);
const parties = await fetchAll("Fractie", { $filter: "Verwijderd eq false" });
const cases = await fetchAll("Zaak", {
  $filter: `Verwijderd eq false and Soort eq 'Motie' and GestartOp ge ${SINCE}T00:00:00Z`,
  $select: "Id,Nummer,Titel,Onderwerp,GestartOp",
  $expand: "Besluit($filter=Verwijderd eq false;$expand=Stemming($filter=Verwijderd eq false))",
  $orderby: "GestartOp,Id",
});
if (!cases.length) fail("The API returned no motions for that period.");

const motions = [];
const decisions = [];
const votes = [];
const seen = new Set();
let shared = 0;
for (const c of cases) {
  motions.push([c.Id, c.Nummer, c.Titel, c.Onderwerp, c.GestartOp?.slice(0, 10)]);
  for (const d of c.Besluit ?? []) {
    if (seen.has(d.Id)) {
      shared++;
      continue;
    }
    seen.add(d.Id);
    decisions.push([d.Id, c.Id, d.BesluitSoort, d.StemmingsSoort]);
    for (const v of d.Stemming ?? [])
      votes.push([v.Id, d.Id, v.Fractie_Id, v.ActorFractie, v.Persoon_Id && v.ActorNaam, v.Soort, v.FractieGrootte, v.Vergissing]);
  }
}

if (psql("gym", ["-tAc", "SELECT 1 FROM pg_database WHERE datname = 'votes'"]) !== "1")
  psql("gym", ["-c", "CREATE DATABASE votes"]);

// One transaction: either the whole new load is there, or the old one still is.
psql("votes", ["-f", "-"], `
BEGIN;
DROP TABLE IF EXISTS votes, decisions, motions, parties;
CREATE TABLE parties (
  id uuid PRIMARY KEY, short_name text, name text, seats integer,
  active_from date, active_until date
);
CREATE TABLE motions (
  id uuid PRIMARY KEY, number text, title text, subject text, submitted_on date
);
CREATE TABLE decisions (
  id uuid PRIMARY KEY, motion_id uuid NOT NULL REFERENCES motions (id),
  kind text, method text
);
CREATE TABLE votes (
  id uuid PRIMARY KEY, decision_id uuid NOT NULL REFERENCES decisions (id),
  party_id uuid, party_name text, mp_name text, choice text, seats integer,
  is_mistake boolean
);
COMMENT ON COLUMN parties.active_until IS 'NULL = still active';
COMMENT ON COLUMN votes.mp_name IS 'NULL = the party voted as a block; filled for roll-call votes';
COMMENT ON COLUMN votes.choice IS 'Voor = for, Tegen = against, Niet deelgenomen = did not take part';
COMMENT ON COLUMN votes.seats IS 'size of the party at the time of the vote';
${copy("parties", parties.map((p) => [p.Id, p.Afkorting, p.NaamNL, p.AantalZetels, p.DatumActief?.slice(0, 10), p.DatumInactief?.slice(0, 10)]))}
${copy("motions", motions)}
${copy("decisions", decisions)}
${copy("votes", votes)}
COMMIT;
ANALYZE;
`);

console.log(`Loaded ${parties.length} parties, ${motions.length} motions, ${decisions.length} decisions, ${votes.length} votes.`);
if (shared) console.log(`${shared} decisions covered more than one motion; each is kept under the first.`);
console.log("Look around with: make votes-psql");

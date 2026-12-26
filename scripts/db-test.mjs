// Runs every migration on a throwaway in-memory Postgres and checks that one company
// can never see or change another company's data. Usage: npm run test:db
// It never connects to the real database.
import { PGlite } from "@electric-sql/pglite";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { calculateImport } from "../lib/import-cost.ts";

const dir = fileURLToPath(new URL("../supabase/migrations/", import.meta.url));
const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();

let failed = 0;
function check(name, ok, detail = "") {
  if (!ok) failed++;
  console.log(`${ok ? "✔" : "✖"} ${name}${!ok && detail ? ` (${detail})` : ""}`);
}

/** The small part of Supabase the migrations rely on: roles, auth.users, auth.uid() and default grants. */
async function freshDb() {
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth;
    create table auth.users (id uuid primary key default gen_random_uuid(), email text, raw_user_meta_data jsonb default '{}');
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated, service_role;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
    alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
  `);
  return db;
}
const migrate = async (db, list) => {
  for (const f of list) await db.exec(readFileSync(dir + f, "utf8"));
};
const signUp = async (db, name) =>
  (await db.query("insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id", [`${name}@test`, { full_name: name }]))
    .rows[0].id;

/** Runs SQL as a signed-in user, the way the app's requests arrive. */
async function as(db, uid, sql, params) {
  await db.exec(`select set_config('request.jwt.claim.sub', '${uid ?? ""}', false); set role ${uid ? "authenticated" : "anon"};`);
  try {
    return await db.query(sql, params);
  } finally {
    await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false);");
  }
}
async function rejects(name, promise, pattern) {
  try {
    const r = await promise;
    check(name, false, `went through, ${r.affectedRows ?? r.rows.length} rows`);
  } catch (e) {
    check(name, pattern.test(e.message), e.message);
  }
}
const RLS = /row-level security/;
const DENIED = /permission denied/;
const FK = /foreign key/;

// ----- 1. Migrations and structure -----
const db = await freshDb();
await migrate(db, files);
check(`${files.length} migrations run on an empty database`, true);

const SHARED = ["exchange_rates", "sourcing_providers"]; // same for everyone, read-only for users
const OWN_RULES = ["companies", "profiles", "notifications", "import_cost_rules"]; // checked one by one below
const { rows: tables } = await db.query(`
  select c.relname t, c.relrowsecurity rls,
    exists (select 1 from pg_policies p where p.tablename = c.relname and p.policyname = 'company_isolation' and p.permissive = 'RESTRICTIVE') isolated
  from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind = 'r' order by 1`);
const open = tables.filter((x) => !x.rls || (!x.isolated && ![...SHARED, ...OWN_RULES].includes(x.t))).map((x) => x.t);
check(`all ${tables.length} tables have RLS and a company rule`, open.length === 0, open.join(", "));

// ----- 2. Sign-up, companies, approval -----
const [ana, boris, sara, nova] = [await signUp(db, "ana"), await signUp(db, "boris"), await signUp(db, "sara"), await signUp(db, "nova")];
const count = async (uid, t) => (await as(db, uid, `select count(*)::int n from public.${t}`)).rows[0].n;

check("new account sees no rates and no companies", (await count(nova, "exchange_rates")) === 0 && (await count(nova, "companies")) === 0);
check("new account sees only its own profile", (await count(nova, "profiles")) === 1);
await as(db, ana, "select public.create_company('Auto Ana')");
await as(db, boris, "select public.create_company('  Boris d.o.o.  ')");
const company = async (uid) => (await as(db, uid, "select * from public.companies")).rows;
const [A] = await company(ana);
const [B] = await company(boris);
check("each owner sees exactly their own company", A.name === "Auto Ana" && B.name === "Boris d.o.o." && (await company(ana)).length === 1);
await rejects("second company for the same account", as(db, ana, "select public.create_company('Druga')"), /Već pripadaš firmi/);
await rejects("wrong join code", as(db, sara, "select public.join_company('XXXX')"), /Nema firme/);
await as(db, sara, "select public.join_company($1)", [` ${A.join_code.toLowerCase()} `]);
check("employee sees nothing before approval", (await count(sara, "companies")) === 0 && (await count(sara, "exchange_rates")) === 0);
const approve = (uid) => as(db, uid, "update public.profiles set is_active = true where id = $1", [sara]);
check("another company's owner can't approve them", (await approve(boris)).affectedRows === 0);
check("employee can't approve themselves", (await approve(sara)).affectedRows === 0);
check("their own owner can", (await approve(ana)).affectedRows === 1 && (await count(sara, "companies")) === 1);
await rejects("signed-out visitor can't create a company", as(db, null, "select public.create_company('Anon')"), DENIED);

// ----- 3. Two companies with data in every table -----
const seed = async (uid) => {
  const one = async (sql, p) => (await as(db, uid, sql, p)).rows[0].id;
  const l = await one("insert into public.listings (marketplace, url) values ('mobile.de', 'https://example.com/1') returning id");
  const v = await one("insert into public.vehicles (brand, model, vin, source_listing_id) values ('VW', 'Golf', 'WVWZZZ1KZAW000001', $1) returning id", [l]);
  const e = await one("insert into public.vehicle_expenses (vehicle_id, category, amount, currency) values ($1, 'paperwork', 150, 'BAM') returning id", [v]);
  const more = [
    ["insert into public.vehicle_finance (vehicle_id, purchase_price) values ($1, 10000)", [v]],
    ["insert into public.vehicle_images (vehicle_id, storage_path) values ($1, 'a.jpg')", [v]],
    ["insert into public.vehicle_documents (vehicle_id, doc_type, title) values ($1, 'customs', 'JCI')", [v]],
    ["insert into public.repairs (vehicle_id, description, expense_id) values ($1, 'Kočnice', $2)", [v, e]],
    ["insert into public.transports (vehicle_id, expense_id) values ($1, $2)", [v, e]],
    ["insert into public.tasks (title, vehicle_id, assignee_id) values ('Zovi špeditera', $1, $2)", [v, uid]],
    ["insert into public.activity_log (vehicle_id, type, detail) values ($1, 'status', 'x')", [v]],
    ["insert into public.cost_estimates (listing_id, currency, estimated_resale, gross_profit) values ($1, 'BAM', 40000, 5000)", [l]],
    ["insert into public.ai_analyses (listing_id, kind, model, result) values ($1, 'analysis', 'm', '{}')", [l]],
    ["insert into public.saved_searches (name) values ('Golf')"],
    ["insert into public.comparisons (name) values ('Golf')"],
    ["insert into public.business_settings (key, value) values ('target_margin', '10')"],
    ["insert into public.import_cost_rules (origin_country, name, category, calc_method, value, currency, effective_from) values ('DE', 'Transport', 'transport', 'fixed', 900, 'EUR', '2026-12-26')"],
  ];
  for (const [sql, p] of more) await as(db, uid, sql, p);
  return { l, v, e };
};
const a = await seed(ana);
const b = await seed(boris);
check("two companies can save the same listing and VIN", true);
await rejects("the same listing twice in one company", as(db, ana, "insert into public.listings (marketplace, url) values ('mobile.de', 'https://example.com/1')"), /duplicate key/);
const { rows: [est] } = await as(db, ana, "select margin_percent from public.cost_estimates");
check("margin is calculated by the database (5.000 / 40.000 = 12,5 %)", Number(est.margin_percent) === 12.5, est.margin_percent);

const scoped = tables.filter((x) => x.isolated).map((x) => x.t);
const leaks = [];
for (const t of [...scoped, "import_cost_rules"]) {
  const mine = (await as(db, boris, `select count(*)::int n from public.${t} where company_id = $1`, [B.id])).rows[0].n;
  const theirs = (await as(db, boris, `select count(*)::int n from public.${t} where company_id = $1`, [A.id])).rows[0].n;
  const upd = (await as(db, boris, `update public.${t} set company_id = company_id where company_id = $1`, [A.id])).affectedRows;
  const del = (await as(db, boris, `delete from public.${t} where company_id = $1`, [A.id])).affectedRows;
  if (mine < 1 || theirs || upd || del) leaks.push(`${t}: own ${mine}, seen ${theirs}, changed ${upd}, deleted ${del}`);
}
check(`Boris sees his rows and can't read, change or delete Ana's in ${scoped.length + 1} tables`, leaks.length === 0, leaks.join("; "));

// ----- 4. Deliberate attempts to cross over -----
await rejects("insert a row into another company", as(db, boris, "insert into public.tasks (title, company_id) values ('x', $1)", [A.id]), RLS);
await rejects("move own vehicle to another company", as(db, boris, "update public.vehicles set company_id = $1 where id = $2", [A.id, b.v]), RLS);
await rejects("add an expense to another company's vehicle", as(db, boris, "insert into public.vehicle_expenses (vehicle_id, category, amount, currency) values ($1, 'other', 1, 'BAM')", [a.v]), FK);
await rejects("attach an estimate to another company's listing", as(db, boris, "insert into public.cost_estimates (listing_id, currency) values ($1, 'BAM')", [a.l]), FK);
await rejects("assign a task to another company's employee", as(db, boris, "insert into public.tasks (title, assignee_id) values ('x', $1)", [sara]), FK);
await rejects("owner moves himself to another company", as(db, boris, "update public.profiles set company_id = $1 where id = $2", [A.id, boris]), DENIED);
check("owner can't edit people in another company", (await as(db, boris, "update public.profiles set role = 'owner' where id = $1", [sara])).affectedRows === 0);
check("employee can't make themselves owner", (await as(db, sara, "update public.profiles set role = 'owner' where id = $1", [sara])).affectedRows === 0);
check("employee can't rename the company", (await as(db, sara, "update public.companies set name = 'Hack'")).affectedRows === 0);
check("owner can rename only their own company", (await as(db, ana, "update public.companies set name = 'Ana Auto'")).affectedRows === 1);
check("sales role still can't see finances", (await count(sara, "vehicles")) === 1 && (await count(sara, "vehicle_finance")) === 0);

// ----- 5. Shared rates -----
const { rows: rules } = await as(db, boris, "select name from public.import_cost_rules where company_id is null");
check("everyone sees the shared VAT and customs rules", rules.length === 2);
check("nobody can change a shared rule", (await as(db, boris, "update public.import_cost_rules set value = 1 where company_id is null")).affectedRows === 0);
await rejects("nobody can add a shared rule", as(db, boris, "insert into public.import_cost_rules (company_id, name, category, calc_method, value, effective_from) values (null, 'x', 'vat', 'percent_of_vat_base', 1, '2026-12-26')"), RLS);
await rejects("nobody can add an exchange rate", as(db, boris, "insert into public.exchange_rates (base, quote, rate, effective_date, source) values ('CHF', 'BAM', 1, '2026-12-27', 'x')"), RLS);
check("nobody can change an exchange rate", (await as(db, boris, "update public.exchange_rates set rate = 1")).affectedRows === 0);

// The import calculation on real rows: shared VAT and customs, plus Boris's own transport rule (900 EUR).
const numbers = (rows, key) => rows.map((r) => ({ ...r, [key]: Number(r[key]) }));
const dbRules = (await as(db, boris, "select *, effective_from::text, effective_to::text from public.import_cost_rules")).rows;
const dbRates = (await as(db, boris, "select *, effective_date::text from public.exchange_rates")).rows;
const none = { amount: 0, currency: "BAM" };
const calc = calculateImport({
  date: "2026-12-26", originCountry: "DE", hasOriginProof: true, isVatRegistered: false,
  purchasePrice: { amount: 12000, currency: "EUR" }, salePrice: { amount: 35000, currency: "BAM" },
  costs: { paperwork: none, homologation: none, repair: none },
  rules: numbers(dbRules, "value"), rates: numbers(dbRates, "rate"),
});
check("import calculation works with rules and rates from the database", calc.totalCostBam === 29519.35 && calc.profitBam === 5480.65, JSON.stringify(calc.missing));

// ----- 6. Status history and deletes -----
await as(db, ana, "update public.vehicles set status = 'purchase_approved' where id = $1", [a.v]);
check("status changes are logged in the right company", (await count(ana, "vehicle_status_history")) === 2 && (await count(boris, "vehicle_status_history")) === 1);
await as(db, ana, "delete from public.vehicles where id = $1", [a.v]);
check("deleting a vehicle keeps its task and listing", (await count(ana, "tasks")) === 1 && (await count(ana, "listings")) === 1);

// ----- 7. An account that existed before companies -----
const old = await freshDb();
await migrate(old, files.slice(0, 3));
const first = await signUp(old, "iske");
await as(old, first, "insert into public.vehicles (brand, model) values ('Audi', 'A4')");
await migrate(old, files.slice(3));
const kept = await as(old, first, "select v.brand, c.name from public.vehicles v join public.companies c on c.id = v.company_id");
check("an owner from before this change keeps their data", kept.rows.length === 1 && kept.rows[0].name === "Moja firma");

console.log(failed ? `\n${failed} failed` : "\nAll checks passed");
process.exit(failed ? 1 : 0);

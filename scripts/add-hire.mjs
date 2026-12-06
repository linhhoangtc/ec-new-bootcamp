// Adds a new hire (and, by default, a new cohort starting today) to the local database.
// Stop `npm run dev` first: the embedded database allows one process at a time.
//
//   npm run add-hire -- --email moi@ecnew.test --name "Học viên Mới"
//   npm run add-hire -- --email x@ecnew.test --name "X" --cohort 3        (join existing cohort id 3)
//   npm run add-hire -- --email x@ecnew.test --name "X" --start 2026-12-08 (new cohort starting that day)
//
// The password is SEED_PASSWORD from .env.local unless --password is given.
import { PGlite } from "@electric-sql/pglite";
import bcrypt from "bcryptjs";
import { readFileSync, mkdirSync } from "node:fs";

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => (a.startsWith("--") ? [...acc, [a.slice(2), all[i + 1]]] : acc), []),
);
const env = Object.fromEntries(
  readFileSync(".env.local", "utf8")
    .split("\n")
    .filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim()]),
);

const email = args.email?.trim().toLowerCase();
const name = args.name?.trim();
const password = args.password ?? env.SEED_PASSWORD;
if (!email || !name || !password) {
  console.error('Usage: npm run add-hire -- --email <email> --name "<full name>" [--cohort <id> | --start YYYY-MM-DD] [--password <pw>]');
  process.exit(1);
}

const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
const dir = env.PGLITE_DIR ?? "./.data/pglite";
mkdirSync(dir, { recursive: true });
const db = new PGlite(dir);

const { rows: existing } = await db.query("select id from users where email = $1", [email]);
if (existing.length) {
  console.error(`An account with ${email} already exists.`);
  process.exit(1);
}

let cohortId = args.cohort ? Number(args.cohort) : null;
if (!cohortId) {
  const start = args.start ?? today;
  const { rows: count } = await db.query("select count(*)::int as n from cohorts");
  const { rows } = await db.query("insert into cohorts (name, start_date) values ($1, $2) returning id", [`Khóa EC New #${count[0].n + 1}`, start]);
  cohortId = rows[0].id;
  console.log(`Created cohort ${cohortId}, day 0 = ${start}`);
}

const hash = await bcrypt.hash(password, 10);
await db.query("insert into users (email, name, role, password_hash, cohort_id) values ($1, $2, 'hire', $3, $4)", [email, name, hash, cohortId]);
console.log(`Created new hire ${name} <${email}> in cohort ${cohortId}. Password: ${args.password ? "the one you passed" : "SEED_PASSWORD from .env.local"}.`);
await db.close();

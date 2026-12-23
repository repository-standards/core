#!/usr/bin/env node
// `repository-standards check` - fails while the repo's `.standards-version` lags the
// installed package, so the dependency bot's bump PR stays red until `update-to-latest`
// has run on that branch. It only reads: installing or checking never edits the repo
// (ADR-025, staying current is a notification, never a lock).
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const packaged = JSON.parse(readFileSync(join(here, "..", "package.json"), "utf8")).version;
// A checkout carries 0.0.0 in package.json; the publish step stamps the real number.
const installed =
  packaged === "0.0.0" && existsSync(join(here, "..", "VERSION"))
    ? readFileSync(join(here, "..", "VERSION"), "utf8").trim()
    : packaged;
const [command] = process.argv.slice(2);

if (command !== "check") {
  console.log("usage: repository-standards check");
  process.exit(command === undefined || command === "--help" ? 0 : 2);
}

let pinned;
try {
  pinned = readFileSync(join(process.cwd(), ".standards-version"), "utf8").trim();
} catch {
  console.error(
    `repository-standards: no .standards-version here - this repo was never aligned. Run the align-to-standards skill (package ${installed}).`,
  );
  process.exit(1);
}

if (pinned !== installed) {
  console.error(
    `repository-standards: .standards-version is ${pinned}, the installed package is ${installed}. Bumping the package is not the update: have the agent run the update-to-latest skill on this branch, then check again.`,
  );
  process.exit(1);
}

console.log(`repository-standards: aligned to ${installed}`);

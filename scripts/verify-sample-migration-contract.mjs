#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { parseFrontmatter } from "./lib/frontmatter.mjs";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, "..");
const CONTRACT_PATH = path.join(SCRIPT_DIR, "fixtures", "sample-migration-contract.json");

async function loadContract() {
  const raw = await fs.readFile(CONTRACT_PATH, "utf8");
  return JSON.parse(raw);
}

async function verifyEntry(entry) {
  const targetPath = path.join(REPO_ROOT, entry.targetPath);
  const markdown = await fs.readFile(targetPath, "utf8");
  const { data } = parseFrontmatter(markdown);
  const failures = [];
  const expectedPrefix = path.join("content", entry.section) + path.sep;

  if (!entry.targetPath.startsWith(expectedPrefix)) {
    failures.push(
      `section expected path under ${JSON.stringify(expectedPrefix)} got ${JSON.stringify(entry.targetPath)}`,
    );
  }

  if (data.slug !== entry.slug) {
    failures.push(`slug expected ${JSON.stringify(entry.slug)} got ${JSON.stringify(data.slug)}`);
  }

  if (data.draft !== entry.draft) {
    failures.push(`draft expected ${JSON.stringify(entry.draft)} got ${JSON.stringify(data.draft)}`);
  }

  return failures;
}

async function main() {
  const contract = await loadContract();
  const failures = [];

  for (const entry of contract.samples) {
    const entryFailures = await verifyEntry(entry);
    for (const failure of entryFailures) {
      failures.push(`${entry.source} -> ${entry.targetPath}: ${failure}`);
    }
  }

  if (failures.length > 0) {
    for (const failure of failures) {
      console.error(failure);
    }
    process.exitCode = 1;
    return;
  }

  console.log(`Verified ${contract.samples.length} sample migration fixtures.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

// SPDX-License-Identifier: AGPL-3.0-or-later
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const read = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const pkg = JSON.parse(read("package.json"));
const lock = JSON.parse(read("package-lock.json"));
const manifest = JSON.parse(read("manifest.json"));

test("One connector version across sources, release notes, lock and packaged client", () => {
  assert.equal(manifest.owner + "/" + manifest.name, "novaspace/nextcloud-connector");
  assert.equal(pkg.version, lock.version);
  assert.equal(pkg.version, lock.packages[""].version);
  for (const f of ["README.md","HUB.md","FREIGABE.md","PRUEFUNG.md","QUICKSTART.en.md","TOOLS.en.md"]) {
    assert.ok(read(f).includes(pkg.version), f);
  }
  const client = 'name: "' + pkg.name + '", version: "' + pkg.version + '"';
  for (const f of ["src/build.generated.ts","dist/index.cjs"]) assert.ok(read(f).includes(client), f);
  assert.ok(read("src/index.ts").includes("new Client(clientInfo)"));
  assert.ok(read("dist/index.cjs").includes(pkg.novaSpaceCore));
  const sdk = pkg.dependencies["@lmstudio/sdk"];
  assert.equal(sdk, lock.packages["node_modules/@lmstudio/sdk"].version);
  assert.equal(sdk, JSON.parse(read("node_modules/@lmstudio/sdk/package.json")).version);
});

test("The Windows preview starts the local DEV process only", () => {
  const cmd = read("tools/Start.cmd.in");
  assert.match(cmd, /^"%LMS%" dev$/m);
  assert.doesNotMatch(cmd, /--install|\bpush\b|\blogin\b|Invoke-WebRequest/i);
  assert.match(cmd, /@VERSION@/);
  assert.match(cmd, /@SDK@/);
});

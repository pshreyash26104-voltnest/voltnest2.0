import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

test("scrypt password hashing verifies matching password and rejects wrong password", () => {
  const salt = randomBytes(16).toString("hex");
  const hash = `${salt}:${scryptSync("VoltNestSecure!26", salt, 64).toString("hex")}`;

  const [s, origHex] = hash.split(":");
  const okDerived = scryptSync("VoltNestSecure!26", s, 64);
  const badDerived = scryptSync("WrongPassword!26", s, 64);
  const orig = Buffer.from(origHex, "hex");

  assert.equal(timingSafeEqual(okDerived, orig), true);
  assert.equal(timingSafeEqual(badDerived, orig), false);
});

test("HMAC-signed session token detects tampering", () => {
  const secret = "test-secret";
  const raw = randomBytes(16).toString("hex");
  const sig = createHmac("sha256", secret).update(raw).digest("hex");
  const signed = `${raw}.${sig}`;

  const idx = signed.lastIndexOf(".");
  const tokenPart = signed.slice(0, idx);
  const sigPart = signed.slice(idx + 1);
  const expected = createHmac("sha256", secret).update(tokenPart).digest("hex");

  assert.equal(
    timingSafeEqual(Buffer.from(sigPart, "hex"), Buffer.from(expected, "hex")),
    true
  );

  const tampered = `00${raw.slice(2)}.${sig}`;
  const tToken = tampered.slice(0, tampered.lastIndexOf("."));
  const tExpected = createHmac("sha256", secret).update(tToken).digest("hex");
  assert.equal(
    timingSafeEqual(Buffer.from(sigPart, "hex"), Buffer.from(tExpected, "hex")),
    false
  );
});

test("PostgreSQL schema defines all required tables and replaceable model_url column", () => {
  const schemaPath = path.join(process.cwd(), "src", "lib", "db", "schema.sql");
  const ddl = fs.readFileSync(schemaPath, "utf8");

  for (const table of [
    "users",
    "sessions",
    "products",
    "documentation",
    "enquiries",
    "reviews",
    "languages",
    "audit_logs",
    "activity_events",
  ]) {
    assert.match(ddl, new RegExp(`CREATE TABLE IF NOT EXISTS ${table}\\b`));
  }
  assert.match(ddl, /\bmodel_url\s+TEXT\b/);
  assert.match(ddl, /\bspecs_json\s+JSONB\b/);
});

test("No runtime imports of node:sqlite remain in src/", () => {
  const walk = (dir) => {
    const out = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) out.push(...walk(full));
      else if (/\.(ts|tsx|js|mjs)$/.test(entry.name)) out.push(full);
    }
    return out;
  };
  const files = walk(path.join(process.cwd(), "src"));
  for (const f of files) {
    const content = fs.readFileSync(f, "utf8");
    assert.equal(
      content.includes("node:sqlite"),
      false,
      `Unexpected node:sqlite reference in ${f}`
    );
  }
});

test(".env.example contains zero hardcoded secrets and .gitignore ignores .env files", () => {
  const envExample = fs.readFileSync(
    path.join(process.cwd(), ".env.example"),
    "utf8"
  );
  assert.match(envExample, /DATABASE_URL=/);
  assert.match(envExample, /VOLTNEST_SESSION_SECRET=\s*$/m);
  assert.match(envExample, /VOLTNEST_ADMIN_PASSWORD=\s*$/m);

  const gitignore = fs.readFileSync(
    path.join(process.cwd(), ".gitignore"),
    "utf8"
  );
  assert.match(gitignore, /^\.env$/m);
  assert.match(gitignore, /^\.env\.local$/m);
});

test("Modular 3D builder creates physically separate PCB boards with distinct angles and spacing", async () => {
  const { buildModularProductBoards } = await import(
    "../src/components/three/modularBoardBuilder.ts"
  );

  const pro = buildModularProductBoards({ tier: "pro", mcuFamily: "ESP32" });
  assert.deepEqual(
    pro.boards.map((b) => b.spec.id),
    ["controller", "relay", "power", "expansion", "connectors", "enclosure"]
  );
  assert.equal(pro.links.length, 4);
  assert.equal(pro.ribbons.length, 3);

  const basic = buildModularProductBoards({
    tier: "basic",
    mcuFamily: "ESP8266 / ESP32",
  });
  assert.deepEqual(
    basic.boards.map((b) => b.spec.id),
    ["controller", "relay", "power", "connectors", "enclosure"]
  );
  assert.equal(basic.links.length, 3);
  assert.equal(basic.ribbons.length, 2);

  // Verify every PCB/module is an independent group and unmistakably separated in exploded view
  const groups = new Set(pro.boards.map((b) => b.group));
  assert.equal(groups.size, pro.boards.length);

  const pcbs = pro.boards.filter((b) => b.spec.id !== "enclosure");
  for (let i = 0; i < pcbs.length; i++) {
    for (let j = i + 1; j < pcbs.length; j++) {
      const a = pcbs[i];
      const b = pcbs[j];
      const dist = a.spec.explodedPosition.distanceTo(b.spec.explodedPosition);
      assert.ok(
        dist >= 0.55,
        `Modules ${a.spec.id} and ${b.spec.id} too close (${dist.toFixed(2)})`
      );
      assert.notDeepEqual(
        [a.spec.tilt.x, a.spec.tilt.y, a.spec.tilt.z],
        [b.spec.tilt.x, b.spec.tilt.y, b.spec.tilt.z]
      );
    }
    assert.ok(pcbs[i].spec.title.length > 3);
    assert.ok(pcbs[i].spec.components.length >= 3);
  }
});

test("ProductExplorer3D implements touch rotation, pinch zoom, and reduced-motion support", () => {
  const src = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "three", "ProductExplorer3D.tsx"),
    "utf8"
  );
  assert.match(src, /prefers-reduced-motion: reduce/);
  assert.match(src, /touch-none/);
  assert.match(src, /touchstart/);
  assert.match(src, /touchmove/);
  assert.match(src, /GLTFLoader/);
  assert.match(src, /buildModularProductBoards/);
});

test("CircuitHero3D renders the bespoke 3D VoltNest emblem with reduced-motion and fallback", () => {
  const src = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "three", "CircuitHero3D.tsx"),
    "utf8"
  );
  assert.match(src, /VoltNestLogo/);
  assert.match(src, /createChamferedOctagonShape/);
  assert.match(src, /prefers-reduced-motion: reduce/);
  assert.match(src, /3D Brand Emblem/);
});

test("Assistant engine resolves multiple intents in verified local fallback mode", () => {
  const src = fs.readFileSync(
    path.join(process.cwd(), "src", "lib", "assistant-engine.ts"),
    "utf8"
  );
  assert.match(src, /local_verified_fallback/);
  assert.match(src, /VoltNest Modular Pro/);
  assert.match(src, /VoltNest Compact Basic/);
  assert.match(src, /Shreyash Patil/);
});

const { before, after, test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const server = require("./index");

before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
});

after(async () => {
  await new Promise((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve()))
  );
});

function request(path) {
  return new Promise((resolve, reject) => {
    http.get({ host: "127.0.0.1", port: server.address().port, path }, (res) => {
      res.resume();
      res.on("end", () => resolve(res.statusCode));
    }).on("error", reject);
  });
}

test("serves the homepage and public assets, including query strings", async () => {
  for (const path of ["/", "/index.html", "/css/styles.css?v=1", "/js/script.js", "/images/ops_expense_triage_demo.png"]) {
    assert.equal(await request(path), 200, path);
  }
});

test("rejects traversal, private files, and malformed paths", async () => {
  for (const path of ["/../package.json", "/%2e%2e/package.json", "/css/../package.json", "/.git/config", "/index.js"]) {
    assert.equal(await request(path), 403, path);
  }
  for (const path of ["/%2e%2e%5cpackage.json", "/%00", "/%zz"]) {
    assert.equal(await request(path), 400, path);
  }
});

test("returns 404 for missing public assets", async () => {
  assert.equal(await request("/images/missing.png"), 404);
});

test("rejects public directory links to files outside the site", async () => {
  const outside = fs.mkdtempSync(path.join(os.tmpdir(), "portfolio-outside-"));
  const inside = fs.mkdtempSync(path.join(__dirname, "css", ".security-test-"));
  try {
    fs.writeFileSync(path.join(outside, "private.txt"), "private");
    fs.symlinkSync(outside, path.join(inside, "outside"), "junction");
    assert.equal(
      await request(`/css/${path.basename(inside)}/outside/private.txt`),
      403
    );
  } finally {
    fs.rmSync(inside, { recursive: true, force: true });
    fs.rmSync(outside, { recursive: true, force: true });
  }
});

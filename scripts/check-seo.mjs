import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Inspect the exported HTML: social crawlers must not need JavaScript or a server.
// Canonicals and share cards must name the real domain, not a former host.
const productionOrigin = "https://hackersintheloop.org";
const routes =["", "why", "lab", "projects", "projects/active", "projects/completed", "community"];
const titles = new Set();
const descriptions = new Set();
const urls = [];
const image = readFileSync("out/og.png");
assert.equal(image.toString("hex", 0, 8), "89504e470d0a1a0a", "Social image must be a PNG");
const width = image.readUInt32BE(16);
const height = image.readUInt32BE(20);

for (const route of routes) {
  const html = readFileSync(`out/${route ? `${route}/` : ""}index.html`, "utf8");
  const head = html.split("</head>")[0];
  const meta = new Map([...head.matchAll(/<meta\s+(?:name|property)="([^"]+)"\s+content="([^"]*)"/g)].map(match => [match[1], match[2]]));
  const title = head.match(/<title>(.*?)<\/title>/)?.[1];
  const canonical = head.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  assert.ok(title && meta.get("description"), `Missing title/description on /${route}`);
  titles.add(title);
  descriptions.add(meta.get("description"));
  assert.ok(canonical, `Missing canonical on /${route}`);
  assert.equal(new URL(canonical).origin, productionOrigin, `Canonical on /${route} must use ${productionOrigin}`);
  assert.equal(new URL(canonical).pathname, route ? `/${route}/` : "/");
  urls.push(canonical);
  assert.equal(meta.get("og:url"), canonical);
  assert.equal(meta.get("og:description"), meta.get("description"));
  assert.equal(meta.get("twitter:description"), meta.get("description"));
  assert.equal(meta.get("twitter:title"), meta.get("og:title"));
  assert.equal(meta.get("twitter:card"), "summary_large_image");
  assert.equal(meta.get("og:image"), new URL("/og.png", canonical).href);
  assert.equal(meta.get("twitter:image"), meta.get("og:image"));
  assert.equal(Number(meta.get("og:image:width")), width);
  assert.equal(Number(meta.get("og:image:height")), height);
  assert.ok(meta.get("og:image:alt") && meta.get("twitter:image:alt"));
  assert.ok(!meta.get("robots")?.includes("noindex"));
  const schema = JSON.parse(head.match(/<script type="application\/ld\+json">(.*?)<\/script>/)?.[1]);
  assert.equal(schema["@type"], "WebSite");
  assert.equal(schema.alternateName, "HACK");
  assert.equal(schema.url, new URL("/", canonical).href);
}
assert.equal(titles.size, routes.length, "Page titles must be distinct");
assert.equal(descriptions.size, routes.length, "Page descriptions must be distinct");
const sitemap = readFileSync("out/sitemap.xml", "utf8");
assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]).sort(), urls.sort());
assert.ok(readFileSync("out/robots.txt", "utf8").includes(`Sitemap: ${new URL("/sitemap.xml", urls[0]).href}`));
for (const legacy of ["manifesto", "stack"]) {
  assert.match(readFileSync(`out/${legacy}/index.html`, "utf8"), /name="robots" content="noindex/);
}
const projectIndex = readFileSync("out/projects/index.html", "utf8");
assert.match(projectIndex, /href="\/projects\/active"/);
assert.match(projectIndex, /href="\/projects\/completed"/);
assert.match(projectIndex, /TypeSafe AI Benchmark/);
assert.match(projectIndex, /ESP32 Needle 3/);
const completedProjects = readFileSync("out/projects/completed/index.html", "utf8");
assert.match(completedProjects, /href="https:\/\/github.com\/iammrduncan\/esp32-fx"/);
assert.match(completedProjects, /href="https:\/\/github.com\/Hackers-in-the-Loop\/pod-pi"/);
assert.doesNotMatch(completedProjects, /pod-pi repository \(private\)/);
assert.match(completedProjects, /Ternary Bonsai 2 27B/);
assert.doesNotMatch(completedProjects + projectIndex, /github\.com\/Hackers-in-the-Loop\/hack-lab/);
const activeProjects = readFileSync("out/projects/active/index.html", "utf8");
for (const featured of ["thermite", "fxbot", "tensorless", "sma"]) {
  assert.match(activeProjects, new RegExp(`href="/projects/active#${featured}"`));
  assert.match(readFileSync("out/index.html", "utf8"), new RegExp(`href="/projects/active#${featured}"`));
}
for (const retired of ["magnesium", "agent-blade", "p100-engine", "p100-pn-quant"]) {
  assert.doesNotMatch(activeProjects, new RegExp(`id="${retired}"`));
  assert.match(completedProjects, new RegExp(`id="${retired}"`));
}
const lab = readFileSync("out/lab/index.html", "utf8");
assert.doesNotMatch(lab, /hack-lab-inventory|id="costs"|Estimate monthly electricity/);
for (const section of ["projects", "built", "hardware", "method", "support"]) assert.match(lab, new RegExp(`id="${section}"`));
console.log("SEO export checks passed: seven pages, social images, structured data, sitemap, robots, legacy exclusions, project navigation, and the Lab page sections.");

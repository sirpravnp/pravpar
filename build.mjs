import { marked } from "marked";
import fs from "node:fs";
import path from "node:path";
import { parse as yaml } from "yaml";

const read = (f) => fs.readFileSync(f, "utf8");
const fill = (t, v) => t.replace(/{{(\w+)}}/g, (_, k) => v[k] ?? "");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const fmt = (d) => new Date(d + "T00:00:00Z").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

function parse(file) {
  const m = read(file).match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) throw new Error(`${file}: missing front matter`);
  const meta = yaml(m[1]) || {};
  if (meta.date instanceof Date) meta.date = meta.date.toISOString().slice(0, 10);
  meta.date = String(meta.date || "").slice(0, 10);
  for (const k of ["title", "date"]) if (!meta[k]) throw new Error(`${file}: missing ${k}`);
  return { meta, body: m[2] };
}

fs.rmSync("dist", { recursive: true, force: true });
fs.mkdirSync("dist/essays", { recursive: true });
for (const f of ["style.css", "theme.js", "heart.js"]) fs.copyFileSync(f, path.join("dist", f));
fs.cpSync("assets", "dist/assets", { recursive: true });
fs.writeFileSync("dist/CNAME", "pravpar.com\n");
fs.cpSync("admin", "dist/admin", { recursive: true });

const template = read("src/essay.html");
const posts = (fs.existsSync("content/essays") ? fs.readdirSync("content/essays") : []).filter((f) => f.endsWith(".md")).map((f) => {
  const { meta, body } = parse(path.join("content/essays", f));
  const slug = f.replace(/\.md$/, "");
  fs.writeFileSync(`dist/essays/${slug}.html`, fill(template, {
    title: esc(meta.title), summary: esc(meta.summary || ""), date: fmt(meta.date), content: marked.parse(body).replace("<h2>References</h2>", '<h2 class="refs">References</h2>'),
  }));
  return { slug, ...meta };
}).sort((a, b) => b.date.localeCompare(a.date));

const items = posts.map((p) =>
  `<li><a href="essays/${p.slug}.html">${esc(p.title)}</a><small>${fmt(p.date)}${p.summary ? " · " + esc(p.summary) : ""}</small></li>`).join("\n");
const site = yaml(read("content/site.yml")) || {};
const list = (xs = []) => xs.map((x) => {
  const t = esc(x.title || "");
  return `<li>${x.url ? `<a href="${esc(x.url)}">${t}</a>` : t}${x.note ? `<small>${esc(x.note)}</small>` : ""}</li>`;
}).join("\n");
const research = list(site.research) + (site.scholar ? `\n<li class="more"><a href="${esc(site.scholar)}">All publications on Google Scholar</a></li>` : "");
const links = [["GitHub", site.github], ["Scholar", site.scholar]].filter(([, u]) => u).map(([n, u]) => `<a href="${esc(u)}">${n}</a>`).join("");
fs.writeFileSync("dist/index.html", fill(read("src/index.html"), {
  essays: items ? `<section class="box blue section"><h2 class="label">Essays</h2>\n<ul>\n${items}\n</ul></section>` : "", research, projects: list(site.projects), links, bio: marked.parse(site.bio || ""), year: new Date().getFullYear(),
}));
console.log(`Built ${posts.length} essay(s) into dist/`);

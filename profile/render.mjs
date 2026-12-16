import fs from "node:fs";
import sharp from "sharp";
import * as logos from "simple-icons";
import subset from "subset-font";
import { XMLValidator } from "fast-xml-parser";

const read = (path) => JSON.parse(fs.readFileSync(path));
const c = read("profile/config.json");
const file = "profile/data/github.json";
const cached = fs.existsSync(file) && read(file);
const sample = cached.username !== c.username;
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const random = (i) => Math.abs(Math.sin(i * 143.27) * 13895) % 1;
const d = sample
  ? {
      commits: 382,
      prs: 47,
      issues: 16,
      stars: 89,
      repos: 23,
      languages: {
        Python: 36,
        TypeScript: 27,
        "C#": 18,
        JavaScript: 12,
        Dart: 5,
        CSS: 2,
      },
      days: Array.from({ length: 365 }, (_, i) => [
        new Date(Date.UTC(2025, 0, i + 1)).toISOString().slice(0, 10),
        Math.max(0, Math.floor(random(i) * 11) - 3),
      ]),
    }
  : cached;
const portrait = (
  await sharp("profile/" + c.photo)
    .resize(680, 680, { fit: "cover", position: "north" })
    .png({ compressionLevel: 9 })
    .toBuffer()
).toString("base64");
const font = fs.readFileSync(
  "node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-600-normal.woff2",
);
fs.mkdirSync("profile/cards", { recursive: true });
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const css = `
text{font-family:J,monospace}
.a{animation:pop 12s var(--d) infinite backwards;transform-box:fill-box;transform-origin:center}
.flip{animation-name:flip}.drop{animation-name:drop}
.lit{animation-name:lit}
@keyframes pop{0%,96%,100%{opacity:0;transform:scale(.4)}3%,92%{opacity:1;transform:none}}
@keyframes flip{0%,96%,100%{opacity:0;transform:scaleX(0)}4%,92%{opacity:1;transform:none}}
@keyframes drop{0%,96%,100%{opacity:0;transform:translateY(-24px)}3%,92%{opacity:1;transform:none}}
@keyframes lit{0%,96%,100%{opacity:0}3%,14%,92%{opacity:1;fill:var(--ink)}9%{opacity:1;fill:var(--shine)}}
.veil{animation-name:reveal}
@keyframes reveal{0%,99%,100%{opacity:1}4%,95%{opacity:0}}
@media(prefers-reduced-motion:reduce){.a{animation:none}}
`;
const glyphs =
  "0e11111f111111 1e11111e11111e 0f10101010100f 1e11111111111e 1f10101e10101f 1f10101e101010 0f10101711110f 1111111f111111 1f04040404041f 0702020212120c 11121418141211 1010101010101f 111b1515111111 11191513111111 0e11111111110e 1e11111e101010 0e11111115120d 1e11111e141211 0f10100e01011e 1f040404040404 1111111111110e 11111111110a04 11111115151b11 11110a040a1111 11110a04040404 1f01020408101f".split(
    " ",
  );
// Classic Flask mark from devicons/devicon, icons/flask/flask-original.svg.
const flaskPath = fs.readFileSync("profile/flask-original.svg", "utf8").match(/ d="([^"]+)"/)[1];
function logo(name, x, y, size, color) {
  if (name === "Flask") {
    return `<path transform="translate(${x-4} ${y-4}) scale(${(size+8)/128})" fill="${color}" d="${flaskPath}"/>`;
  }
  const key = Object.keys(logos).find(
    (k) => k.toLowerCase() === "si" + name.toLowerCase().replaceAll(".", "dot"),
  );
  const path = key
    ? '<path fill="' + color + '" d="' + logos[key].path + '"/>'
    : name === "ABP Framework"
      ? `<path stroke="${color}" fill="none" stroke-linejoin="round" stroke-width="1.8" d="M12 1.5 22 7v10l-10 5.5L2 17V7z M7 17l5-11 5 11M9 13h6"/>`
      : `<path stroke="${color}" fill="none" stroke-width="2" d="${name === "LinkedIn" ? "M3 8v14M3 2v3M9 8v14M9 14Q20 2 20 14V22" : "M2 4h20v16H2zM2 5l10 8L22 5"}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${size / 24})">${path}</g>`;
}
const rows = [];
for (const theme of ["light", "dark"]) {
  const dark = theme === "dark";
  const [bg, border, ink, muted, ...q] = (
    dark
      ? "140A0B 2E1A1C FBF3EC A98F8B 24100F 5A0D12 9A1218 E1141A FF5A5E"
      : "FBF3EC EAD3CC 1E0B0C 7A5E5A F1E2DD F7C6BF F08A80 E1141A 9A0B10"
  )
    .split(" ")
    .map((x) => "#" + x);
  const accent = q[4];
  const anim = (delay, type = "") =>
    `class="a ${type}" style="--d:${Math.round(delay)}ms"`;
  const box = (x, y, w, color, h = w, attr = "", r = 2) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}" ${attr}/>`;
  const txt = (x, y, s, size = 22, color = ink, anchor = "start", max = 2000) =>
    `<text x="${x}" y="${y}" font-size="${Math.min(size, Math.floor(max / (String(s).length * 0.61)))}" fill="${color}" text-anchor="${anchor}">${esc(s)}</text>`;
  const group = (delay, s, type) => `<g ${anim(delay, type)}>${s}</g>`;
  const title = (s, w = 1280) =>
    range(4, (i) =>
      box(
        38 + (i % 2) * 12,
        30 + Math.floor(i / 2) * 12,
        10,
        q[i + 1],
        10,
        anim(i * 70),
      ),
    ) +
    txt(76, 51, s, 27) +
    (sample && w ? txt(w - 36, 49, "Sample data", 17, muted, "end") : "");
  const heading = (s) => title(s, 0);
  async function card(id, w, h, body, alt, url) {
    const chars = [...body.matchAll(/<text[^>]*>(.*?)<\/text>/g)]
      .map((m) =>
        m[1]
          .replaceAll("&amp;", "&")
          .replaceAll("&gt;", ">")
          .replaceAll("&lt;", "<")
          .replaceAll("&quot;", '"'),
      )
      .join("");
    const data = (
      await subset(font, chars, { targetFormat: "woff2" })
    ).toString("base64");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="--ink:${accent};--shine:${dark ? "#FFD4CA" : "#F64141"}"><title>${esc(alt)}</title><style>@font-face{font-family:J;src:url(data:font/woff2;base64,${data}) format('woff2')}${css}</style>${box(1, 1, w - 2, bg, h - 2, 'stroke="' + border + '" stroke-width="2"', 22)}${body}</svg>`;
    const valid = XMLValidator.validate(svg);
    if (valid !== true) throw Error(JSON.stringify(valid));
    const path = "profile/cards/" + id + "-";
    fs.writeFileSync(path + theme + ".svg", svg);
    if (!dark) {
      const pct = w === 1280 ? 100 : w === 630 ? 49 : 23;
      const pic = `<picture><source media="(prefers-color-scheme: dark)" srcset="${path}dark.svg"><img width="${pct}%" src="${path}light.svg" alt="${esc(alt)}"></picture>`;
      if (
        pct === 100 ||
        rows.at(-1).length === (pct === 49 ? 2 : 4) ||
        !rows.at(-1)[0].includes('width="' + pct + '%"')
      )
        rows.push([]);
      rows
        .at(-1)
        .push(url ? '<a href="' + esc(url) + '">' + pic + "</a>" : pic);
    }
  }
  const face =
    `<image x="20" y="20" width="380" height="380" href="data:image/png;base64,${portrait}"/>` +
    range(400, (i) =>
      box(
        20 + (i % 20) * 19,
        20 + Math.floor(i / 20) * 19,
        19,
        bg,
        19,
        anim(((i % 20) + Math.floor(i / 20)) * 26, "veil") + ' opacity="0"',
        0,
      ),
    );
  const lower = {
    m: "00001a15151515",
    7: "1f010204080808",
    a: "00000e010f110f",
    e: "00000e111f100e",
    d: "01010f1111110f",
    n: "00001e11111111",
    h: "10101e11111111",
    o: "00000e1111110e",
  };
  const name = c.header,
    cols = name.length * 6 - 1,
    step = Math.min(21, Math.floor(800 / cols));
  const letters = range(cols * 7, (i) => {
    const x = i % cols,
      y = Math.floor(i / cols),
      g =
        lower[name[Math.floor(x / 6)]] ??
        glyphs[name.toUpperCase().charCodeAt(Math.floor(x / 6)) - 65];
    const on =
      g &&
      x % 6 < 5 &&
      parseInt(g.slice(y * 2, y * 2 + 2), 16) & (16 >> (x % 6));
    const cell = (color, a) =>
      box(440 + x * step, 85 + y * step, step - 3, color, step - 3, a, 3);
    return (
      cell(random(i) > 0.82 ? q[1] : q[0], anim(x * 6)) +
      (on ? cell(accent, anim(350 + x * 24, "lit")) : "")
    );
  });
  await card(
    "header",
    1280,
    420,
    face +
      letters +
      group(640, txt(440, 260, c.role, 32, ink, "start", 795)) +
      group(
        820,
        box(440, 312, 14, q[3]) +
          txt(470, 327, c.name + "  /  " + c.location, 23, muted),
      ),
    [c.header, c.name, c.role, c.location].join(" · "),
  );
  await card(
    "stack",
    1280,
    100 + Math.ceil(c.stack.length / 8) * 151,
    heading("Core stack") +
      (c.stack.length > 8
        ? txt(40, 271, "Also working with", 22, muted) +
          box(294, 263, 940, border, 2)
        : "") +
      c.stack
        .map((s, i) => {
          const core = i < 8,
            x = 39 + (i % 8) * 152,
            y = 82 + Math.floor(i / 8) * 151 + (core ? 0 : 59);
          return group(
            i * 78,
            core
              ? box(x, y, 136, q[0], 136, "", 12) +
                  logo(s, x + 42, y + 21, 52, accent) +
                  (s === "ABP Framework"
                    ? txt(x + 68, y + 99, "ABP", 19, ink, "middle") +
                      txt(x + 68, y + 121, "Framework", 18, ink, "middle")
                    : txt(x + 68, y + 110, s, 19, ink, "middle", 124))
              : logo(s, x + 50, y + 5, 36, muted) +
                  txt(x + 68, y + 75, s, 19, muted, "middle", 130),
            "flip",
          );
        })
        .join(""),
    "Core stack — " +
      c.stack.slice(0, 8).join(", ") +
      ". Also working with " +
      c.stack.slice(8).join(", "),
  );
  if (!dark) {
    rows.push(
      [
        "<h1>" + esc(c.name) + " (@" + esc(c.username) + ")</h1>",
        ...c.about.map((paragraph) => "<p>" + esc(paragraph) + "</p>"),
      ].join("\n\n"),
    );
  }
  await card(
    "open-source",
    1280,
    84,
    heading("Open source contributions"),
    "Open source contributions",
  );
  for (const [i, [repo, area, summary, url]] of c.contributions.entries()) {
    await card(
      "contribution-" + i,
      630,
      192,
      group(
        60,
        logo("GitHub", 36, 29, 34, accent) +
          txt(86, 56, repo, 29) +
          txt(592, 54, "Merged #" + url.split("/").at(-1), 19, accent, "end"),
      ) +
        group(240, txt(36, 101, area, 20, muted)) +
        group(370, txt(36, 150, summary, 21, ink, "start", 560)),
      repo + " · " + summary,
      url,
    );
  }
  const values = [d.commits, d.prs, d.issues, d.stars, d.repos];
  const labels = ["Commits", "PRs", "Issues", "Stars", "Repos"];
  const towers = values
    .map((v, i) => {
      const n = Math.ceil(
          (10 * Math.log1p(v)) / Math.log1p(Math.max(1, ...values)),
        ),
        x = 85 + i * 115;
      return (
        group(700, txt(x, 323 - n * 21, v, 24, ink, "middle", 106)) +
        txt(x, 371, labels[i], 21, muted, "middle") +
        range(n * 4, (j) =>
          box(
            x - 40 + (j % 4) * 21,
            315 - Math.floor(j / 4) * 21,
            18,
            q[1 + Math.floor(j / 12)],
            18,
            anim(i * 120 + j * 19, "drop"),
          ),
        )
      );
    })
    .join("");
  const note = sample ? "Sample data. " : "";
  await card(
    "stats",
    630,
    410,
    title("GitHub", 630) +
      txt(
        38,
        87,
        "Activity · 12 months     Stars & repos · all time",
        18,
        muted,
      ) +
      towers,
    note + labels.map((l, i) => l + " " + values[i]).join(", "),
  );
  const entries = Object.entries(d.languages).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((s, e) => s + e[1], 0);
  if (entries.length > 6)
    entries.push(["Other", entries.splice(5).reduce((s, e) => s + e[1], 0)]);
  const colors = [accent, q[3], q[2], muted, q[1], ink];
  let sum = 0,
    end = 0;
  const legend = entries
    .map(([lang, n], i) => {
      const start = end;
      sum += n;
      end = Math.round((sum * 100) / total);
      const y = 108 + i * 48;
      return (
        group(
          i * 110,
          box(337, y - 16, 17, colors[i]) +
            txt(367, y, lang, 20, ink, "start", 158) +
            txt(590, y, end - start + "%", 21, muted, "end"),
        ) +
        range(end - start, (j) => {
          const k = j + start;
          return box(
            38 + (k % 10) * 27,
            88 + Math.floor(k / 10) * 27,
            24,
            colors[i],
            24,
            anim(k * 14),
          );
        })
      );
    })
    .join("");
  await card(
    "languages",
    630,
    410,
    title("Languages", 630) +
      (total ? legend : txt(38, 200, "No language data")),
    note +
      "Language share by code size · " +
      entries.map((e) => e[0]).join(", "),
  );
  const days = d.days;
  let best = [],
    run = [];
  days.forEach(([date, n], i) => {
    if (n) run.push(i);
    else if (i !== days.length - 1) run = [];
    if (run.length > best.length) best = run.slice();
  });
  const offset = new Date(days[0][0]).getUTCDay();
  const format = (i) =>
    new Date(days[i][0]).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  const dates = (a) =>
    a.length ? format(a[0]) + " – " + format(a.at(-1)) : "No active days";
  let last = -5;
  const grid = days
    .map(([date, n], i) => {
      const col = Math.floor((i + offset) / 7),
        x = 38 + col * 16,
        y = 134 + ((i + offset) % 7) * 16;
      let label = "";
      if ((!i || date.endsWith("-01")) && col - last >= 3 && col < 51) {
        label = txt(x, 114, format(i).split(" ")[1], 16, muted);
        last = col;
      }
      const k = best.indexOf(i);
      return (
        label +
        box(
          x,
          y,
          13,
          q[n ? Math.min(4, 1 + Math.floor(Math.log2(n))) : 0],
          13,
          anim(col * 18 + (i % 7) * 14),
        ) +
        (k < 0
          ? ""
          : box(
              x,
              y,
              13,
              accent,
              13,
              anim(1100 + (k * 1500) / best.length, "lit"),
            ))
      );
    })
    .join("");
  const count = days.reduce((s, a) => s + a[1], 0);
  const metrics = [
    ["Contributions", count, dates([0, days.length - 1])],
    ["Current streak", run.length, dates(run)],
    ["Longest streak", best.length, dates(best)],
  ];
  await card(
    "streak",
    1280,
    321,
    title("Contribution history", 894) +
      grid +
      txt(38, 285, "Less", 17, muted) +
      range(5, (i) => box(98 + i * 20, 271, 15, q[i])) +
      txt(211, 285, "More", 17, muted) +
      metrics
        .map(([label, value, date], i) =>
          group(
            i * 240,
            txt(940, 61 + i * 94, label, 21) +
              txt(1240, 61 + i * 94, value, 28, accent, "end") +
              txt(940, 92 + i * 94, date, 17, muted),
          ),
        )
        .join(""),
    note + metrics.map((a) => a.join(" ")).join(", "),
  );
  for (const [name, url] of Object.entries(c.links))
    await card(
      name.toLowerCase(),
      296,
      96,
      group(120, logo(name, 35, 30, 36, accent)) +
        group(280, txt(91, 57, name, 26)) +
        range(3, (i) => box(252 + i * 9, 44, 7, q[i + 1], 7, anim(i * 170))),
      name,
      url,
    );
  await card(
    "footer",
    1280,
    98,
    txt(37, 58, "$ git push origin main", 23) +
      range(33, (i) => box(375 + i * 16, 41, 13, accent, 13, anim(i * 48))) +
      group(1650, txt(1241, 58, "Everything up-to-date", 23, muted, "end")),
    "git push origin main — Everything up-to-date",
  );
}
fs.writeFileSync(
  "README.md",
  rows
    .map((row) =>
      typeof row === "string"
        ? row
        : '<p align="center">\n' + row.join("\n") + "\n</p>",
    )
    .join("\n\n") + "\n",
);
console.log("Rendered and XML-validated both themes.");

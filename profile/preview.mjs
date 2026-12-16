import http from "node:http";
import fs from "node:fs";
http
  .createServer((req, res) => {
    const path = req.url.split("?")[0];
    if (
      /^\/profile\/cards\/[a-z0-9-]+\.svg$/.test(path) &&
      fs.existsSync("." + path)
    ) {
      res.setHeader("Content-Type", "image/svg+xml");
      return fs.createReadStream("." + path).pipe(res);
    }
    if (path !== "/") {
      res.writeHead(404);
      return res.end();
    }
    const html = fs
      .readFileSync("README.md", "utf8")
      .replace(/<source[^>]*>/g, "");
    res.setHeader("Content-Type", "text/html;charset=utf-8");
    res.end(`<!doctype html><meta name="viewport" content="width=device-width"><title>Profile preview</title>
 <style>body{margin:0;background:#888;font:16px system-ui}main{display:flex;flex-wrap:wrap}section{flex:1 0 min(100%,940px);background:white}section+section{background:#0d1117;color:white}article{max-width:896px;margin:auto;padding:16px}p{margin:0 0 12px}img{vertical-align:middle}h2{font-size:16px}</style>
 <main>${["light", "dark"].map((t) => "<section><article><h2>" + t + "</h2>" + html.replaceAll("-light.svg", "-" + t + ".svg") + "</article></section>").join("")}</main>`);
  })
  .listen(4173, "127.0.0.1", () => console.log("http://127.0.0.1:4173/"));

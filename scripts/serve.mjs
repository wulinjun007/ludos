// Local preview server for the built site. Binds to loopback only.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize, sep } from "node:path";

const root = join(process.cwd(), "docs");
const port = Number(process.env.PORT ?? 4317);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".md": "text/markdown; charset=utf-8"
};

createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    let file = normalize(join(root, pathname));
    if (file !== root && !file.startsWith(root + sep)) {
      res.writeHead(403).end();
      return;
    }
    try {
      if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    } catch {
      /* fall through to read */
    }
    let body;
    try {
      body = await readFile(file);
    } catch {
      res.writeHead(404, { "content-type": types[".html"], "cache-control": "no-store" });
      res.end(await readFile(join(root, "404.html")));
      return;
    }
    res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" });
    res.end(body);
  } catch (e) {
    res.writeHead(500).end(String(e));
  }
})
  .on("error", (e) => {
    if (e.code === "EADDRINUSE") {
      console.error(`Port ${port} is already in use by another program. Try: PORT=4318 node scripts/serve.mjs`);
      process.exit(1);
    }
    throw e;
  })
  .listen(port, "127.0.0.1", () => console.log(`LUDOS preview: http://127.0.0.1:${port}/`));

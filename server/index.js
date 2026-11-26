import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { createAdminApi } from "./adminApi.js";

const root = resolve(fileURLToPath(new URL("../dist/", import.meta.url)));
const uploadsRoot = resolve(fileURLToPath(new URL("../public/uploads/", import.meta.url)));
const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mp4": "video/mp4",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};
const api = createAdminApi();

async function serveFrontend(request, response) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" });
    return response.end();
  }
  let pathname;
  try { pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname); }
  catch { response.writeHead(400); return response.end("Invalid URL"); }
  const isUpload = pathname.startsWith("/uploads/");
  const base = isUpload ? uploadsRoot : root;
  const requestedPath = resolve(base, `.${pathname.replace(/^\/uploads/, "")}`);
  const safePath = requestedPath === base || requestedPath.startsWith(`${base}${sep}`);
  let filePath = safePath ? requestedPath : resolve(root, "index.html");
  try {
    const fileInfo = await stat(filePath);
    if (fileInfo.isDirectory()) filePath = resolve(root, "index.html");
  } catch {
    filePath = resolve(root, "index.html");
  }
  response.writeHead(200, { "Content-Type": mimeTypes[extname(filePath)] || "application/octet-stream" });
  if (request.method === "HEAD") return response.end();
  createReadStream(filePath).pipe(response);
}

const server = createServer((request, response) => {
  api(request, response, () => {
    void serveFrontend(request, response).catch((error) => {
      console.error("Static file error:", error);
      if (!response.headersSent) response.writeHead(500);
      response.end();
    });
  });
});

const port = Number(process.env.PORT || 3001);
server.listen(port, () => console.log(`CFI site and admin API listening on http://localhost:${port}`));

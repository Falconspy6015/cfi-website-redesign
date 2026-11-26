import { randomBytes, randomUUID, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { readFile, rename, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const scrypt = promisify(scryptCallback);
const dataDirectory = fileURLToPath(new URL("./data/", import.meta.url));
const clubsFile = fileURLToPath(new URL("../src/data/clubs.json", import.meta.url));
const usersFile = path.join(dataDirectory, "adminUsers.json");
const uploadsDirectory = fileURLToPath(new URL("../public/uploads/", import.meta.url));
const sessions = new Map();
const loginAttempts = new Map();
const sessionLifetime = 8 * 60 * 60 * 1000;
const idleLifetime = 30 * 60 * 1000;
const rateLimitWindow = 15 * 60 * 1000;
const maxLoginAttempts = 5;
const editableFields = ["floor", "title", "category", "description", "intro", "founded", "contactEmail", "website", "focus", "activities", "achievements", "competitions", "projects", "related", "accent", "symbol", "logoImage", "groupPhoto", "achievementImage", "projectImage", "customSections"];
let bootstrapPromise;

function safeEqual(left = "", right = "") {
  const a = Buffer.from(String(left));
  const b = Buffer.from(String(right));
  return a.length === b.length && timingSafeEqual(a, b);
}

function parseCookies(header = "") {
  return Object.fromEntries(header.split(";").map((part) => part.trim().split(/=(.*)/s)).filter(([key, value]) => key && value !== undefined).map(([key, value]) => [key, decodeURIComponent(value)]));
}

function sendJson(response, status, payload, headers = {}) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...headers });
  response.end(JSON.stringify(payload));
}

async function readBody(request) {
  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 8 * 1024 * 1024) throw new Error("Request is too large.");
  }
  return body ? JSON.parse(body) : {};
}

async function readJson(file, fallback) {
  try { return JSON.parse(await readFile(file, "utf8")); }
  catch (error) { if (error.code === "ENOENT") return fallback; throw error; }
}

async function atomicWrite(file, value) {
  await mkdir(path.dirname(file), { recursive: true });
  const temporaryFile = path.join(path.dirname(file), `${path.basename(file)}-${process.pid}-${randomUUID()}.tmp`);
  await writeFile(temporaryFile, `${JSON.stringify(value, null, 2)}\n`, { encoding: "utf8", mode: 0o600 });
  await rename(temporaryFile, file);
}

async function readClubs() { return readJson(clubsFile, []); }

async function hashPassword(password) {
  const salt = randomBytes(16);
  const digest = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString("base64url")}$${digest.toString("base64url")}`;
}

async function verifyPassword(password, encoded) {
  const [algorithm, saltText, digestText] = String(encoded || "").split("$");
  if (algorithm !== "scrypt" || !saltText || !digestText) return false;
  const expected = Buffer.from(digestText, "base64url");
  const actual = await scrypt(password, Buffer.from(saltText, "base64url"), expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

async function readUsers() {
  const users = await readJson(usersFile, null);
  if (users) return users;
  if (!bootstrapPromise) {
    bootstrapPromise = (async () => {
      const username = process.env.CFI_ADMIN_USERNAME?.trim();
      const password = process.env.CFI_ADMIN_PASSWORD;
      if (!username || !password) return [];
      const initialUser = { id: randomUUID(), username, passwordHash: await hashPassword(password), role: "admin", createdAt: new Date().toISOString() };
      await atomicWrite(usersFile, [initialUser]);
      return [initialUser];
    })().finally(() => { bootstrapPromise = undefined; });
  }
  return bootstrapPromise;
}

function publicUser({ id, username, role, createdAt }) { return { id, username, role, createdAt }; }

function getSession(request) {
  const token = parseCookies(request.headers.cookie).cfi_admin_session;
  if (!token) return null;
  const session = sessions.get(token);
  const now = Date.now();
  if (!session || session.expiresAt <= now || session.lastActivity + idleLifetime <= now) {
    sessions.delete(token);
    return null;
  }
  session.lastActivity = now;
  return session;
}

function isSameOrigin(request) {
  const origin = request.headers.origin;
  if (!origin || !request.headers.host) return false;
  try { return new URL(origin).host === request.headers.host; }
  catch { return false; }
}

function hasValidCsrf(request, session) {
  return Boolean(session && safeEqual(request.headers["x-cfi-csrf"], session.csrfToken));
}

function getLoginLimit(request) {
  const key = request.socket.remoteAddress || "unknown";
  const attempts = loginAttempts.get(key);
  if (!attempts || attempts.resetAt <= Date.now()) return { key, count: 0, resetAt: Date.now() + rateLimitWindow };
  return { key, ...attempts };
}

function recordLoginFailure(key) {
  const limit = getLoginLimit({ socket: { remoteAddress: key } });
  loginAttempts.set(key, { count: limit.count + 1, resetAt: limit.resetAt });
}

function invalidContent(field, value) {
  const listFields = ["focus", "activities", "achievements", "competitions", "projects", "related"];
  if (listFields.includes(field)) return !Array.isArray(value) || value.some((item) => typeof item !== "string");
  if (field === "website") return value !== null && (typeof value !== "object" || typeof value.url !== "string" || typeof value.label !== "string");
  if (field === "customSections") return !Array.isArray(value) || value.some((section) => !section || typeof section.title !== "string" || typeof section.body !== "string" || (section.image !== undefined && typeof section.image !== "string"));
  if (["logoImage", "groupPhoto", "achievementImage", "projectImage"].includes(field)) return value !== null && typeof value !== "string";
  return typeof value !== "string";
}

function contentError(field, value) {
  if (invalidContent(field, value)) return `${field} has an invalid value.`;
  if (field === "floor" && !["First floor", "Terrace"].includes(value)) return "Choose a supported club floor.";
  if (field === "accent" && !/^#[0-9a-f]{6}$/i.test(value)) return "Choose a valid six-digit color.";
  if (["website"].includes(field) && value?.url) {
    try { if (!["https:", "http:"].includes(new URL(value.url).protocol)) return "Website links must use HTTP or HTTPS."; }
    catch { return "Enter a valid website URL."; }
  }
  if (["logoImage", "groupPhoto", "achievementImage", "projectImage"].includes(field) && typeof value === "string" && value && !value.startsWith("/uploads/") && !value.startsWith("https://")) {
    return "Images must be uploaded to CFI or use a secure HTTPS URL.";
  }
  if (field === "customSections" && value.some((section) => section.image && !section.image.startsWith("/uploads/") && !section.image.startsWith("https://"))) {
    return "Custom section images must use an uploaded image or secure HTTPS URL.";
  }
  return null;
}

export function createAdminApi() {
  return async function adminApi(request, response, next = () => {}) {
    let url;
    try { url = new URL(request.url, `http://${request.headers.host || "localhost"}`); }
    catch { return sendJson(response, 400, { error: "Invalid request URL." }); }
    if (!url.pathname.startsWith("/api/")) return next();

    try {
      if (request.method === "GET" && url.pathname === "/api/clubs") {
        return sendJson(response, 200, await readClubs());
      }

      if (request.method === "GET" && url.pathname === "/api/admin/session") {
        const session = getSession(request);
        return sendJson(response, 200, { authenticated: Boolean(session), csrfToken: session?.csrfToken || null, username: session?.username || null });
      }

      if (request.method === "POST" && url.pathname === "/api/admin/login") {
        if (!isSameOrigin(request)) return sendJson(response, 403, { error: "Sign in request was rejected." });
        const limit = getLoginLimit(request);
        if (limit.count >= maxLoginAttempts) {
          return sendJson(response, 429, { error: "Too many sign-in attempts. Try again later." }, { "Retry-After": String(Math.ceil((limit.resetAt - Date.now()) / 1000)) });
        }
        const body = await readBody(request);
        const users = await readUsers();
        const user = users.find((item) => item.username.toLowerCase() === String(body.username || "").trim().toLowerCase());
        if (!user || !(await verifyPassword(String(body.password || ""), user.passwordHash))) {
          recordLoginFailure(limit.key);
          return sendJson(response, 401, { error: "The username or password is incorrect." });
        }
        loginAttempts.delete(limit.key);
        const token = randomBytes(32).toString("base64url");
        const csrfToken = randomBytes(32).toString("base64url");
        const now = Date.now();
        sessions.set(token, { userId: user.id, username: user.username, role: user.role, csrfToken, createdAt: now, lastActivity: now, expiresAt: now + sessionLifetime });
        return sendJson(response, 200, { authenticated: true, csrfToken, username: user.username }, {
          "Set-Cookie": `cfi_admin_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${sessionLifetime / 1000}${process.env.NODE_ENV === "production" || request.socket.encrypted || request.headers["x-forwarded-proto"] === "https" ? "; Secure" : ""}`,
        });
      }

      if (request.method.startsWith("POST") || request.method === "PUT" || request.method === "DELETE") {
        if (!isSameOrigin(request)) return sendJson(response, 403, { error: "Request origin was not allowed." });
      }

      if (request.method === "POST" && url.pathname === "/api/admin/logout") {
        const session = getSession(request);
        if (!hasValidCsrf(request, session)) return sendJson(response, 403, { error: "Your session expired. Sign in again." });
        const token = parseCookies(request.headers.cookie).cfi_admin_session;
        if (token) sessions.delete(token);
        return sendJson(response, 200, { authenticated: false }, { "Set-Cookie": "cfi_admin_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0" });
      }

      const session = getSession(request);
      if (url.pathname.startsWith("/api/admin/") && !session) return sendJson(response, 401, { error: "Your session expired. Sign in again." });
      if (url.pathname.startsWith("/api/admin/") && !hasValidCsrf(request, session) && request.method !== "GET") {
        return sendJson(response, 403, { error: "Refresh the admin page and try again." });
      }

      if (request.method === "GET" && url.pathname === "/api/admin/users") {
        return sendJson(response, 200, (await readUsers()).map(publicUser));
      }

      if (request.method === "POST" && url.pathname === "/api/admin/password") {
        const body = await readBody(request);
        const users = await readUsers();
        const userIndex = users.findIndex((item) => item.id === session.userId);
        const user = users[userIndex];
        if (!user || !(await verifyPassword(String(body.currentPassword || ""), user.passwordHash))) {
          return sendJson(response, 401, { error: "Current password is incorrect." });
        }
        const newPassword = String(body.newPassword || "");
        if (newPassword.length < 14 || newPassword.length > 256) return sendJson(response, 400, { error: "Use a password between 14 and 256 characters." });
        users[userIndex] = { ...user, passwordHash: await hashPassword(newPassword), passwordChangedAt: new Date().toISOString() };
        await atomicWrite(usersFile, users);
        for (const [token, activeSession] of sessions) if (activeSession.userId === user.id) sessions.delete(token);
        const token = randomBytes(32).toString("base64url");
        const csrfToken = randomBytes(32).toString("base64url");
        const now = Date.now();
        sessions.set(token, { userId: user.id, username: user.username, role: user.role, csrfToken, createdAt: now, lastActivity: now, expiresAt: now + sessionLifetime });
        return sendJson(response, 200, { changed: true, csrfToken }, {
          "Set-Cookie": `cfi_admin_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${sessionLifetime / 1000}${process.env.NODE_ENV === "production" || request.socket.encrypted || request.headers["x-forwarded-proto"] === "https" ? "; Secure" : ""}`,
        });
      }

      if (request.method === "POST" && url.pathname === "/api/admin/users") {
        const body = await readBody(request);
        const username = String(body.username || "").trim();
        const password = String(body.password || "");
        if (!/^[a-zA-Z0-9._-]{3,32}$/.test(username)) return sendJson(response, 400, { error: "Use a 3–32 character username with letters, numbers, dots, underscores or hyphens." });
        if (password.length < 14 || password.length > 256) return sendJson(response, 400, { error: "Use a password between 14 and 256 characters." });
        const users = await readUsers();
        if (users.length >= 20) return sendJson(response, 409, { error: "The account limit has been reached." });
        if (users.some((user) => user.username.toLowerCase() === username.toLowerCase())) return sendJson(response, 409, { error: "That username already exists." });
        const user = { id: randomUUID(), username, passwordHash: await hashPassword(password), role: "admin", createdAt: new Date().toISOString() };
        users.push(user);
        await atomicWrite(usersFile, users);
        return sendJson(response, 201, publicUser(user));
      }

      const deleteUserMatch = url.pathname.match(/^\/api\/admin\/users\/([a-f0-9-]+)$/i);
      if (request.method === "DELETE" && deleteUserMatch) {
        const users = await readUsers();
        const user = users.find((item) => item.id === deleteUserMatch[1]);
        if (!user) return sendJson(response, 404, { error: "Account not found." });
        if (users.length < 2) return sendJson(response, 409, { error: "Keep at least one admin account." });
        if (user.id === session.userId) return sendJson(response, 409, { error: "You cannot remove the account you are currently using." });
        await atomicWrite(usersFile, users.filter((item) => item.id !== user.id));
        for (const [token, activeSession] of sessions) if (activeSession.userId === user.id) sessions.delete(token);
        return sendJson(response, 200, { removed: true });
      }

      if (request.method === "POST" && url.pathname === "/api/admin/uploads") {
        const body = await readBody(request);
        const acceptedTypes = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif" };
        const extension = acceptedTypes[body.mimeType];
        if (!extension || typeof body.data !== "string") return sendJson(response, 400, { error: "Upload a PNG, JPG, WEBP or GIF image." });
        const buffer = Buffer.from(body.data, "base64");
        if (!buffer.length || buffer.length > 5 * 1024 * 1024) return sendJson(response, 413, { error: "Images must be 5 MB or smaller." });
        const validSignature = body.mimeType === "image/png" ? buffer.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))
          : body.mimeType === "image/jpeg" ? buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
          : body.mimeType === "image/webp" ? buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP"
          : body.mimeType === "image/gif" ? ["GIF87a", "GIF89a"].includes(buffer.toString("ascii", 0, 6))
          : false;
        if (!validSignature) return sendJson(response, 400, { error: "The file contents do not match the selected image type." });
        await mkdir(uploadsDirectory, { recursive: true });
        const filename = `${randomUUID()}.${extension}`;
        await writeFile(path.join(uploadsDirectory, filename), buffer, { flag: "wx", mode: 0o644 });
        return sendJson(response, 201, { url: `/uploads/${filename}` });
      }

      const clubMatch = url.pathname.match(/^\/api\/admin\/clubs\/(.+)$/);
      if (request.method === "PUT" && clubMatch) {
        const clubSlug = decodeURIComponent(clubMatch[1]);
        const clubs = await readClubs();
        const index = clubs.findIndex((club) => club.path === `/clubs/${clubSlug}`);
        if (index < 0) return sendJson(response, 404, { error: "Club not found." });
        const body = await readBody(request);
        const updated = { ...clubs[index] };
        for (const field of editableFields) {
          if (!(field in body)) continue;
          const validationError = contentError(field, body[field]);
          if (validationError) return sendJson(response, 400, { error: validationError });
          updated[field] = field === "customSections"
            ? body[field].map((section) => ({ title: section.title.trim(), body: section.body.trim(), ...(section.image ? { image: section.image.trim() } : {}) }))
            : field === "website" && body[field]
              ? { label: body[field].label.trim(), url: body[field].url.trim() }
              : Array.isArray(body[field])
            ? body[field].map((item) => typeof item === "string" ? item.trim() : item).filter((item) => item !== "")
            : typeof body[field] === "string" ? body[field].trim() : body[field];
        }
        updated.updatedAt = new Date().toISOString();
        updated.updatedBy = session.username;
        clubs[index] = updated;
        await atomicWrite(clubsFile, clubs);
        return sendJson(response, 200, updated);
      }

      return sendJson(response, 404, { error: "API route not found." });
    } catch (error) {
      if (error instanceof SyntaxError) return sendJson(response, 400, { error: "Request body must be valid JSON." });
      console.error("Admin API error:", error);
      return sendJson(response, 500, { error: "The request could not be completed." });
    }
  };
}

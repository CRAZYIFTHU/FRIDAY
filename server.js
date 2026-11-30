import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL(".", import.meta.url)));
await loadLocalEnv();
const host = "127.0.0.1";
const port = Number(process.env.PORT || 3000);
const model = process.env.GEMINI_MODEL || "gemini-flash-latest";
const maxBodyBytes = 8_000;

const server = http.createServer(async (req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");

  if (req.method === "POST" && req.url === "/api/chat") {
    if (!process.env.GEMINI_API_KEY) {
      return json(res, 503, { error: "Gemini is not configured yet. Add your key to the local .env file, then restart FRIDAY." });
    }

    try {
      const body = await readJson(req);
      const message = typeof body.message === "string" ? body.message.trim() : "";
      if (!message || message.length > 4_000) {
        return json(res, 400, { error: "Please send a message under 4,000 characters." });
      }

      const upstream = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": process.env.GEMINI_API_KEY,
          },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{
                text: "You are FRIDAY, a friendly voice-first assistant. Keep replies concise and easy to say aloud. You cannot control this computer, open apps, access files, or perform actions. Never claim you did those things. Give instructions or answers only.",
              }],
            },
            contents: [{ role: "user", parts: [{ text: message }] }],
            generationConfig: { maxOutputTokens: 500, temperature: 0.7 },
          }),
          signal: AbortSignal.timeout(30_000),
        },
      );

      const data = await upstream.json().catch(() => ({}));
      if (!upstream.ok) {
        const error = upstream.status === 401 || upstream.status === 403
          ? "Gemini rejected the API key. Check that the key is correct and enabled for the Gemini API."
          : upstream.status === 429
            ? "Gemini rate limit or quota reached. Check your Google AI Studio usage and try again later."
            : upstream.status >= 500
              ? "Gemini is temporarily unavailable. Try again in a moment."
              : "Gemini could not process that request. Check the model setting and try again.";
        return json(res, upstream.status === 429 ? 429 : 502, { error });
      }

      const reply = (data.candidates?.[0]?.content?.parts || [])
        .map((part) => part.text || "")
        .join("")
        .trim();
      if (!reply) return json(res, 502, { error: "Gemini returned an empty reply. Please try again." });
      return json(res, 200, { reply });
    } catch (error) {
      const message = error.name === "TimeoutError"
        ? "Gemini took too long to reply. Please try again."
        : error.message === "Request body too large"
          ? "That request was too large. Please try a shorter message."
          : "Could not reach Gemini. Check your internet connection and try again.";
      return json(res, error.message === "Request body too large" ? 413 : 400, { error: message });
    }
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    return json(res, 405, { error: "Method not allowed." });
  }

  const pathname = new URL(req.url, `http://${host}:${port}`).pathname;
  const file = pathname === "/" ? "voice.html" : pathname.slice(1);
  const target = resolve(root, file);
  if (!target.startsWith(root + sep) || file.startsWith(".") || file.includes("/") || file.includes("\\")) {
    res.writeHead(404).end("Not found");
    return;
  }

  try {
    const content = await readFile(target);
    const type = extname(target) === ".html" ? "text/html; charset=utf-8" : "application/octet-stream";
    res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-store" });
    res.end(req.method === "HEAD" ? undefined : content);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not found");
  }
});

async function loadLocalEnv() {
  try {
    const content = await readFile(resolve(root, ".env"), "utf8");
    for (const rawLine of content.split(String.fromCharCode(10))) {
      const line = rawLine.trim();
      const separator = line.indexOf("=");
      if (separator < 0) continue;
      const key = line.slice(0, separator).trim();
      if (!["GEMINI_API_KEY", "GEMINI_MODEL"].includes(key) || process.env[key]) continue;
      let value = line.slice(separator + 1).trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      process.env[key] = value;
    }
  } catch {
    // A local .env file is optional; process environment values still work.
  }
}
function readJson(req) {
  return new Promise((resolveBody, reject) => {
    let size = 0;
    let raw = "";
    req.setEncoding("utf8");
    req.on("data", (chunk) => {
      size += Buffer.byteLength(chunk);
      if (size > maxBodyBytes) {
        reject(new Error("Request body too large"));
        req.destroy();
        return;
      }
      raw += chunk;
    });
    req.on("end", () => {
      try { resolveBody(JSON.parse(raw)); }
      catch { reject(new Error("Invalid JSON")); }
    });
    req.on("error", reject);
  });
}

function json(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(body));
}

server.listen(port, host, () => {
  console.log(`FRIDAY is ready at http://localhost:${port}`);
  if (!process.env.GEMINI_API_KEY) console.log("Gemini is not configured. Add GEMINI_API_KEY to .env and restart.");
});

import path from "node:path";
import { mkdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

const host = process.env.PG_LOCAL_HOST || "127.0.0.1";
const port = Number(process.env.PG_LOCAL_PORT || "5433");
const dataDir = path.resolve(process.cwd(), ".pglite-data");

mkdirSync(dataDir, { recursive: true });

function isBenignSocketError(err) {
  if (!err || typeof err !== "object") return false;
  const code = err.code;
  const msg = String(err.message || err);
  return (
    code === "ECONNRESET" ||
    code === "EPIPE" ||
    code === "ERR_SOCKET_CLOSED" ||
    msg.includes("ECONNRESET") ||
    msg.includes("EPIPE")
  );
}

process.on("unhandledRejection", (reason) => {
  if (isBenignSocketError(reason)) {
    return;
  }
  console.error("[pg-local] Unhandled rejection:", reason);
});

const db = await PGlite.create(dataDir);
await db.waitReady;

const origRunExclusive = db.runExclusive.bind(db);
db.runExclusive = (fn) =>
  origRunExclusive(fn).catch((err) => {
    if (isBenignSocketError(err)) {
      return undefined;
    }
    throw err;
  });

const server = new PGLiteSocketServer({
  db,
  host,
  port,
  connectionQueueTimeout: 60000,
});

server.addEventListener("error", (event) => {
  if (isBenignSocketError(event.detail)) {
    return;
  }
  console.error("[pg-local] Socket server error:", event.detail);
});

await server.start();
console.log(`[pg-local] PostgreSQL (PGlite) listening on ${host}:${port} -> ${dataDir}`);

let stopping = false;
async function shutdown(signal) {
  if (stopping) return;
  stopping = true;
  console.log(`[pg-local] Received ${signal}, shutting down...`);
  try {
    await server.stop();
  } catch (err) {
    console.error("[pg-local] Error stopping socket server:", err);
  }
  try {
    await db.close();
  } catch (err) {
    console.error("[pg-local] Error closing PGlite:", err);
  }
  process.exit(0);
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));

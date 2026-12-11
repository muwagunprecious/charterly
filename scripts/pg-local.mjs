import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

const dataDir = path.resolve(process.cwd(), ".charterly-pgdata");
fs.mkdirSync(dataDir, { recursive: true });

const port = Number(process.env.PG_LOCAL_PORT || 5433);
const host = process.env.PG_LOCAL_HOST || "127.0.0.1";

const db = await PGlite.create(dataDir);
const server = new PGLiteSocketServer({
  db,
  port,
  host,
  maxConnections: 25,
  idleTimeout: 30000,
});

server.addEventListener("error", (err) => {
  console.error("PGlite socket warning:", err);
});

await server.start();
console.log(`Charterly local PostgreSQL (PGlite) listening on ${host}:${port} (data: ${dataDir})`);

const shutdown = async () => {
  await server.stop();
  await db.close();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

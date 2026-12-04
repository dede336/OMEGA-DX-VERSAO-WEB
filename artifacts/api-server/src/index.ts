import { createServer } from "http";
import { execSync } from "child_process";
import { db } from "@workspace/db";
import { sql } from "drizzle-orm";
import { fileURLToPath } from "url";
import path from "path";
import app from "./app";
import { logger } from "./lib/logger";
import { seedAccounts, seedCustomDigimons, seedCharacterOverrides, activateAllSeededDigimons, deactivateLegacyEntries, syncImagesFromFolder, applyManualImageDecisions, fixDigimonRarities, deactivateDuplicateEntries, removeCanonicalDuplicates, seedSpiritItems, fixBrokenEvolvesFromIds } from "./seed.js";
import { inicializadorSistema } from "./lib/systemAccounts.js";
import { initSocket } from "./lib/socket.js";
import { markSeedReady } from "./lib/startupState.js";
import { seedModelCatalogue } from "./seeds/modelCatalogue.js";

if (!process.env["SESSION_SECRET"]?.trim()) {
  throw new Error("SESSION_SECRET must be configured before starting the API");
}

const port = Number(process.env["PORT"] || "3000");
if (Number.isNaN(port) || port <= 0) throw new Error(`Invalid PORT: ${process.env["PORT"]}`);

const here = path.dirname(fileURLToPath(import.meta.url));
const workspaceRoot = path.resolve(here, "../../..");

async function autoMigrate() {
  try {
    execSync("pnpm --filter @workspace/db push", {
      cwd: workspaceRoot, stdio: "inherit", timeout: 60000, env: process.env
    });
    console.log("Database schema ready.");
  } catch (err) {
    console.warn("Database migration warning:", String(err));
  }
}

async function runSeed() {
  try {
    await seedAccounts(); await seedCustomDigimons(); await seedCharacterOverrides();
    await seedModelCatalogue();
    await syncImagesFromFolder(); await applyManualImageDecisions(); await seedSpiritItems();
    await activateAllSeededDigimons(); await deactivateLegacyEntries();
    await deactivateDuplicateEntries(); await removeCanonicalDuplicates(); await fixBrokenEvolvesFromIds(); await fixDigimonRarities();
    try { await inicializadorSistema.garantirContasEspeciais(); }
    catch (err) { logger.warn({ err }, "Special accounts initialization skipped"); }
    logger.info("Seed completed.");
    markSeedReady();
  } catch (err) { logger.error({ err }, "Seed error; server remains online"); }
}

async function main() {
  await autoMigrate();
  // Production can receive an API artifact before its source checkout is updated.
  await db.execute(sql`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "country_code" text`);
  const httpServer = createServer(app);
  initSocket(httpServer);
  await new Promise<void>((resolve, reject) => {
    httpServer.listen(port, "0.0.0.0", resolve);
    httpServer.on("error", reject);
  });
  logger.info({ port }, "OMEGA DX API online");
  runSeed().catch((err) => logger.error({ err }, "Seed fatal error"));
}
main().catch((err) => { logger.error({ err }, "Fatal startup error"); process.exit(1); });

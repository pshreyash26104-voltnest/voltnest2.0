import { LocalDevDatabaseAdapter } from "./local-dev-adapter";
import { PostgresDatabaseAdapter } from "./postgres-adapter";
import type { VoltNestDatabase } from "./types";

export * from "./types";

let adapterInstance: VoltNestDatabase | null = null;

export async function getDatabase(): Promise<VoltNestDatabase> {
  if (!adapterInstance) {
    const databaseUrl = process.env.DATABASE_URL?.trim();
    if (databaseUrl) {
      const useSsl = process.env.DATABASE_SSL === "true";
      adapterInstance = new PostgresDatabaseAdapter(databaseUrl, useSsl);
    } else {
      if (
        process.env.NODE_ENV === "production" &&
        process.env.VOLTNEST_ALLOW_LOCAL_DB !== "1"
      ) {
        throw new Error(
          "DATABASE_URL is required in production. PostgreSQL must be configured."
        );
      }
      adapterInstance = new LocalDevDatabaseAdapter();
    }
  }

  await adapterInstance.init();
  return adapterInstance;
}

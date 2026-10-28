import "server-only";
import { neon } from "@neondatabase/serverless";

function createDatabaseClient(connectionString: string) {
  return neon(connectionString, { fullResults: false });
}

type DatabaseClient = ReturnType<typeof createDatabaseClient>;

let sqlClient: DatabaseClient | undefined;

export function getDatabase() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
  }

  sqlClient ??= createDatabaseClient(connectionString);
  return sqlClient;
}

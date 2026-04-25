import { defineConfig } from "drizzle-kit";
import path from "path";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl && process.env.NODE_ENV === "production") {
  throw new Error("DATABASE_URL, ensure the database is provisioned");
}

if (!databaseUrl) {
  console.warn("WARNING: DATABASE_URL is not set. Database features will not work.");
}

export default defineConfig({
  schema: path.join(import.meta.dirname, "./src/schema/index.ts"),
  dialect: "postgresql",
  dbCredentials: {
    url: databaseUrl || "postgres://localhost:5432/placeholder",
  },
});

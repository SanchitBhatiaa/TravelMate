import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { MongoClient } from "mongodb";

dotenv.config();

const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017";
const mongoDb = process.env.MONGO_DB || "travelmate";
const sourcePath = path.resolve("src/integrations/supabase/client.ts");

function readMockDestinations() {
  const source = fs.readFileSync(sourcePath, "utf8");
  const start = source.indexOf("const mockDestinations = [");
  if (start < 0) throw new Error("Could not find mockDestinations");

  const arrayStart = source.indexOf("[", start);
  const arrayEnd = source.indexOf("\n];", arrayStart);
  if (arrayEnd < 0) throw new Error("Could not parse mockDestinations");

  const arraySource = source.slice(arrayStart, arrayEnd + 1);
  return vm.runInNewContext(`(${arraySource})`);
}

async function seed() {
  const client = new MongoClient(mongoUri);
  await client.connect();
  const db = client.db(mongoDb);
  const collection = db.collection("destinations");
  const destinations = readMockDestinations();

  await collection.deleteMany({});
  await collection.insertMany(destinations.map((destination) => ({
    ...destination,
    created_at: destination.created_at || new Date().toISOString(),
  })));

  console.log(`Seeded ${destinations.length} destinations into ${mongoDb}.destinations`);
  await client.close();
}

seed().catch((error) => {
  console.error("MongoDB seed failed:", error);
  process.exit(1);
});

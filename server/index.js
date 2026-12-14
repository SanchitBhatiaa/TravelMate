import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { MongoClient } from "mongodb";
import { randomUUID } from "node:crypto";

dotenv.config();

const app = express();
const port = Number(process.env.API_PORT || 3001);
const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017";
const mongoDb = process.env.MONGO_DB || "travelmate";
const allowedTables = new Set([
  "profiles",
  "destinations",
  "chat_conversations",
  "chat_messages",
  "bookings",
  "saved_trips",
]);

app.use(cors({ origin: true }));
app.use(express.json({ limit: "1mb" }));

const client = new MongoClient(mongoUri);
let db;

function table(req, res) {
  const name = req.params.table;
  if (!allowedTables.has(name)) {
    res.status(404).json({ error: `Unknown table: ${name}` });
    return null;
  }
  return db.collection(name);
}

function parseJson(value, fallback) {
  if (!value) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function output(doc) {
  if (!doc) return null;
  const { _id, ...rest } = doc;
  return { id: rest.id || _id, ...rest };
}

function ensureRecord(record) {
  const now = new Date().toISOString();
  return {
    id: record.id || randomUUID(),
    ...record,
    created_at: record.created_at || now,
    updated_at: record.updated_at || now,
  };
}

async function joinDestinations(records) {
  const ids = [...new Set(records.map((record) => record.destination_id).filter(Boolean))];
  if (!ids.length) return records;

  const destinations = await db.collection("destinations").find({ id: { $in: ids } }).toArray();
  const destinationById = new Map(destinations.map((destination) => [destination.id, output(destination)]));
  return records.map((record) => ({
    ...output(record),
    destinations: destinationById.get(record.destination_id) || null,
  }));
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, database: mongoDb });
});

app.get("/api/:table", async (req, res) => {
  const collection = table(req, res);
  if (!collection) return;

  try {
    const filters = parseJson(req.query.filters, {});
    const order = parseJson(req.query.order, null);
    const limit = Number(req.query.limit || 0);
    const countOnly = req.query.count === "true";
    const head = req.query.head === "true";

    if (countOnly || head) {
      const count = await collection.countDocuments(filters);
      return res.json({ data: null, count });
    }

    let cursor = collection.find(filters);
    if (order) cursor = cursor.sort(order);
    if (limit > 0) cursor = cursor.limit(limit);
    let records = await cursor.toArray();

    if (req.params.table === "saved_trips" && req.query.include === "destinations") {
      records = await joinDestinations(records);
    } else {
      records = records.map(output);
    }

    res.json({ data: records });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Database query failed" });
  }
});

app.post("/api/:table", async (req, res) => {
  const collection = table(req, res);
  if (!collection) return;

  try {
    const values = Array.isArray(req.body.values) ? req.body.values : [req.body.values];
    const records = values.filter(Boolean).map(ensureRecord);
    if (!records.length) {
      return res.status(400).json({ error: "No records provided" });
    }

    await collection.insertMany(records);
    res.status(201).json({ data: records.map(output) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Database insert failed" });
  }
});

app.patch("/api/:table", async (req, res) => {
  const collection = table(req, res);
  if (!collection) return;

  try {
    const filters = req.body.filters || {};
    const values = req.body.values || {};
    const result = await collection.updateMany(filters, {
      $set: { ...values, updated_at: new Date().toISOString() },
    });
    res.json({ data: null, count: result.modifiedCount });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Database update failed" });
  }
});

app.delete("/api/:table", async (req, res) => {
  const collection = table(req, res);
  if (!collection) return;

  try {
    const result = await collection.deleteMany(req.body.filters || {});
    res.json({ data: null, count: result.deletedCount });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Database delete failed" });
  }
});

async function start() {
  await client.connect();
  db = client.db(mongoDb);
  app.listen(port, "127.0.0.1", () => {
    console.log(`TravelMate MongoDB API listening at http://127.0.0.1:${port}`);
  });
}

start().catch((error) => {
  console.error("Unable to start MongoDB API:", error);
  process.exit(1);
});

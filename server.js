import express from "express";
import { MongoClient } from "mongodb";

const app = express();
app.use(express.json());

const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();

const db = client.db(process.env.MONGODB_DATABASE || "fastpilots");

app.post("/insert", async (req, res) => {
  const auth = req.headers.authorization || "";

  if (auth !== `Bearer ${process.env.MONGO_REST_API_KEY}`) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { collection, document } = req.body;

  if (!collection || !document) {
    return res.status(400).json({ error: "Missing data" });
  }

  const result = await db.collection(collection).insertOne({
    ...document,
    createdAt: new Date()
  });

  res.json({
    success: true,
    insertedId: result.insertedId
  });
});

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.listen(process.env.PORT || 3000);

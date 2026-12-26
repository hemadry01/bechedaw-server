import { MongoClient } from "mongodb";
import "dotenv/config";

const user = encodeURIComponent(process.env.DATABASE_USER ?? "");
const password = encodeURIComponent(process.env.DATABASE_PASSWORD ?? "");

if (!user || !password) {
  throw new Error("DATABASE_USER or DATABASE_PASSWORD is missing");
}

const uri = `mongodb+srv://${user}:${password}@cluster0.qmg5wu5.mongodb.net/?retryWrites=true&w=majority&serverSelectionTimeoutMS=10000`;

export const client = new MongoClient(uri);

export const db = client.db("bechedawDB");

let connectionPromise: Promise<MongoClient> | null = null;

export async function connectToMongoDB(): Promise<MongoClient> {
  if (!connectionPromise) {
    connectionPromise = client
      .connect()
      .then(async (connectedClient) => {
        await connectedClient.db("admin").command({ ping: 1 });
        console.log("Successfully connected to MongoDB!");
        return connectedClient;
      })
      .catch((error) => {
        connectionPromise = null;
        console.error("MongoDB connection failed:", error);
        throw error;
      });
  }

  return connectionPromise;
}

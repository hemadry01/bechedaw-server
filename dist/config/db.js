import { MongoClient } from "mongodb";
import 'dotenv/config';
const user = encodeURIComponent(process.env.DATABASE_USER ?? "");
const password = encodeURIComponent(process.env.DATABASE_PASSWORD ?? "");
export const client = new MongoClient(`mongodb+srv://${user}:${password}@cluster0.qmg5wu5.mongodb.net/?retryWrites=true&w=majority&serverSelectionTimeoutMS=10000`);
export async function connectToMongoDB(retries = 5, delayMs = 2000) {
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            await client.connect();
            await client.db("admin").command({ ping: 1 });
            console.log("You successfully connected to MongoDB!");
            return client;
        }
        catch (err) {
            console.error(`MongoDB connection attempt ${attempt}/${retries} failed:`, err instanceof Error ? err.message : err);
            if (attempt === retries)
                throw err;
            await new Promise((resolve) => setTimeout(resolve, delayMs * attempt));
        }
    }
    throw new Error("MongoDB connection failed");
}
export const db = client.db("bechedawDB");
// Call this only when your application terminates
export async function disconnectFromMongoDB() {
    await client.close();
}

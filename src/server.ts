import app from "./app.ts";
import { connectToMongoDB } from "./config/db.ts";

async function start() {
  await connectToMongoDB();
  app.listen(8000, () => {
    console.log("Server listening on port 8000");
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

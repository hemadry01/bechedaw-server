import app from "./app.js";
import { connectToMongoDB } from "./config/db.js";
const PORT = process.env.PORT || 8000;
async function start() {
    await connectToMongoDB();
    app.listen(PORT, () => {
        console.log("Server listening on port 8000");
    });
}
start().catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
});

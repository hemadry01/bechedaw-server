import app from "./app.js";
import { connectToMongoDB } from "./config/db.js";
const PORT = Number(process.env.PORT) || 8000;
async function start() {
    try {
        await connectToMongoDB();
        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server listening on port ${PORT}`);
        });
    }
    catch (err) {
        console.error("Failed to start server:", err);
        process.exit(1);
    }
}
start();

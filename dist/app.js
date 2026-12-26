import express from "express";
import router from "./routes/index.js";
import { toNodeHandler } from "better-auth/node";
import auth from "./config/auth.js";
const app = express();
app.all("/api/auth/*splat", toNodeHandler(auth));
app.use(express.json());
app.use((req, _res, next) => {
    const [path, ...query] = req.url.split("?");
    req.url = path.replace(/\/{2,}/g, "/") + (query.length ? "?" + query.join("?") : "");
    next();
});
app.use(express.urlencoded({ extended: true }));
app.use('/api/v1', router);
app.get("/", (req, res) => {
    res.send("Hello Bechedaw ");
});
export default app;

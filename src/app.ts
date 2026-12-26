import express, { type Express, type Request, type Response } from "express";

import router from "./routes/index.ts";
import { toNodeHandler } from "better-auth/node";
import auth from "./config/auth.ts";
import cors from "cors";
import { connectToMongoDB } from "./config/db.ts";

const app: Express = express();

function frontendOrigin(): string {
  const configured = (
    process.env.FRONTEND_URL ||
    process.env.CLIENT_URL ||
    "http://localhost:3000"
  )
    .trim()
    .split(/\s+/)[0];

  try {
    return new URL(configured).origin;
  } catch {
    return "http://localhost:3000";
  }
}

// CORS
app.use(
  cors({
    origin: frontendOrigin(),
    credentials: true,
  }),
);

// MongoDB connection - must run before Auth and API routes
app.use(async (_req, _res, next) => {
  try {
    await connectToMongoDB();
    next();
  } catch (error) {
    console.error("MongoDB connection error:", error);
    next(error);
  }
});

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// URL normalization
app.use((req, _res, next) => {
  const [path, ...query] = req.url.split("?");
  req.url =
    path.replace(/\/{2,}/g, "/") + (query.length ? "?" + query.join("?") : "");
  next();
});

// Better Auth
app.all("/api/auth/*splat", toNodeHandler(auth));

// API routes
app.use("/api/v1", router);

// Home route
app.get("/", (_req: Request, res: Response) => {
  res.send("Hello Bechedaw!");
});

// Error handler
app.use(
  (error: Error, _req: Request, res: Response, _next: express.NextFunction) => {
    console.error("Application error:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  },
);

export default app;

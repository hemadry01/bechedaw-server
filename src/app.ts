import express, { type Express, type Request, type Response } from "express";
import router from "./routes/index.ts";
import { toNodeHandler } from "better-auth/node";
import auth from "./config/auth.ts";
import cors from "cors";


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

app.use(express.json());
app.use(
  cors({
    origin: frontendOrigin(),
    credentials: true,
  }),
);

app.all("/api/auth/*splat", toNodeHandler(auth));
app.use((req, _res, next) => {
  const [path, ...query] = req.url.split("?");
  req.url = path.replace(/\/{2,}/g, "/") + (query.length ? "?" + query.join("?") : "");
  next();
});

app.use(express.urlencoded({ extended: true }));

app.use('/api/v1',router)


app.get("/", (req: Request, res: Response) => {
  res.send("Hello Bechedaw ");
});

export default app;

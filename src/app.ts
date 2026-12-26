import express, { type Express, type Request, type Response } from "express";
import router from "./routes/index.ts";



const app: Express = express();

app.use(express.json());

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

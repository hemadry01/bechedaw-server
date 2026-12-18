import express, { type Express, type Request, type Response } from "express";
import { availabilityRouter } from "./modules/availablity/availability.route.js";

const app: Express = express();

app.use('/availability',availabilityRouter)

app.get("/", (req: Request, res: Response) => {
  res.send("Hello Bechedaw ");
});

export default app;

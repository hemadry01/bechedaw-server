import { Router } from "express";
import { categoryRouter } from "../modules/category/category.route.ts";


const router = Router();

router.use("/categories", categoryRouter);

export default router;
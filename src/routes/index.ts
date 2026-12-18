import { Router } from "express";
import { categoryRouter } from "../modules/category/category.route.ts";
import { listingRouter } from "../modules/listing/listing.route.ts";



const router = Router();


router.use("/categories", categoryRouter);
router.use("/listings", listingRouter);

export default router;
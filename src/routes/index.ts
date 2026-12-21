import { Router } from "express";
import { categoryRouter } from "../modules/category/category.route.ts";
import { listingRouter } from "../modules/listing/listing.route.ts";
import { reviewRouter } from "../modules/review/review.route.ts";
import { sellerApplicationRouter } from "../modules/sellerApplication/sellerApplication.route.ts";
import { orderRouter } from "../modules/order/order.route.ts";



const router = Router();


router.use("/categories", categoryRouter);
router.use("/listings", listingRouter);
router.use("/review",reviewRouter);
router.use("/seller-application",sellerApplicationRouter);
router.use("/orders",orderRouter);

export default router;
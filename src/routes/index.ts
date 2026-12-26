import { Router } from "express";
import { categoryRouter } from "../modules/category/category.route.ts";
import { listingRouter } from "../modules/listing/listing.route.ts";
import { reviewRouter } from "../modules/review/review.route.ts";
import { sellerApplicationRouter } from "../modules/sellerApplication/sellerApplication.route.ts";
import { orderRouter } from "../modules/order/order.route.ts";
import { wishlistRouter } from "../modules/wishlist/wishlist.route.ts";
import { userRouter } from "../modules/user/user.route.ts";
import customerSupportRouter from "../modules/customerSupport/customerSupport.route.ts";
import { paymentRouter } from "../modules/payment/payment.route.ts";



const router = Router();


router.use("/categories", categoryRouter);
router.use("/listings", listingRouter);
router.use("/review",reviewRouter);
router.use("/seller-application",sellerApplicationRouter);
router.use("/orders",orderRouter);
router.use("/wishlist", wishlistRouter);
router.use("/users", userRouter);
router.use("/chats", customerSupportRouter);
router.use("/payments", paymentRouter);


export default router;
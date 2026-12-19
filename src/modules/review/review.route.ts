import { Router } from "express";
import reviewController from "./review.controller.ts";


export const reviewRouter = Router();

reviewRouter.get("/", reviewController.getAllReviewController);
reviewRouter.get("/listing/:listingId",reviewController.getReviewsByListingController);
reviewRouter.post("/", reviewController.createReviewController);
reviewRouter.get("/my-reviews", reviewController.getMyReviewsController);
reviewRouter.patch("/:id", reviewController.updateReviewController);
reviewRouter.delete("/:id", reviewController.deleteReviewController);



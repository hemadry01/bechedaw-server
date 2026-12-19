import { Router } from "express";
import reviewController from "./review.controller.ts";


export const reviewRouter = Router();

reviewRouter.get("/", reviewController.getAllReviewController);
reviewRouter.get("/listing/:listingId",reviewController.getReviewsByListingController);
reviewRouter.post("/", reviewController.createReviewController);



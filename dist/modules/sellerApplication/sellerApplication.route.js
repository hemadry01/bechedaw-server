import { Router } from "express";
import sellerApplicationController from "./sellerApplication.controller.js";
export const sellerApplicationRouter = Router();
sellerApplicationRouter.get("/", sellerApplicationController.getAllSellerApplicationsController);
sellerApplicationRouter.post('/', sellerApplicationController.createSellerApplicationController);
sellerApplicationRouter.get("/my-application", sellerApplicationController.getMySellerApplicationController);
sellerApplicationRouter.get("/:id", sellerApplicationController.getSellerApplicationByIdController);
sellerApplicationRouter.patch("/:id/status", sellerApplicationController.updateSellerApplicationStatusController);
sellerApplicationRouter.delete("/:id", sellerApplicationController.deleteSellerApplicationController);

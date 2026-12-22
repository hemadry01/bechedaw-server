import { Router } from "express";
import listingController from "./listing.controller.ts";

export const listingRouter = Router();

// Static paths must stay above "/:id", otherwise Express matches them as ids.
listingRouter.get("/", listingController.getAllListing);
listingRouter.post("/", listingController.createListingController);
listingRouter.get("/search", listingController.searchListingsController);
listingRouter.get("/filter", listingController.filterListingsController);
listingRouter.get("/my-listings", listingController.getMyListingsController);
listingRouter.get("/featured", listingController.getFeaturedListingsController);
listingRouter.get("/pending", listingController.getPendingListingsController);
listingRouter.get(
  "/category/:categoryId",
  listingController.getListingsByCategory
);

listingRouter.get("/:id", listingController.getSingleListingController);
listingRouter.post("/:id/view", listingController.incrementListingViewsController);
listingRouter.patch("/:id", listingController.updateListing);
listingRouter.delete("/:id", listingController.deleteListing);
listingRouter.patch("/:id/featured", listingController.toggleFeaturedListingController);
listingRouter.patch("/:id/status", listingController.updateListingStatusController);

import { Router } from "express";
import wishlistController from "./wishlist.controller.ts";

export const wishlistRouter = Router();

// Static paths must stay above "/:id", otherwise Express matches them as ids.
wishlistRouter.get("/", wishlistController.getAllWishlistController);
wishlistRouter.post("/", wishlistController.addToWishlistController);
wishlistRouter.post("/toggle", wishlistController.toggleWishlistController);
wishlistRouter.get("/my-wishlist", wishlistController.getMyWishlistController);
wishlistRouter.delete(
  "/my-wishlist",
  wishlistController.clearMyWishlistController
);
wishlistRouter.get(
  "/check/:listingId",
  wishlistController.checkWishlistController
);
wishlistRouter.delete(
  "/listing/:listingId",
  wishlistController.removeByListingController
);
wishlistRouter.delete("/:id", wishlistController.removeFromWishlistController);

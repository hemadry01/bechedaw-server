import type { Request, Response } from "express";
import wishlistService from "./wishlist.service.ts";
import createWishlistValidation from "./wishlist.validation.ts";

const getAllWishlistController = async (req: Request, res: Response) => {
  try {
    const result = await wishlistService.getAllWishlist();

    return res.status(200).json({
      success: true,
      message: "Wishlist retrieved successfully",
      data: result,
    });
  } catch (error: unknown) {
    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Something went wrong",
    });
  }
};

const getMyWishlistController = async (req: Request, res: Response) => {
  try {
    const userId = req.query.userId as string;

    const result = await wishlistService.getMyWishlist(userId);

    return res.status(200).json({
      success: true,
      message: "My wishlist retrieved successfully",
      count: result.length,
      data: result,
    });
  } catch (error: unknown) {
    return res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Something went wrong",
    });
  }
};

const addToWishlistController = async (req: Request, res: Response) => {
  try {
    const { listingId } = req.body;
    const userId = req.body.userId;

    createWishlistValidation({ listingId });

    const result = await wishlistService.addToWishlist(listingId, userId);

    return res.status(201).json({
      success: true,
      message: "Added to wishlist successfully",
      data: result,
    });
  } catch (error: unknown) {
    return res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Something went wrong",
    });
  }
};

const toggleWishlistController = async (req: Request, res: Response) => {
  try {
    const { listingId } = req.body;
    const userId = req.body.userId;

    createWishlistValidation({ listingId });

    const result = await wishlistService.toggleWishlist(listingId, userId);

    return res.status(200).json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error: unknown) {
    return res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Something went wrong",
    });
  }
};

const checkWishlistController = async (req: Request, res: Response) => {
  try {
    const listingId = req.params.listingId;
    const userId = req.query.userId as string;

    if (typeof listingId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid Listing ID",
      });
    }

    const result = await wishlistService.checkWishlist(listingId, userId);

    return res.status(200).json({
      success: true,
      message: "Wishlist status retrieved successfully",
      data: result,
    });
  } catch (error: unknown) {
    return res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Something went wrong",
    });
  }
};

const removeFromWishlistController = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid Wishlist ID",
      });
    }

    const result = await wishlistService.removeFromWishlist(id);

    return res.status(200).json({
      success: true,
      message: "Wishlist item removed successfully",
      data: result,
    });
  } catch (error: unknown) {
    return res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Something went wrong",
    });
  }
};

const removeByListingController = async (req: Request, res: Response) => {
  try {
    const listingId = req.params.listingId;
    const userId = (req.query.userId ?? req.body?.userId) as string;

    if (typeof listingId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid Listing ID",
      });
    }

    const result = await wishlistService.removeByListing(listingId, userId);

    return res.status(200).json({
      success: true,
      message: "Wishlist item removed successfully",
      data: result,
    });
  } catch (error: unknown) {
    return res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Something went wrong",
    });
  }
};

const clearMyWishlistController = async (req: Request, res: Response) => {
  try {
    const userId = req.query.userId as string;

    const result = await wishlistService.clearMyWishlist(userId);

    return res.status(200).json({
      success: true,
      message: "Wishlist cleared successfully",
      data: result,
    });
  } catch (error: unknown) {
    return res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Something went wrong",
    });
  }
};

export default {
  getAllWishlistController,
  getMyWishlistController,
  addToWishlistController,
  toggleWishlistController,
  checkWishlistController,
  removeFromWishlistController,
  removeByListingController,
  clearMyWishlistController,
};

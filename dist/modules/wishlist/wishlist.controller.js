import wishlistService from "./wishlist.service.js";
import createWishlistValidation from "./wishlist.validation.js";
const getAllWishlistController = async (req, res) => {
    try {
        const result = await wishlistService.getAllWishlist();
        return res.status(200).json({
            success: true,
            message: "Wishlist retrieved successfully",
            data: result,
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : "Something went wrong",
        });
    }
};
const getMyWishlistController = async (req, res) => {
    try {
        const userId = req.query.userId;
        const result = await wishlistService.getMyWishlist(userId);
        return res.status(200).json({
            success: true,
            message: "My wishlist retrieved successfully",
            count: result.length,
            data: result,
        });
    }
    catch (error) {
        return res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Something went wrong",
        });
    }
};
const addToWishlistController = async (req, res) => {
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
    }
    catch (error) {
        return res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Something went wrong",
        });
    }
};
const toggleWishlistController = async (req, res) => {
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
    }
    catch (error) {
        return res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Something went wrong",
        });
    }
};
const checkWishlistController = async (req, res) => {
    try {
        const listingId = req.params.listingId;
        const userId = req.query.userId;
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
    }
    catch (error) {
        return res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Something went wrong",
        });
    }
};
const removeFromWishlistController = async (req, res) => {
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
    }
    catch (error) {
        return res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Something went wrong",
        });
    }
};
const removeByListingController = async (req, res) => {
    try {
        const listingId = req.params.listingId;
        const userId = (req.query.userId ?? req.body?.userId);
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
    }
    catch (error) {
        return res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Something went wrong",
        });
    }
};
const clearMyWishlistController = async (req, res) => {
    try {
        const userId = req.query.userId;
        const result = await wishlistService.clearMyWishlist(userId);
        return res.status(200).json({
            success: true,
            message: "Wishlist cleared successfully",
            data: result,
        });
    }
    catch (error) {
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

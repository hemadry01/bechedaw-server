import listingService from "./listing.service.js";
import createListingValidation, { getListingsQueryValidation, } from "./listing.validation.js";
import { ObjectId } from "mongodb";
const getAllListing = async (req, res) => {
    let query;
    try {
        query = getListingsQueryValidation(req.query);
    }
    catch (error) {
        return res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Invalid query",
        });
    }
    try {
        const result = await listingService.loadAllListings(query);
        return res.status(200).json({
            success: true,
            message: "Listings retrieved successfully",
            data: result.data,
            meta: result.meta,
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve listings",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
const createListingController = async (req, res) => {
    try {
        createListingValidation(req.body);
        const sellerId = req.user?.id ??
            (typeof req.body?.sellerId === "string"
                ? req.body.sellerId.trim()
                : "");
        if (!sellerId || !ObjectId.isValid(sellerId)) {
            throw new Error("Seller ID is required");
        }
        const result = await listingService.creatingListingService(req.body, sellerId);
        res.status(201).json({
            success: true,
            message: "Listing created successfully",
            data: result,
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Failed to create listing",
        });
    }
};
const getSingleListingController = async (req, res) => {
    console.log("Single Listing Controller Called");
    console.log("Listing ID:", req.params.id);
    try {
        const { id } = req.params;
        if (typeof id !== "string" || !ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID",
            });
        }
        const result = await listingService.getSingleListing(id);
        res.status(200).json({
            success: true,
            message: "Listing retrieved successfully",
            data: result,
        });
    }
    catch (error) {
        console.log("Single Listing Error:", error);
        res.status(404).json({
            success: false,
            message: error.message,
        });
    }
};
const incrementListingViewsController = async (req, res) => {
    try {
        const { id } = req.params;
        if (typeof id !== "string" || !ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Listing ID",
            });
        }
        const result = await listingService.incrementListingViews(id);
        return res.status(200).json({
            success: true,
            message: "Listing view recorded successfully",
            data: result,
        });
    }
    catch (error) {
        const message = error instanceof Error ? error.message : "Failed to record listing view";
        return res.status(message === "Listing not found" ? 404 : 400).json({
            success: false,
            message,
        });
    }
};
const updateListing = async (req, res) => {
    try {
        const { id } = req.params;
        if (typeof id !== "string" || !ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID",
            });
        }
        const sellerId = req.user?.id ??
            (typeof req.body?.sellerId === "string"
                ? req.body.sellerId.trim()
                : typeof req.query?.sellerId === "string"
                    ? req.query.sellerId.trim()
                    : "");
        if (!sellerId || !ObjectId.isValid(sellerId)) {
            return res.status(400).json({
                success: false,
                message: "Seller ID is required",
            });
        }
        const result = await listingService.updateSingleList(id, req.body, sellerId);
        res.status(200).json({
            success: true,
            message: "Listing updated successfully",
            data: result,
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};
const deleteListing = async (req, res) => {
    try {
        const { id } = req.params;
        if (typeof id !== "string" || !ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID",
            });
        }
        const sellerId = req.user?.id ??
            (typeof req.query?.sellerId === "string"
                ? req.query.sellerId.trim()
                : typeof req.body?.sellerId === "string"
                    ? req.body.sellerId.trim()
                    : "");
        if (!sellerId || !ObjectId.isValid(sellerId)) {
            return res.status(400).json({
                success: false,
                message: "Seller ID is required",
            });
        }
        const result = await listingService.deleteListingService(id, sellerId);
        res.status(200).json({
            success: true,
            message: "Listing deleted successfully",
            data: result,
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};
const getListingsByCategory = async (req, res) => {
    try {
        const { categoryId } = req.params;
        if (typeof categoryId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid Category ID",
            });
        }
        const result = await listingService.getListingsByCategory(categoryId);
        res.status(200).json({
            success: true,
            message: "Category listings retrieved successfully",
            data: result,
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};
const getMyListingsController = async (req, res) => {
    try {
        //const sellerId = req.user.id;
        const sellerId = req.query.sellerId;
        if (typeof sellerId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Seller ID is required",
            });
        }
        const result = await listingService.getMyListings(sellerId);
        res.status(200).json({
            success: true,
            message: "My listings retrieved successfully",
            data: result,
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};
const searchListingsController = async (req, res) => {
    try {
        const keyword = req.query.keyword;
        if (typeof keyword !== "string" || !keyword.trim()) {
            return res.status(400).json({
                success: false,
                message: "Search keyword is required",
            });
        }
        const query = getListingsQueryValidation(req.query);
        const result = await listingService.searchListings(keyword, query);
        res.status(200).json({
            success: true,
            message: "Listings searched successfully",
            data: result.data,
            meta: result.meta,
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};
const filterListingsController = async (req, res) => {
    try {
        const { minPrice, maxPrice, condition, location } = req.query;
        const parsedMin = typeof minPrice === "string" ? Number(minPrice) : undefined;
        const parsedMax = typeof maxPrice === "string" ? Number(maxPrice) : undefined;
        if ((minPrice !== undefined &&
            (parsedMin === undefined || !Number.isFinite(parsedMin))) ||
            (maxPrice !== undefined &&
                (parsedMax === undefined || !Number.isFinite(parsedMax)))) {
            return res.status(400).json({
                success: false,
                message: "Invalid price value",
            });
        }
        if (condition !== undefined &&
            (typeof condition !== "string" || !["new", "used"].includes(condition))) {
            return res.status(400).json({
                success: false,
                message: "Invalid condition",
            });
        }
        if (location !== undefined && typeof location !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid location",
            });
        }
        const query = getListingsQueryValidation(req.query);
        const result = await listingService.filterListings(parsedMin, parsedMax, condition, location, query);
        return res.status(200).json({
            success: true,
            message: "Listings filtered successfully",
            data: result.data,
            meta: result.meta,
        });
    }
    catch (error) {
        return res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Failed to filter listings",
        });
    }
};
const getFeaturedListingsController = async (req, res) => {
    try {
        const result = await listingService.getFeaturedListings();
        res.status(200).json({
            success: true,
            message: "Featured listings retrieved successfully",
            data: result,
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : "Something went wrong",
        });
    }
};
const toggleFeaturedListingController = async (req, res) => {
    try {
        const id = req.params.id;
        if (typeof id !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid Listing ID",
            });
        }
        const result = await listingService.toggleFeaturedListing(id);
        return res.status(200).json({
            success: true,
            message: "Featured status updated successfully",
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
const getPendingListingsController = async (req, res) => {
    try {
        const result = await listingService.getPendingListings();
        return res.status(200).json({
            success: true,
            message: "Pending listings retrieved successfully",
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
const updateListingStatusController = async (req, res) => {
    try {
        const id = req.params.id;
        const { status } = req.body;
        if (typeof id !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid Listing ID",
            });
        }
        if (!["approved", "rejected", "sold"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid listing status",
            });
        }
        const result = await listingService.updateListingStatus(id, status);
        return res.status(200).json({
            success: true,
            message: "Listing status updated successfully",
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
    getAllListing,
    createListingController,
    getSingleListingController,
    incrementListingViewsController,
    updateListing,
    deleteListing,
    getListingsByCategory,
    getMyListingsController,
    searchListingsController,
    filterListingsController,
    getFeaturedListingsController,
    toggleFeaturedListingController,
    getPendingListingsController,
    updateListingStatusController,
};

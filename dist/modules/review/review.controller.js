import reviewService from "./review.service.js";
const getAllReviewController = async (req, res) => {
    try {
        const result = await reviewService.getAllReviews();
        return res.status(200).json({
            success: true,
            message: "Reviews retrieved successfully",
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
const getReviewsByListingController = async (req, res) => {
    try {
        const listingId = req.params.listingId;
        if (typeof listingId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid Listing ID",
            });
        }
        const result = await reviewService.getReviewsByListing(listingId);
        return res.status(200).json({
            success: true,
            message: "Reviews retrieved successfully",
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
const createReviewController = async (req, res) => {
    try {
        const { listingId, rating, comment } = req.body;
        const reviewerId = req.body.reviewerId;
        const result = await reviewService.createReview({ listingId, rating, comment }, reviewerId);
        return res.status(201).json({
            success: true,
            message: "Review created successfully",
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
const getMyReviewsController = async (req, res) => {
    try {
        const reviewerId = (req.query.reviewerId ?? req.body?.reviewerId);
        const result = await reviewService.getMyReviews(reviewerId);
        return res.status(200).json({
            success: true,
            message: "My reviews retrieved successfully",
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
const updateReviewController = async (req, res) => {
    try {
        const id = req.params.id;
        const { rating, comment, hidden } = req.body;
        if (typeof id !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid Review ID",
            });
        }
        if (hidden !== undefined && typeof hidden !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "Hidden must be a boolean",
            });
        }
        const result = await reviewService.updateReview(id, {
            rating,
            comment,
            hidden,
        });
        return res.status(200).json({
            success: true,
            message: "Review updated successfully",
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
const deleteReviewController = async (req, res) => {
    try {
        const id = req.params.id;
        if (typeof id !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid Review ID",
            });
        }
        const result = await reviewService.deleteReview(id);
        return res.status(200).json({
            success: true,
            message: "Review deleted successfully",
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
    getAllReviewController,
    getReviewsByListingController,
    createReviewController,
    getMyReviewsController,
    updateReviewController,
    deleteReviewController,
};

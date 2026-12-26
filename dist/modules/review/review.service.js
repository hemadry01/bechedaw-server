import { ObjectId } from "mongodb";
import { db } from "../../config/db.js";
import { reviewCollection } from "./review.model.js";
const userCollection = db.collection("user");
const FALLBACK_REVIEWER_NAME = "Bechedaw";
function displayName(name) {
    return name?.trim() || FALLBACK_REVIEWER_NAME;
}
/** Attaches each review's reviewer display name from the user collection. */
async function withReviewerNames(reviews) {
    const reviewerIds = [
        ...new Set(reviews.map((review) => String(review.reviewerId))),
    ];
    const names = new Map();
    if (reviewerIds.length > 0) {
        const users = await userCollection
            .find({ _id: { $in: reviewerIds.map((id) => new ObjectId(id)) } })
            .project({ name: 1 })
            .toArray();
        for (const user of users) {
            names.set(String(user._id), displayName(user.name));
        }
    }
    return reviews.map((review) => ({
        ...review,
        reviewerName: names.get(String(review.reviewerId)) ?? FALLBACK_REVIEWER_NAME,
    }));
}
const getAllReviews = async () => {
    const result = await reviewCollection.find().toArray();
    return withReviewerNames(result);
};
const getReviewsByListing = async (listingId) => {
    if (!ObjectId.isValid(listingId)) {
        throw new Error("Invalid Listing ID");
    }
    const result = await reviewCollection
        .find({ listingId: new ObjectId(listingId), hidden: { $ne: true } })
        .toArray();
    return withReviewerNames(result);
};
const createReview = async (payload, reviewerId) => {
    const newReview = {
        listingId: new ObjectId(payload.listingId),
        reviewerId: new ObjectId(reviewerId),
        rating: payload.rating,
        comment: payload.comment,
        hidden: false,
        createdAt: new Date(),
        updatedAt: new Date(),
    };
    const result = await reviewCollection.insertOne(newReview);
    const reviewer = await userCollection.findOne({ _id: newReview.reviewerId });
    return {
        _id: result.insertedId,
        ...newReview,
        reviewerName: displayName(reviewer?.name),
    };
};
const getMyReviews = async (reviewerId) => {
    if (!ObjectId.isValid(reviewerId)) {
        throw new Error("Invalid Reviewer ID");
    }
    const result = await reviewCollection
        .find({ reviewerId: new ObjectId(reviewerId) })
        .toArray();
    return withReviewerNames(result);
};
const updateReview = async (id, payload) => {
    if (!ObjectId.isValid(id)) {
        throw new Error("Invalid Review ID");
    }
    // Only set the fields that were provided; undefined keys could be
    // serialized by the driver and overwrite stored values.
    const changes = {};
    if (payload.rating !== undefined)
        changes.rating = payload.rating;
    if (payload.comment !== undefined)
        changes.comment = payload.comment;
    if (payload.hidden !== undefined)
        changes.hidden = payload.hidden;
    const result = await reviewCollection.updateOne({ _id: new ObjectId(id) }, {
        $set: {
            ...changes,
            updatedAt: new Date(),
        },
    });
    if (result.matchedCount === 0) {
        throw new Error("Review not found");
    }
    return { message: "Review updated successfully" };
};
const deleteReview = async (id) => {
    if (!ObjectId.isValid(id)) {
        throw new Error("Invalid Review ID");
    }
    const result = await reviewCollection.deleteOne({
        _id: new ObjectId(id),
    });
    if (result.deletedCount === 0) {
        throw new Error("Review not found");
    }
    return { message: "Review deleted successfully" };
};
export default {
    getAllReviews,
    getReviewsByListing,
    createReview,
    getMyReviews,
    updateReview,
    deleteReview,
};

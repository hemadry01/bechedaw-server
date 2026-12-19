import { ObjectId } from "mongodb";
import { reviewCollection, type Review } from "./review.model.ts"

const getAllReviews = async()=>{
    const result = await reviewCollection.find().toArray();
    return result;
}

const getReviewsByListing = async (listingId:string) => {

    if(!ObjectId.isValid(listingId)){
        throw new Error("Invalid Listing ID");
    }

    const result = await reviewCollection.find({listingId:new ObjectId(listingId)}).toArray();

    return result;
};

const createReview = async (
  payload: {
    listingId: string;
    rating: number;
    comment: string;
  },
  reviewerId:string
) => {

    const newReview:Review={
        listingId: new ObjectId(payload.listingId),
        reviewerId: new ObjectId(reviewerId),
        rating: payload.rating,
        comment: payload.comment,
        createdAt: new Date(),
        updatedAt: new Date(),
    }

    const result = await reviewCollection.insertOne(newReview);
    return {
      _id: result.insertedId,
      ...newReview,
    };
};

const getMyReviews = async (reviewerId: string) => {
  if (!ObjectId.isValid(reviewerId)) {
    throw new Error("Invalid Reviewer ID");
  }

  const result = await reviewCollection
    .find({ reviewerId: new ObjectId(reviewerId) })
    .toArray();

  return result;
};

const updateReview = async (
  id: string,
  payload: {
    rating?: number;
    comment?: string;
  },
) => {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid Review ID");
  }

  const result = await reviewCollection.updateOne(
    { _id: new ObjectId(id) },
    {
      $set: {
        ...payload,
        updatedAt: new Date(),
      },
    },
  );

  if (result.matchedCount === 0) {
    throw new Error("Review not found");
  }

  return { message: "Review updated successfully" };
};

const deleteReview = async (id: string) => {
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
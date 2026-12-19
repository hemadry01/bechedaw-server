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

export default{
    getAllReviews,
    getReviewsByListing,
    createReview
}
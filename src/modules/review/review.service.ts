import { ObjectId } from "mongodb";
import { reviewCollection } from "./review.model.ts"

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

export default{
    getAllReviews,
    getReviewsByListing
}
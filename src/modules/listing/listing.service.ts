import { ObjectId } from "mongodb";
import { listingCollection, type CreateListingPayload, type Listing } from "./listing.model.ts";



const loadAllListings = async():Promise<Listing[]>=>{
    const result = listingCollection.find();
    return result.toArray();
}

const creatingListingService = async (
    payload: CreateListingPayload,
    sellerId:string
) => {
    const listing = {
      ...payload,
      categoryId: new ObjectId(payload.categoryId),
      sellerId: new ObjectId(sellerId),
      status: "pending" as const,
      isFeatured: false,
      views: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await listingCollection.insertOne(listing);
    return{
        ...listing
    }
};

export default{
    loadAllListings,
    creatingListingService
}

//createListingValidation;
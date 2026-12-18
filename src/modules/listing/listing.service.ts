import { listingCollection, type Listing } from "./listing.model.ts";



const loadAllListings = async():Promise<Listing[]>=>{
    const result = listingCollection.find();
    return result.toArray()

}

export default{
    loadAllListings,
}
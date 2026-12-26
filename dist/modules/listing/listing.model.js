import { ObjectId } from "mongodb";
import { db } from "../../config/db.js";
export const listingCollection = db.collection("listings");

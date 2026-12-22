import type { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

export interface WishlistItem {
  _id?: ObjectId;
  userId: ObjectId;
  listingId: ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * One document per user/listing pair.
 * Recommended unique index (userId + listingId) so duplicates cannot race in:
 * db.collection("wishlists").createIndex({ userId: 1, listingId: 1 }, { unique: true })
 */
export const wishlistCollection = db.collection<WishlistItem>("wishlists");

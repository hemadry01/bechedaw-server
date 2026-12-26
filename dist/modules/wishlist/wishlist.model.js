import { db } from "../../config/db.js";
/**
 * One document per user/listing pair.
 * Recommended unique index (userId + listingId) so duplicates cannot race in:
 * db.collection("wishlists").createIndex({ userId: 1, listingId: 1 }, { unique: true })
 */
export const wishlistCollection = db.collection("wishlists");

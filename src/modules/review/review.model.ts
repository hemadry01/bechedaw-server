import type { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";


export interface Review {
  _id?: ObjectId;
  listingId: ObjectId;
  reviewerId: ObjectId;
  rating: number;
  comment: string;
  /** Hidden reviews stay stored but are not shown on listing pages. */
  hidden?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const reviewCollection = db.collection<Review>("review");
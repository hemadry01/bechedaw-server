import { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

export interface Listing {
  _id?: ObjectId;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: ObjectId;
  condition: "new" | "used";
  location: string;
  sellerId: ObjectId;
  status: "pending" | "approved" | "rejected" | "sold" | "active";
  isFeatured: boolean;
  views: number;
  createdAt: Date;
  updatedAt: Date;
}

export type CreateListingPayload = Omit<
  Listing,
  | "_id"
  | "sellerId"
  | "status"
  | "isFeatured"
  | "views"
  | "createdAt"
  | "updatedAt"
> & {
  categoryId: string;
};

export const listingCollection =db.collection<Listing>("listings");
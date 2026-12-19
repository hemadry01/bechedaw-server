import type { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";


export interface SellerApplication {
  _id?: ObjectId;
  userId: ObjectId;
  shopName: string;
  phone: string;
  address: string;
  description: string;
  status: "pending" | "approved" | "rejected";
  createdAt: Date;
  updatedAt: Date;
}

export const sallerApplicationCollection = db.collection<SellerApplication>("sellerApplications");
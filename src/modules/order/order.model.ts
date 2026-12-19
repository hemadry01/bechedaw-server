import type { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";


export interface Order {
  _id?: ObjectId;
  listingId: ObjectId;
  buyerId: ObjectId;
  sellerId: ObjectId;
  quantity: number;
  totalPrice: number;
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
  createdAt: Date;
  updatedAt: Date;
}

export const orderCollection = db.collection<Order>("orders");
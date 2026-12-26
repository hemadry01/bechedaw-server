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
  paymentStatus?: "unpaid" | "pending" | "paid" | "failed" | "cancelled";
  paymentMethod?: string | null;
  transactionId?: string | null;
  paymentValId?: string | null;
  paymentGateway?: string | null;
  paymentSessionKey?: string | null;
  paymentReturnTo?: string | null;
  paymentInitiatedAt?: string | null;
  paymentUpdatedAt?: string | null;
  paidAt?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export const orderCollection = db.collection<Order>("orders");

import { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

export interface Payment {
  _id?: ObjectId;
  orderId: ObjectId;
  buyerId: ObjectId;
  sellerId: ObjectId;
  amount: number;
  transactionId: string;
  bankTransactionId?: string;
  paymentMethod: "sslcommerz";
  status: "pending" | "completed" | "failed" | "cancelled";
  returnTo?: string;
  gatewayResponse?: Record<string, unknown>;
  failureReason?: string;
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export const paymentCollection = db.collection<Payment>("payments");

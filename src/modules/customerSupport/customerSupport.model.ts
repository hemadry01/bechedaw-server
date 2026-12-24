import type { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";


export interface CustomerSupport {
  _id?: ObjectId;
  userId?: ObjectId;
  sessionId?: string;
  messages: {
    role: "user" | "assistant";
    content: string;
    createdAt: Date;
  }[];
  status: "active" | "closed";
  createdAt: Date;
  updatedAt: Date;
}

export const customersupportCollection = db.collection<CustomerSupport>("customerSupports");
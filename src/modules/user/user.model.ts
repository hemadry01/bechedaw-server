import type { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

/**
 * Profile view of the `user` collection managed by better-auth.
 * Auth-owned fields such as email and emailVerified are read-only here.
 */
export interface User {
  _id?: ObjectId;
  name: string;
  email: string;
  emailVerified?: boolean;
  image?: string;
  phone?: string;
  address?: string;
  bio?: string;
  role?: "buyer" | "seller" | "admin" | "BUY" | "SELL" | "ADMIN";
  sellerStatus?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

/** Fields a user is allowed to change on their own profile. */
export type UpdateProfilePayload = Partial<
  Pick<User, "name" | "image" | "phone" | "address" | "bio">
>;

export const userCollection = db.collection<User>("user");

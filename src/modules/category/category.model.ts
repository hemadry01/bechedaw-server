import { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

export interface Category {
  _id?: string;
  name: string;
  description: string;
  image: string;
  isActive: boolean;
  createdAt: string;
}

export const categoryCollection = db.collection<Category>('categorys')

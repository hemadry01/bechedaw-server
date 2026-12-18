import { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

export interface Category {
  name: string;
  description: string;
  image: string;
  isActive: boolean;
}

export const categoryCollection = db.collection<Category>('categorys')

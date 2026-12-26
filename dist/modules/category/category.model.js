import { ObjectId } from "mongodb";
import { db } from "../../config/db.js";
export const categoryCollection = db.collection('categorys');

import type { Request, Response } from "express";
import { categoryCollection, type Category } from "./category.model.ts";


const loadAllCategory = async():Promise<Category[]>=>{
    
    const cursor =categoryCollection.find();
    return cursor.toArray();
}

const createCategory = async (payload: Category): Promise<Category> => {

    const result = await categoryCollection.insertOne(payload);
  
    return {
      ...payload,
    };
};

export default {
  loadAllCategory,
  createCategory,
};


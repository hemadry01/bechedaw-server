import type { Request, Response } from "express";
import { categoryCollection, type Category } from "./category.model.ts";
import categoryController from "./category.controller.ts";
import { ObjectId } from "mongodb";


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

const updateCategory = async(
  id:string,
  payload:Partial<Category>
)=>{
  const result = await categoryCollection.updateOne(
    {_id:new ObjectId},
    {$set:payload}
  );
  return result;
}

export default {
  loadAllCategory,
  createCategory,
  updateCategory
};


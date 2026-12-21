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

const singleCategory = async(id:string)=>{
  const result = await categoryCollection.findOne({
    _id:new ObjectId(id),
  });
  return result;
}

const updateCategory = async(
  id:string,
  payload:Partial<Category>
)=>{
  const result = await categoryCollection.updateOne(
    {_id:new ObjectId(id)},
    {$set:payload}
  );
  return result;
}

const deleteCategory = async(id:string)=>{
  const result = await categoryCollection.deleteOne({
    _id:new ObjectId(id),
  })
  return result;
}

const updateCategoryStatus = async(id:string,isActive:boolean)=>{
  const result = await categoryCollection.updateOne(
    {_id:new ObjectId(id)},
    {$set:{isActive}}
  );
  return result;
}

export default {
  loadAllCategory,
  createCategory,
  singleCategory,
  updateCategory,
  deleteCategory,
  updateCategoryStatus
};


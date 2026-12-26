import type { Request, Response } from "express";
import { categoryCollection, type Category } from "./category.model.ts";
import categoryController from "./category.controller.ts";
import { ObjectId } from "mongodb";
import type { ParsedCategoriesQuery } from "./category.validation.ts";


const loadAllCategory = async (query: ParsedCategoriesQuery) => {
    const [data, total] = await Promise.all([
      categoryCollection
        .find()
        .sort({ _id: 1 })
        .skip(query.skip)
        .limit(query.limit)
        .toArray(),
      categoryCollection.countDocuments(),
    ]);

    const totalPages = Math.ceil(total / query.limit);

    return {
      data,
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages,
        hasNextPage: query.page < totalPages,
        hasPrevPage: query.page > 1,
      },
    };
};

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


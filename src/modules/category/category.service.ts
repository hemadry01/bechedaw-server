import type { Request, Response } from "express";
import { categoryCollection, type Category } from "./category.model.ts";


const loadAllCategory = async():Promise<Category[]>=>{
    
    const cursor =categoryCollection.find();
    return cursor.toArray();
}

export default {
    loadAllCategory
}


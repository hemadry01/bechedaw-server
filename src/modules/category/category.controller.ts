import type { Request, Response } from "express";
import categoryService from "./category.service.ts";


 const getAllCategorys = async(req:Request,res:Response)=>{
    
    const category = await categoryService.loadAllCategory();
    res.send({data:category})
}

export default {
    getAllCategorys
}
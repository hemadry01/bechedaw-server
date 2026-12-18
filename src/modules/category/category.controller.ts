import type { Request, Response } from "express";
import categoryService from "./category.service.ts";


 const getAllCategorys = async(req:Request,res:Response)=>{
    
    const category = await categoryService.loadAllCategory();
    res.send({data:category})
}

const createCategory = async(req:Request,res:Response)=>{
    console.log("CREATE CATEGORY FUNCTION CALLED");
    try {

        console.log("POST BODY:", req.body);

        const result = await categoryService.createCategory(req.body);
        res.status(201).json({
          success: true,
          message: "Category created successfully",
          data: result,
        });
        
    } catch (error) {
        
        res.status(500).json({
          success: false,
          message: "Failed to create category",
        });
    }

}

const updateCategory = async(req:Request,res:Response)=>{
    try {
        const { id } = req.params;
        if (typeof id !== "string") {
            res.status(400).json({ 
                success: false,
                message: "Invalid category ID" });
            return;
        }

        const result = await categoryService.updateCategory(
            id,
            req.body
        );

        res.status(200).json({
          success: true,
          message: "Category updated successfully",
          data: result,
        });
        
    } catch (error) {
        console.error("Update Category Error:", error);

        res.status(500).json({
          success: false,
          message: "Failed to update category",
        });
    }
}

export default {
    getAllCategorys,
    createCategory,
    updateCategory
}
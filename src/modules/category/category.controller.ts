import type { Request, Response } from "express";
import categoryService from "./category.service.ts";
import { getCategoriesQueryValidation } from "./category.validation.ts";
import { ObjectId } from "mongodb";


 const getAllCategorys = async(req:Request,res:Response)=>{
    let query;

    try {
      query = getCategoriesQueryValidation(req.query);
    } catch (error: unknown) {
      return res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : "Invalid query",
      });
    }

    try {
      const result = await categoryService.loadAllCategory(query);

      return res.status(200).json({
        success: true,
        message: "Categories retrieved successfully",
        data: result.data,
        meta: result.meta,
      });
    } catch (error: unknown) {
      return res.status(500).json({
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to retrieve categories",
      });
    }
}

const createCategory = async(req:Request,res:Response)=>{
    try {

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

const singleCategory = async(req:Request,res:Response)=>{
  try {
      const { id } = req.params;

      if (typeof id !== "string" || !ObjectId.isValid(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category ID",
        });
      }
      const result = await categoryService.singleCategory(id);

      if (!result) {
        return res.status(404).json({
          success: false,
          message: "Category not found",
        });
      }

      res.status(200).json({
        success: true,
        message: "Category retrieved successfully",
        data: result,
      });
    
  } catch (error) {
    
    console.error("Get Single Category Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve category",
    });
  }
}

const deleteCategory = async(req:Request,res:Response)=>{
    try {
        const { id } = req.params;

         if (typeof id !== "string" || !ObjectId.isValid(id)) {
           return res.status(400).json({
             success: false,
             message: "Invalid category ID",
           });
         }

         const result = await categoryService.deleteCategory(id);
         if (result.deletedCount === 0) {
           return res.status(404).json({
             success: false,
             message: "Category not found",
           });
         }

          res.status(200).json({
            success: true,
            message: "Category deleted successfully",
          });

    } catch (error) {
        console.error("Delete Category Error:", error);

        res.status(500).json({
          success: false,
          message: "Failed to delete category",
        });
    }
}

const updateCategoryStatus = async(req:Request,res:Response)=>{
    try {

        const {id} = req.params;
        const { isActive }=req.body;

         if (typeof isActive !== "boolean") {
           return res.status(400).json({
             success: false,
             message: "isActive must be true or false",
           });
         }

         if (typeof id !== "string") {
           res.status(400).json({
             success: false,
             message: "Invalid category ID",
           });
           return;
         }

          const result = await categoryService.updateCategoryStatus(
            id,
            isActive,
          );

          if (result.matchedCount === 0) {
            return res.status(404).json({
              success: false,
              message: "Category not found",
            });
          }

          res.status(200).json({
            success: true,
            message: `Category ${isActive ? "activated" : "deactivated"} successfully`,
          });
        
    } catch (error) {
        
        res.status(500).json({
          success: false,
          message: "Something went wrong",
        });
    }
}



export default {
  getAllCategorys,
  createCategory,
  singleCategory,
  updateCategory,
  deleteCategory,
  updateCategoryStatus,
};
import { Router } from "express";
import categoryController from "./category.controller.js";
export const categoryRouter = Router();
categoryRouter.get('/', categoryController.getAllCategorys);
categoryRouter.post('/', categoryController.createCategory);
categoryRouter.get("/:id", categoryController.singleCategory);
categoryRouter.patch("/:id", categoryController.updateCategory);
categoryRouter.delete("/:id", categoryController.deleteCategory);
categoryRouter.patch("/:id/status", categoryController.updateCategoryStatus);

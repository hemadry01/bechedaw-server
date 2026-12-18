import { Router } from "express";
import categoryController from "./category.controller.ts";

export const categoryRouter = Router();

categoryRouter.get('/',categoryController.getAllCategorys)
categoryRouter.post('/',categoryController.createCategory);
categoryRouter.patch("/:id",categoryController.updateCategory);
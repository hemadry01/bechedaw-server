import { Router } from "express";
import userController from "./user.controller.ts";

export const userRouter = Router();

userRouter.get("/", userController.getAllUsersController);
userRouter.get("/:id", userController.getProfileController);
userRouter.patch("/:id", userController.updateProfileController);

import type { Request, Response } from "express";
import userService from "./user.service.ts";
import updateProfileValidation, {
  getUsersQueryValidation,
} from "./user.validation.ts";

const getAllUsersController = async (req: Request, res: Response) => {
  let query;

  try {
    query = getUsersQueryValidation(req.query);
  } catch (error: unknown) {
    return res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Invalid query",
    });
  }

  try {
    const result = await userService.getAllUsers(query);

    return res.status(200).json({
      success: true,
      message: "Users retrieved successfully",
      data: result.data,
      meta: result.meta,
    });
  } catch (error: unknown) {
    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Something went wrong",
    });
  }
};

const getProfileController = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid User ID",
      });
    }

    const result = await userService.getProfile(id);

    return res.status(200).json({
      success: true,
      message: "Profile retrieved successfully",
      data: result,
    });
  } catch (error: unknown) {
    return res.status(404).json({
      success: false,
      message: error instanceof Error ? error.message : "Something went wrong",
    });
  }
};

const updateProfileController = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid User ID",
      });
    }

    updateProfileValidation(req.body);

    const result = await userService.updateProfile(id, req.body);

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: result,
    });
  } catch (error: unknown) {
    return res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Something went wrong",
    });
  }
};

export default {
  getAllUsersController,
  getProfileController,
  updateProfileController,
};

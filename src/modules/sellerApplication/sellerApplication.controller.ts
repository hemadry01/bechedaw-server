import type { Request, Response } from "express";
import sellerApplicationService from "./sellerApplication.service.ts";

const getAllSellerApplicationsController = async (
  req: Request,
  res: Response,
) => {
  try {
    const result = await sellerApplicationService.getAllSellerApplications();

    res.status(200).json({
      success: true,
      message: "Seller applications retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const createSellerApplicationController = async (
  req: Request,
  res: Response,
) => {
  try {
    const result = await sellerApplicationService.createSellerApplicatio(
      req.body,
      req.body.userId,
    );

    res.status(201).json({
      success: true,
      message: "Seller application submitted successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const getMySellerApplicationController = async (
  req: Request,
  res: Response,
) => {
  try {
    const result = await sellerApplicationService.getMySellerApplication(
      req.query.userId as string,
    );

    res.status(200).json({
      success: true,
      message: "Your seller application retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const getSellerApplicationByIdController = async (
  req: Request,
  res: Response,
) => {
  try {
    const result = await sellerApplicationService.getSellerApplicationById(
      req.params.id as string,
    );

    res.status(200).json({
      success: true,
      message: "Seller application retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const updateSellerApplicationStatusController = async (
  req: Request,
  res: Response,
) => {
  try {
    const { status } = req.body;

    if (status !== "approved" && status !== "rejected") {
      throw new Error("Status must be approved or rejected");
    }

    const result = await sellerApplicationService.updateSellerApplicationStatus(
      req.params.id as string,
      status,
    );

    res.status(200).json({
      success: true,
      message: "Seller application status updated successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const deleteSellerApplicationController = async (
  req: Request,
  res: Response,
) => {
  try {
    const result = await sellerApplicationService.deleteSellerApplication(
      req.params.id as string,
    );

    res.status(200).json({
      success: true,
      message: "Seller application deleted successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export default {
  getAllSellerApplicationsController,
  createSellerApplicationController,
  getMySellerApplicationController,
  getSellerApplicationByIdController,
  updateSellerApplicationStatusController,
  deleteSellerApplicationController
};

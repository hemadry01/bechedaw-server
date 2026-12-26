import type { Request, Response } from "express";
import type { RequestWithUser } from "../../types/express.ts";
import orderService from "./order.service.ts";


const getAllOrderController = async(req:Request,res:Response)=>{
    try {
        const result = await orderService.getAllOrder();

        res.status(200).json({
          success: true,
          message: "Orders retrieved successfully",
          data: result,
        });

    } catch (error) {
        res.status(500).json({
          success: false,
          message: "Failed to retrieve orders",
          error: error instanceof Error ? error.message : "Unknown error",
        });
    }
}

const createOrderController = async (req: RequestWithUser, res: Response) => {
  try {
    const buyerId =
      req.user?.id ??
      (typeof req.body?.buyerId === "string" ? req.body.buyerId.trim() : "");
    const result = await orderService.createOrder(req.body, buyerId);

    res.status(201).json({
      success: true,
      message: "Order created successfully",
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to create order",
    });
  }
};
const getMyOrdersController = async (req: RequestWithUser, res: Response) => {
  try {
    const buyerId =
      req.user?.id ??
      (typeof req.query?.buyerId === "string" ? req.query.buyerId.trim() : "");
    const result = await orderService.getMyOrders(buyerId);

    res.status(200).json({
      success: true,
      message: "Your orders retrieved successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve your orders",
    });
  }
};
const getSellerOrdersController = async (req: RequestWithUser, res: Response) => {
  try {
    const sellerId =
      req.user?.id ??
      (typeof req.query?.sellerId === "string"
        ? req.query.sellerId.trim()
        : "");
    const result = await orderService.getSellerOrders(
      sellerId
    );

    res.status(200).json({
      success: true,
      message: "Seller orders retrieved successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve seller orders",
    });
  }
};
const getSingleOrderController = async (req: RequestWithUser, res: Response) => {
  try {
    const orderId = req.params.id as string;
    const sellerId =
      req.user?.id ??
      (typeof req.query?.sellerId === "string"
        ? req.query.sellerId.trim()
        : undefined);

    const result = await orderService.getSingleOrder(orderId, sellerId);

    res.status(200).json({
      success: true,
      message: "Order retrieved successfully",
      data: result,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to retrieve order",
    });
  }
};
const updateOrderStatusController = async (req: RequestWithUser, res: Response) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "pending",
      "confirmed",
      "shipped",
      "delivered",
      "cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      throw new Error("Invalid Order Status");
    }

    const sellerId =
      req.user?.id ??
      (typeof req.query?.sellerId === "string"
        ? req.query.sellerId.trim()
        : undefined);

    const result = await orderService.updateOrderStatus(
      req.params.id as string,
      status,
      sellerId
    );

    res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to update order status",
    });
  }
};
const cancelOrderController = async (req: RequestWithUser, res: Response) => {
  try {
    const buyerId =
      req.user?.id ??
      (typeof req.query?.buyerId === "string"
        ? req.query.buyerId.trim()
        : typeof req.body?.buyerId === "string"
          ? req.body.buyerId.trim()
          : undefined);
    const result = await orderService.cancelOrder(
      req.params.id as string,
      buyerId,
    );

    res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to cancel order",
    });
  }
};

export default {
  getAllOrderController,
  createOrderController,
  getMyOrdersController,
  getSellerOrdersController,
  getSingleOrderController,
  updateOrderStatusController,
  cancelOrderController,
};
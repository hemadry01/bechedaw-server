import { Router } from "express";
import orderController from "./order.controller.ts";


export const orderRouter = Router();

orderRouter.get("/",orderController.getAllOrderController);
orderRouter.post("/", orderController.createOrderController);
orderRouter.get("/my-orders", orderController.getMyOrdersController);
orderRouter.get("/seller-orders", orderController.getSellerOrdersController);
orderRouter.get("/:id", orderController.getSingleOrderController);
orderRouter.patch("/:id/status", orderController.updateOrderStatusController);
orderRouter.delete("/:id", orderController.cancelOrderController);
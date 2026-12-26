import { Router } from "express";
import paymentController from "./payment.controller.ts";

export const paymentRouter = Router();

paymentRouter.post("/initiate", paymentController.createPaymentController);
paymentRouter.post("/success", paymentController.paymentSuccessController);
paymentRouter.post("/fail", paymentController.paymentFailController);
paymentRouter.post("/cancel", paymentController.paymentCancelController);
paymentRouter.post("/ipn", paymentController.paymentIpnController);
paymentRouter.get("/all", paymentController.getAllPaymentsController);
paymentRouter.get("/my-payments", paymentController.getMyPaymentsController);


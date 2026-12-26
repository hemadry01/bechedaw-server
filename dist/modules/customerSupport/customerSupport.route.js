import { Router } from "express";
import customerSupportController from "./customerSupport.controller.js";
const customerSupportRouter = Router();
customerSupportRouter.post("/", customerSupportController.sendMessageController);
export default customerSupportRouter;

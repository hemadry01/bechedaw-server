import { Router } from "express";
import customerSupportController from "./customerSupport.controller.ts";

const customerSupportRouter = Router();

customerSupportRouter.post("/",customerSupportController.sendMessageController);

export default customerSupportRouter;
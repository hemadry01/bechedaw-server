import type { Request, Response } from "express";
import type { RequestWithUser } from "../../types/express.ts";
import {
  PaymentError,
  cancelPayment,
  completePayment,
  createPayment,
  failPayment,
  findPaymentByTransactionId,
  getAllPayments,
  getMyPayments,
  safeReturnTo,
} from "./payment.service.ts";

type CallbackResult = "success" | "failed" | "cancelled";

function requestBody(req: Request): Record<string, unknown> {
  return req.body && typeof req.body === "object" && !Array.isArray(req.body)
    ? (req.body as Record<string, unknown>)
    : {};
}

function firstString(value: unknown): string {
  if (Array.isArray(value)) return firstString(value[0]);
  return typeof value === "string" ? value.trim() : "";
}

function wantsJson(req: Request): boolean {
  if (firstString(req.query?.format) === "json") return true;

  const contentType = firstString(req.headers["content-type"]).toLowerCase();

  if (contentType.includes("application/json")) return true;

  const accept = firstString(req.headers.accept).toLowerCase();

  return accept.includes("application/json") && !accept.includes("text/html");
}

function frontendOrigin(): string {
  const configured = (
    process.env.FRONTEND_URL ||
    process.env.CLIENT_URL ||
    "http://localhost:3000"
  )
    .trim()
    .split(/\s+/)[0];

  try {
    return new URL(configured).origin;
  } catch {
    return "http://localhost:3000";
  }
}

function redirectPayment(
  res: Response,
  returnTo: string | null | undefined,
  result: CallbackResult,
) {
  const target = new URL(safeReturnTo(returnTo), `${frontendOrigin()}/`);
  target.searchParams.set("payment", result);
  return res.redirect(303, target.toString());
}

function callbackResponse(
  res: Response,
  options: {
    json: boolean;
    returnTo?: string | null;
    result: CallbackResult;
    status: number;
    success: boolean;
    message: string;
    data?: unknown;
  },
) {
  if (options.json) {
    return res.status(options.status).json({
      success: options.success,
      message: options.message,
      ...(options.data !== undefined ? { data: options.data } : {}),
    });
  }

  return redirectPayment(res, options.returnTo, options.result);
}

function errorStatus(error: unknown, fallback = 500): number {
  return error instanceof PaymentError ? error.statusCode : fallback;
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

const createPaymentController = async (req: Request, res: Response) => {
  try {
    const body = requestBody(req);
    const rawAmount = body.amount;
    const amount =
      rawAmount === undefined || rawAmount === null || rawAmount === ""
        ? undefined
        : Number(rawAmount);

    const result = await createPayment({
      orderId: firstString(body.orderId),
      buyerId: firstString(body.buyerId),
      amount,
      customerName: firstString(body.customerName),
      customerEmail: firstString(body.customerEmail),
      customerPhone: firstString(body.customerPhone),
      customerAddress: firstString(body.customerAddress),
      productName: firstString(body.productName),
      returnTo: firstString(body.returnTo) || undefined,
    });

    return res.status(200).json({
      success: true,
      message: "Payment session created successfully",
      data: result,
    });
  } catch (error) {
    return res.status(errorStatus(error)).json({
      success: false,
      message: errorMessage(error, "Payment initialization failed"),
    });
  }
};

const paymentSuccessController = async (req: Request, res: Response) => {
  const body = requestBody(req);
  const json = wantsJson(req);
  const valId = firstString(body.val_id);
  const tranId = firstString(body.tran_id);
  let returnTo: string | undefined;

  try {
    if (tranId) {
      const existing = await findPaymentByTransactionId(tranId);
      returnTo = existing?.returnTo;
    }

    if (!valId) {
      throw new PaymentError("Validation ID missing", 400);
    }

    const result = await completePayment(valId, tranId);
    returnTo = result.payment.returnTo;

    return callbackResponse(res, {
      json,
      returnTo,
      result: "success",
      status: 200,
      success: true,
      message: result.alreadyCompleted
        ? "Payment already completed"
        : "Payment and order completed successfully",
      data: {
        transactionId: result.payment.transactionId,
        orderId: String(result.payment.orderId),
        status: "completed",
      },
    });
  } catch (error) {
    return callbackResponse(res, {
      json,
      returnTo,
      result: "failed",
      status: errorStatus(error),
      success: false,
      message: errorMessage(error, "Payment verification failed"),
    });
  }
};

const paymentFailController = async (req: Request, res: Response) => {
  const body = requestBody(req);
  const json = wantsJson(req);
  const tranId = firstString(body.tran_id);
  let returnTo: string | undefined;

  try {
    if (!tranId) {
      throw new PaymentError("Transaction ID missing", 400);
    }

    const result = await failPayment(tranId, body);
    returnTo = result.payment?.returnTo;

    return callbackResponse(res, {
      json,
      returnTo,
      result: "failed",
      status: 200,
      success: true,
      message: "Payment failed",
      data: result.payment
        ? {
            transactionId: result.payment.transactionId,
            orderId: String(result.payment.orderId),
            status: "failed",
          }
        : undefined,
    });
  } catch (error) {
    return callbackResponse(res, {
      json,
      returnTo,
      result: "failed",
      status: errorStatus(error),
      success: false,
      message: errorMessage(error, "Failed to update payment"),
    });
  }
};

const paymentCancelController = async (req: Request, res: Response) => {
  const body = requestBody(req);
  const json = wantsJson(req);
  const tranId = firstString(body.tran_id);
  let returnTo: string | undefined;

  try {
    if (!tranId) {
      throw new PaymentError("Transaction ID missing", 400);
    }

    const result = await cancelPayment(tranId, body);
    returnTo = result.payment?.returnTo;

    return callbackResponse(res, {
      json,
      returnTo,
      result: "cancelled",
      status: 200,
      success: true,
      message: "Payment cancelled",
      data: result.payment
        ? {
            transactionId: result.payment.transactionId,
            orderId: String(result.payment.orderId),
            status: "cancelled",
          }
        : undefined,
    });
  } catch (error) {
    return callbackResponse(res, {
      json,
      returnTo,
      result: "cancelled",
      status: errorStatus(error),
      success: false,
      message: errorMessage(error, "Failed to cancel payment"),
    });
  }
};

const paymentIpnController = async (req: Request, res: Response) => {
  const body = requestBody(req);
  const valId = firstString(body.val_id);
  const tranId = firstString(body.tran_id);

  try {
    if (!valId) {
      throw new PaymentError("Validation ID missing", 400);
    }

    const result = await completePayment(valId, tranId);

    return res.status(200).json({
      success: true,
      message: result.alreadyCompleted
        ? "Payment already verified"
        : "IPN payment and order verified successfully",
      data: {
        transactionId: result.payment.transactionId,
        orderId: String(result.payment.orderId),
        status: "completed",
      },
    });
  } catch (error) {
    return res.status(errorStatus(error)).json({
      success: false,
      message: errorMessage(error, "IPN verification failed"),
    });
  }
};

const getAllPaymentsController = async (_req: Request, res: Response) => {
  try {
    const payments = await getAllPayments();

    return res.status(200).json({
      success: true,
      message: "Payment transactions retrieved successfully",
      data: payments,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve payment transactions",
    });
  }
};

const getMyPaymentsController = async (req: RequestWithUser, res: Response) => {
  try {
    const sellerId =
      req.user?.id ||
      firstString(req.query?.sellerId) ||
      firstString(req.body?.sellerId);

    if (!sellerId) {
      throw new PaymentError("Seller ID is required.", 400);
    }

    const payments = await getMyPayments(sellerId);

    return res.status(200).json({
      success: true,
      message: "Your payments retrieved successfully",
      data: payments,
    });
  } catch (error) {
    return res.status(errorStatus(error)).json({
      success: false,
      message: errorMessage(error, "Failed to retrieve payments"),
    });
  }
};

export default {
  createPaymentController,
  paymentSuccessController,
  paymentFailController,
  paymentCancelController,
  paymentIpnController,
  getAllPaymentsController,
  getMyPaymentsController,
};

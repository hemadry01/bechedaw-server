import { randomUUID } from "crypto";
import { ObjectId } from "mongodb";
import { paymentCollection, type Payment } from "./payment.model.ts";
import { orderCollection } from "../order/order.model.ts";
import sslcommerz from "../../config/sslcommerz.ts";

export const DEFAULT_RETURN_TO = "/dashboard/orders";

export class PaymentError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "PaymentError";
    this.statusCode = statusCode;
  }
}

export interface CreatePaymentPayload {
  orderId: string;
  buyerId: string;
  amount?: number;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  customerAddress?: string;
  productName?: string;
  returnTo?: string;
}

type SslValidation = {
  status?: string;
  tran_id?: string;
  amount?: string | number;
  bank_tran_id?: string;
  card_type?: string;
  card_brand?: string;
  bank_name?: string;
  [key: string]: unknown;
};

type SslInitResponse = {
  GatewayPageURL?: string;
  [key: string]: unknown;
};

function cleanText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/** Only local dashboard paths are accepted, so the gateway cannot redirect off-site. */
export function safeReturnTo(value: unknown): string {
  if (typeof value !== "string") return DEFAULT_RETURN_TO;

  const trimmed = value.trim();

  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\")
  ) {
    return DEFAULT_RETURN_TO;
  }

  return trimmed;
}

export async function findPaymentByTransactionId(
  transactionId: string
): Promise<(Payment & { _id: ObjectId }) | null> {
  if (!transactionId) return null;

  return paymentCollection.findOne({ transactionId });
}

async function markOrderPaid(
  payment: Payment & { _id: ObjectId },
  validation: SslValidation,
  valId: string,
  paidAt: Date
): Promise<void> {
  const paymentMethod =
    cleanText(validation.card_type) ||
    cleanText(validation.card_brand) ||
    cleanText(validation.bank_name) ||
    "SSLCommerz";
  const now = new Date();

  await orderCollection.updateOne(
    { _id: payment.orderId },
    {
      $set: {
        paymentStatus: "paid",
        paymentMethod,
        transactionId: payment.transactionId,
        paymentValId: valId,
        paymentGateway: "sslcommerz",
        paidAt: paidAt.toISOString(),
        updatedAt: now,
      },
    }
  );

  await orderCollection.updateOne(
    { _id: payment.orderId, status: "pending" },
    {
      $set: {
        status: "confirmed",
        updatedAt: now,
      },
    }
  );
}

export const createPayment = async (payload: CreatePaymentPayload) => {
  const orderId = cleanText(payload.orderId);
  const buyerId = cleanText(payload.buyerId);

  if (!ObjectId.isValid(orderId) || !ObjectId.isValid(buyerId)) {
    throw new PaymentError("A valid order and buyer are required.");
  }

  const order = await orderCollection.findOne({
    _id: new ObjectId(orderId),
  });

  if (!order) {
    throw new PaymentError("Order not found.", 404);
  }

  if (order.buyerId.toString() !== buyerId) {
    throw new PaymentError("You can only pay for your own orders.", 403);
  }

  if (order.paymentStatus === "paid") {
    throw new PaymentError("This order is already paid.", 409);
  }

  if (order.status === "cancelled") {
    throw new PaymentError("This order was cancelled.", 400);
  }

  const orderTotal = Number(order.totalPrice);

  if (!Number.isFinite(orderTotal) || orderTotal < 0) {
    throw new PaymentError("This order has an invalid total.", 400);
  }

  if (payload.amount !== undefined) {
    const requestedAmount = Number(payload.amount);

    if (
      !Number.isFinite(requestedAmount) ||
      Math.abs(requestedAmount - orderTotal) > 0.01
    ) {
      throw new PaymentError("Payment amount does not match the order total.", 400);
    }
  }

  const amount = orderTotal;
  const backendUrl = process.env.BASE_URL?.trim().replace(/\/+$/, "");

  if (!backendUrl) {
    throw new PaymentError("BASE_URL is missing.", 500);
  }

  const transactionId = `TXN-${randomUUID()}`;
  const now = new Date();
  const productName = cleanText(payload.productName) || "Bechedaw order";
  const customerName = cleanText(payload.customerName) || "Customer";
  const customerEmail = cleanText(payload.customerEmail);
  const customerPhone = cleanText(payload.customerPhone) || "01700000000";
  const customerAddress = cleanText(payload.customerAddress) || "N/A";
  const returnTo = safeReturnTo(payload.returnTo);

  const paymentData = {
    total_amount: amount,
    currency: "BDT",
    tran_id: transactionId,

    success_url: `${backendUrl}/api/v1/payments/success`,
    fail_url: `${backendUrl}/api/v1/payments/fail`,
    cancel_url: `${backendUrl}/api/v1/payments/cancel`,
    ipn_url: `${backendUrl}/api/v1/payments/ipn`,

    shipping_method: "NO",
    product_name: productName,
    product_category: "Marketplace",
    product_profile: "general",

    cus_name: customerName,
    cus_email: customerEmail,
    cus_add1: customerAddress,
    cus_city: "Dhaka",
    cus_state: "Dhaka",
    cus_postcode: "1000",
    cus_country: "Bangladesh",
    cus_phone: customerPhone,
    cus_fax: customerPhone,

    ship_name: customerName,
    ship_add1: customerAddress,
    ship_city: "Dhaka",
    ship_state: "Dhaka",
    ship_postcode: "1000",
    ship_country: "Bangladesh",
  };

  const payment: Payment = {
    orderId: new ObjectId(orderId),
    buyerId: new ObjectId(buyerId),
    sellerId: order.sellerId,
    amount,
    transactionId,
    paymentMethod: "sslcommerz",
    status: "pending",
    returnTo,
    createdAt: now,
    updatedAt: now,
  };

  const insertResult = await paymentCollection.insertOne(payment);
  const paymentId = insertResult.insertedId;

  let response: SslInitResponse | null;

  try {
    response = (await sslcommerz.init(paymentData)) as SslInitResponse | null;
  } catch (error) {
    await paymentCollection.updateOne(
      { _id: paymentId },
      {
        $set: {
          status: "failed",
          failureReason:
            error instanceof Error ? error.message : "Payment gateway request failed",
          updatedAt: new Date(),
        },
      }
    );

    throw new PaymentError("Failed to create payment session.", 502);
  }

  if (!response?.GatewayPageURL) {
    await paymentCollection.updateOne(
      { _id: paymentId },
      {
        $set: {
          status: "failed",
          failureReason: "Payment gateway did not return a checkout URL.",
          updatedAt: new Date(),
        },
      }
    );

    throw new PaymentError("Failed to create payment session.", 502);
  }

  return {
    transactionId,
    paymentUrl: response.GatewayPageURL,
  };
};

/**
 * Validates a SSLCommerz payment with the gateway and marks both the payment
 * record and the order as paid. Safe to call multiple times (redirect + IPN).
 */
export async function completePayment(
  valId: string,
  tranId?: string
): Promise<{ payment: Payment & { _id: ObjectId }; alreadyCompleted: boolean }> {
  const cleanedValId = cleanText(valId);

  if (!cleanedValId) {
    throw new PaymentError("Validation ID missing", 400);
  }

  const validation = (await sslcommerz.validate({
    val_id: cleanedValId,
  })) as SslValidation | null;

  const status = String(validation?.status ?? "").toUpperCase();

  if (!validation || (status !== "VALID" && status !== "VALIDATED")) {
    throw new PaymentError("Payment verification failed", 400);
  }

  const validatedTranId = cleanText(validation.tran_id);

  if (!validatedTranId) {
    throw new PaymentError("Transaction ID missing from validation", 400);
  }

  if (tranId && cleanText(tranId) !== validatedTranId) {
    throw new PaymentError("Transaction ID mismatch", 400);
  }

  const payment = await findPaymentByTransactionId(validatedTranId);

  if (!payment) {
    throw new PaymentError("Payment not found", 404);
  }

  const validatedAmount = Number(validation.amount);

  if (
    !Number.isFinite(validatedAmount) ||
    Math.abs(Number(payment.amount) - validatedAmount) > 0.01
  ) {
    throw new PaymentError("Payment information mismatch", 400);
  }

  const now = new Date();
  const bankTransactionId = cleanText(validation.bank_tran_id) || undefined;
  let updatedPayment: Payment & { _id: ObjectId } = payment;
  let alreadyCompleted = payment.status === "completed";

  if (!alreadyCompleted) {
    const updateResult = await paymentCollection.updateOne(
      {
        _id: payment._id,
        status: { $ne: "completed" },
      },
      {
        $set: {
          status: "completed",
          bankTransactionId,
          gatewayResponse: validation as Record<string, unknown>,
          paidAt: now,
          updatedAt: now,
        },
      }
    );

    if (updateResult.modifiedCount === 0) {
      const fresh = await paymentCollection.findOne({ _id: payment._id });

      if (!fresh || fresh.status !== "completed") {
        throw new PaymentError("Payment status could not be updated", 409);
      }

      updatedPayment = fresh;
      alreadyCompleted = true;
    } else {
      updatedPayment = {
        ...payment,
        status: "completed",
        bankTransactionId,
        gatewayResponse: validation as Record<string, unknown>,
        paidAt: now,
        updatedAt: now,
      };
    }
  }

  await markOrderPaid(
    updatedPayment,
    validation,
    cleanedValId,
    updatedPayment.paidAt ?? now
  );

  return { payment: updatedPayment, alreadyCompleted };
}

async function markPaymentFailedState(
  tranId: string,
  nextStatus: "failed" | "cancelled",
  gatewayResponse?: Record<string, unknown>
): Promise<{ payment: (Payment & { _id: ObjectId }) | null }> {
  const cleanedTranId = cleanText(tranId);

  if (!cleanedTranId) {
    throw new PaymentError("Transaction ID missing", 400);
  }

  const payment = await findPaymentByTransactionId(cleanedTranId);

  if (!payment) {
    return { payment: null };
  }

  const now = new Date();

  await paymentCollection.updateOne(
    { _id: payment._id, status: "pending" },
    {
      $set: {
        status: nextStatus,
        gatewayResponse,
        updatedAt: now,
      },
    }
  );

  await orderCollection.updateOne(
    {
      _id: payment.orderId,
      buyerId: payment.buyerId,
      paymentStatus: { $ne: "paid" },
    },
    {
      $set: {
        paymentStatus: nextStatus,
        updatedAt: now,
      },
    }
  );

  return { payment };
}

export async function failPayment(
  tranId: string,
  gatewayResponse?: Record<string, unknown>
): Promise<{ payment: (Payment & { _id: ObjectId }) | null }> {
  return markPaymentFailedState(tranId, "failed", gatewayResponse);
}

export async function cancelPayment(
  tranId: string,
  gatewayResponse?: Record<string, unknown>
): Promise<{ payment: (Payment & { _id: ObjectId }) | null }> {
  return markPaymentFailedState(tranId, "cancelled", gatewayResponse);
}

export const getAllPayments = async (): Promise<Payment[]> => {
  return paymentCollection
    .find({})
    .sort({ createdAt: -1 })
    .toArray();
};

export const getMyPayments = async (sellerId: string): Promise<Payment[]> => {
  if (!ObjectId.isValid(sellerId)) {
    throw new PaymentError("Invalid seller ID.", 400);
  }

  const sellerObjectId = new ObjectId(sellerId);
  const sellerOrders = await orderCollection
    .find({ sellerId: sellerObjectId }, { projection: { _id: 1 } })
    .toArray();
  const orderIds = sellerOrders.map((order) => order._id);

  const filter =
    orderIds.length > 0
      ? {
          $or: [
            { sellerId: sellerObjectId },
            { orderId: { $in: orderIds } },
          ],
        }
      : { sellerId: sellerObjectId };

  return paymentCollection
    .find(filter)
    .sort({ createdAt: -1 })
    .toArray();
};

export default {
  createPayment,
  getAllPayments,
  getMyPayments,
};

import type { Order } from "./order.model.ts";

export type CreateOrderPayload = Omit<
  Order,
  | "_id"
  | "buyerId"
  | "sellerId"
  | "totalPrice"
  | "status"
  | "createdAt"
  | "updatedAt"
> & {
  listingId: string;
};

const createOrderValidation = (payload: CreateOrderPayload) => {
  if (!payload.listingId) {
    throw new Error("Listing ID is required");
  }

  if (typeof payload.quantity !== "number" || payload.quantity < 1) {
    throw new Error("Quantity must be at least 1");
  }

  return true;
};

export default createOrderValidation;
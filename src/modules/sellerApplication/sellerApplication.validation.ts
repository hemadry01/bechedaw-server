import type { SellerApplication } from "./sellerApplication.model.ts";

export type CreateSellerApplicationPayload = Omit<
  SellerApplication,
  "_id" | "userId" | "status" | "createdAt" | "updatedAt"
>;

const createSellerApplicationValidation = (
  payload: CreateSellerApplicationPayload,
) => {
  if (!payload.shopName?.trim()) {
    throw new Error("Shop name is required");
  }

  if (!payload.phone?.trim()) {
    throw new Error("Phone number is required");
  }

  if (!payload.address?.trim()) {
    throw new Error("Address is required");
  }

  if (!payload.description?.trim()) {
    throw new Error("Description is required");
  }

  return true;
};

export default createSellerApplicationValidation;

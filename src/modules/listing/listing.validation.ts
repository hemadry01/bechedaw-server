import { ObjectId } from "mongodb";
import type { Listing } from "./listing.model.ts";

const createListingValidation = (payload:Listing) => {
  if (!payload.title || typeof payload.title !== "string") {
    throw new Error("Title is required");
  }

  if (payload.title.length < 3) {
    throw new Error("Title must be at least 3 characters");
  }

  if (!payload.description || typeof payload.description !== "string") {
    throw new Error("Description is required");
  }

  if (typeof payload.price !== "number" || payload.price <= 0) {
    throw new Error("Price must be a positive number");
  }

  if (!Array.isArray(payload.images) || payload.images.length === 0) {
    throw new Error("At least one image is required");
  }

  if (!ObjectId.isValid(payload.categoryId)) {
    throw new Error("Invalid category ID");
  }

  if (!["new", "used"].includes(payload.condition)) {
    throw new Error("Condition must be new or used");
  }

  if (!payload.location || typeof payload.location !== "string") {
    throw new Error("Location is required");
  }

  return true;
};

export default createListingValidation;
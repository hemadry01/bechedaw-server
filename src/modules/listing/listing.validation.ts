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

export const LISTING_SORTABLE_FIELDS = [
  "createdAt",
  "updatedAt",
  "price",
  "title",
  "views",
] as const;

export type ListingSortField = (typeof LISTING_SORTABLE_FIELDS)[number];

export type ParsedListingsQuery = {
  page: number;
  limit: number;
  sort: ListingSortField;
  order: "asc" | "desc";
  skip: number;
};

const parsePositiveInt = (value: unknown, field: string) => {
  if (value === undefined || value === "") {
    return undefined;
  }

  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new Error(`${field} must be a positive integer`);
  }

  return parsed;
};

/** Parses and validates ?page=&limit=&sort=&order= for listing list endpoints. */
export const getListingsQueryValidation = (query: {
  page?: unknown;
  limit?: unknown;
  sort?: unknown;
  order?: unknown;
}): ParsedListingsQuery => {
  const page = parsePositiveInt(query.page, "Page") ?? 1;
  const limit = parsePositiveInt(query.limit, "Limit") ?? 10;

  if (limit > 100) {
    throw new Error("Limit cannot exceed 100");
  }

  const sort = (query.sort ?? "createdAt") as ListingSortField;

  if (!LISTING_SORTABLE_FIELDS.includes(sort)) {
    throw new Error(`Sort must be one of: ${LISTING_SORTABLE_FIELDS.join(", ")}`);
  }

  const order = query.order ?? "desc";

  if (order !== "asc" && order !== "desc") {
    throw new Error("Order must be asc or desc");
  }

  return {
    page,
    limit,
    sort,
    order,
    skip: (page - 1) * limit,
  };
};

export default createListingValidation;
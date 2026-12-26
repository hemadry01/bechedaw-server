import type { UpdateProfilePayload } from "./user.model.ts";

export const PROFILE_UPDATE_FIELDS = [
  "name",
  "image",
  "phone",
  "address",
  "bio",
] as const;

export type ProfileUpdateField = (typeof PROFILE_UPDATE_FIELDS)[number];

const updateProfileValidation = (payload: UpdateProfilePayload) => {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new Error("Profile payload is required");
  }

  const keys = Object.keys(payload);

  if (keys.length === 0) {
    throw new Error("Nothing to update");
  }

  const invalidFields = keys.filter(
    (key) => !PROFILE_UPDATE_FIELDS.includes(key as ProfileUpdateField),
  );

  if (invalidFields.length > 0) {
    throw new Error(`Cannot update field(s): ${invalidFields.join(", ")}`);
  }

  if (payload.name !== undefined) {
    if (typeof payload.name !== "string" || payload.name.trim().length === 0) {
      throw new Error("Name must be a non-empty string");
    }
  }

  for (const field of ["image", "phone", "address", "bio"] as const) {
    if (payload[field] !== undefined && typeof payload[field] !== "string") {
      throw new Error(`${field} must be a string`);
    }
  }

  return true;
};

export const USER_SORTABLE_FIELDS = [
  "createdAt",
  "updatedAt",
  "name",
  "email",
  "role",
] as const;

export type UserSortField = (typeof USER_SORTABLE_FIELDS)[number];

export type UserRoleFilter = "ALL" | "BUY" | "SELL" | "ADMIN";

export type ParsedUsersQuery = {
  page: number;
  limit: number;
  sort: UserSortField;
  order: "asc" | "desc";
  skip: number;
  search: string;
  role: UserRoleFilter;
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

/** Parses and validates ?page=&limit=&sort=&order=&search=&role= for the users list API. */
export const getUsersQueryValidation = (query: {
  page?: unknown;
  limit?: unknown;
  sort?: unknown;
  order?: unknown;
  search?: unknown;
  role?: unknown;
}): ParsedUsersQuery => {
  const page = parsePositiveInt(query.page, "Page") ?? 1;
  const limit = parsePositiveInt(query.limit, "Limit") ?? 10;

  if (limit > 100) {
    throw new Error("Limit cannot exceed 100");
  }

  const sort = (query.sort ?? "createdAt") as UserSortField;

  if (!USER_SORTABLE_FIELDS.includes(sort)) {
    throw new Error(`Sort must be one of: ${USER_SORTABLE_FIELDS.join(", ")}`);
  }

  const order = query.order ?? "desc";

  if (order !== "asc" && order !== "desc") {
    throw new Error("Order must be asc or desc");
  }

  const search =
    typeof query.search === "string" ? query.search.trim().slice(0, 100) : "";

  const rawRole =
    typeof query.role === "string" ? query.role.trim().toUpperCase() : "";
  let role: UserRoleFilter = "ALL";

  if (rawRole === "BUY" || rawRole === "BUYER") {
    role = "BUY";
  } else if (rawRole === "SELL" || rawRole === "SELLER") {
    role = "SELL";
  } else if (rawRole === "ADMIN") {
    role = "ADMIN";
  } else if (rawRole && rawRole !== "ALL") {
    throw new Error("Role must be one of: BUY, SELL, ADMIN");
  }

  return {
    page,
    limit,
    sort,
    order,
    skip: (page - 1) * limit,
    search,
    role,
  };
};

export default updateProfileValidation;

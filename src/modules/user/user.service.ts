import { ObjectId, type Filter, type Sort } from "mongodb";
import {
  userCollection,
  type UpdateProfilePayload,
  type User,
} from "./user.model.ts";
import type { ParsedUsersQuery } from "./user.validation.ts";

/** Only public profile fields are ever returned to the client. */
const PROFILE_PROJECTION = {
  name: 1,
  email: 1,
  image: 1,
  phone: 1,
  address: 1,
  bio: 1,
  role: 1,
  sellerStatus: 1,
  createdAt: 1,
  updatedAt: 1,
} as const;

const getAllUsers = async (query: ParsedUsersQuery) => {
  const sort: Sort = { [query.sort]: query.order === "asc" ? 1 : -1 };
  const filter: Filter<User> = {};

  if (query.search) {
    const escaped = query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = new RegExp(escaped, "i");

    filter.$or = [
      { name: pattern },
      { email: pattern },
      { phone: pattern },
    ];
  }

  if (query.role === "BUY") {
    filter.role = { $regex: /^(buy|buyer)$/i };
  } else if (query.role === "SELL") {
    filter.role = { $regex: /^(sell|seller)$/i };
  } else if (query.role === "ADMIN") {
    filter.role = { $regex: /^admin$/i };
  }

  const [data, total] = await Promise.all([
    userCollection
      .find(filter, { projection: PROFILE_PROJECTION })
      .sort(sort)
      .skip(query.skip)
      .limit(query.limit)
      .toArray(),
    userCollection.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(total / query.limit);

  return {
    data,
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages,
      hasNextPage: query.page < totalPages,
      hasPrevPage: query.page > 1,
      sort: query.sort,
      order: query.order,
      search: query.search,
      role: query.role,
    },
  };
};

const getProfile = async (id: string) => {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid User ID");
  }

  const user = await userCollection.findOne(
    { _id: new ObjectId(id) },
    { projection: PROFILE_PROJECTION },
  );

  if (!user) {
    throw new Error("User not found");
  }

  return user;
};

const updateProfile = async (id: string, payload: UpdateProfilePayload) => {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid User ID");
  }

  // Only set the fields that were provided; undefined keys could be
  // serialized by the driver and overwrite stored values.
  const changes: UpdateProfilePayload = {};

  if (payload.name !== undefined) changes.name = payload.name.trim();
  if (payload.image !== undefined) changes.image = payload.image;
  if (payload.phone !== undefined) changes.phone = payload.phone;
  if (payload.address !== undefined) changes.address = payload.address;
  if (payload.bio !== undefined) changes.bio = payload.bio;

  if (Object.keys(changes).length === 0) {
    throw new Error("Nothing to update");
  }

  const updated = await userCollection.findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: { ...changes, updatedAt: new Date() } },
    { returnDocument: "after", projection: PROFILE_PROJECTION },
  );

  if (!updated) {
    throw new Error("User not found");
  }

  return updated;
};



export default {
  getAllUsers,
  getProfile,
  updateProfile,
};

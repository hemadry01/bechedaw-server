import { ObjectId, type Sort } from "mongodb";
import {
  userCollection,
  type UpdateProfilePayload,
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
  createdAt: 1,
  updatedAt: 1,
} as const;

const getAllUsers = async (query: ParsedUsersQuery) => {
  const sort: Sort = { [query.sort]: query.order === "asc" ? 1 : -1 };

  const [data, total] = await Promise.all([
    userCollection
      .find({}, { projection: PROFILE_PROJECTION })
      .sort(sort)
      .skip(query.skip)
      .limit(query.limit)
      .toArray(),
    userCollection.countDocuments(),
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

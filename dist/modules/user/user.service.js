import { ObjectId } from "mongodb";
import { userCollection, } from "./user.model.js";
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
};
const getAllUsers = async (query) => {
    const sort = { [query.sort]: query.order === "asc" ? 1 : -1 };
    const filter = {};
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
    }
    else if (query.role === "SELL") {
        filter.role = { $regex: /^(sell|seller)$/i };
    }
    else if (query.role === "ADMIN") {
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
const getProfile = async (id) => {
    if (!ObjectId.isValid(id)) {
        throw new Error("Invalid User ID");
    }
    const user = await userCollection.findOne({ _id: new ObjectId(id) }, { projection: PROFILE_PROJECTION });
    if (!user) {
        throw new Error("User not found");
    }
    return user;
};
const updateProfile = async (id, payload) => {
    if (!ObjectId.isValid(id)) {
        throw new Error("Invalid User ID");
    }
    // Only set the fields that were provided; undefined keys could be
    // serialized by the driver and overwrite stored values.
    const changes = {};
    if (payload.name !== undefined)
        changes.name = payload.name.trim();
    if (payload.image !== undefined)
        changes.image = payload.image;
    if (payload.phone !== undefined)
        changes.phone = payload.phone;
    if (payload.address !== undefined)
        changes.address = payload.address;
    if (payload.bio !== undefined)
        changes.bio = payload.bio;
    if (Object.keys(changes).length === 0) {
        throw new Error("Nothing to update");
    }
    const updated = await userCollection.findOneAndUpdate({ _id: new ObjectId(id) }, { $set: { ...changes, updatedAt: new Date() } }, { returnDocument: "after", projection: PROFILE_PROJECTION });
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

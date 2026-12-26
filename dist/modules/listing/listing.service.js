import { ObjectId } from "mongodb";
import { listingCollection } from "./listing.model.js";
/**
 * Shared pagination/sorting for every listing list endpoint.
 * Returns one page of documents plus a `meta` block for the client.
 */
const paginateListings = async (filter, query) => {
    const sort = { [query.sort]: query.order === "asc" ? 1 : -1 };
    const [data, total] = await Promise.all([
        listingCollection
            .find(filter)
            .sort(sort)
            .skip(query.skip)
            .limit(query.limit)
            .toArray(),
        listingCollection.countDocuments(filter),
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
const loadAllListings = async (query) => paginateListings({}, query);
const creatingListingService = async (payload, sellerId) => {
    const listing = {
        ...payload,
        categoryId: new ObjectId(payload.categoryId),
        sellerId: new ObjectId(sellerId),
        status: "pending",
        isFeatured: false,
        views: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
    };
    const result = await listingCollection.insertOne(listing);
    return {
        _id: result.insertedId,
        ...listing
    };
};
const getSingleListing = async (id) => {
    if (!ObjectId.isValid(id)) {
        throw new Error("Invalid Listing ID");
    }
    const result = await listingCollection.findOne({
        _id: new ObjectId(id),
    });
    if (!result) {
        throw new Error("Listing not found");
    }
    return result;
};
/**
 * Atomically increments a listing's view counter.
 * Returns the updated count so the caller can display it.
 */
const incrementListingViews = async (id) => {
    if (!ObjectId.isValid(id)) {
        throw new Error("Invalid Listing ID");
    }
    const listing = await listingCollection.findOneAndUpdate({ _id: new ObjectId(id) }, { $inc: { views: 1 } }, { returnDocument: "after", projection: { views: 1 } });
    if (!listing) {
        throw new Error("Listing not found");
    }
    return { views: listing.views ?? 0 };
};
const updateSingleList = async (id, payload, sellerId) => {
    if (!ObjectId.isValid(id) || !ObjectId.isValid(sellerId)) {
        throw new Error("Invalid Listing ID or Seller ID");
    }
    const updateData = {
        ...payload,
        updatedAt: new Date(),
    };
    if (payload.categoryId) {
        updateData.categoryId = new ObjectId(payload.categoryId);
    }
    const result = await listingCollection.updateOne({
        _id: new ObjectId(id),
        sellerId: new ObjectId(sellerId),
    }, { $set: updateData });
    if (result.matchedCount === 0) {
        throw new Error("Listing not found");
    }
    return result;
};
const deleteListingService = async (id, sellerId) => {
    if (!ObjectId.isValid(id) || !ObjectId.isValid(sellerId)) {
        throw new Error("Invalid Listing ID or Seller ID");
    }
    const result = await listingCollection.deleteOne({
        _id: new ObjectId(id),
        sellerId: new ObjectId(sellerId),
    });
    if (result.deletedCount === 0) {
        throw new Error("Listing not found");
    }
    return result;
};
const getListingsByCategory = async (categoryId) => {
    if (!ObjectId.isValid(categoryId)) {
        throw new Error("Invalid Category ID");
    }
    const result = await listingCollection
        .find({
        categoryId: new ObjectId(categoryId),
    })
        .toArray();
    return result;
};
const getMyListings = async (sellerId) => {
    if (!ObjectId.isValid(sellerId)) {
        throw new Error("Invalid Seller ID");
    }
    const result = await listingCollection
        .find({
        sellerId: new ObjectId(sellerId),
    })
        .toArray();
    return result;
};
const searchListings = async (keyword, query) => paginateListings({
    $or: [
        { title: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } },
    ],
}, query);
const filterListings = async (minPrice, maxPrice, condition, location, query) => {
    const filter = {};
    if (minPrice !== undefined || maxPrice !== undefined) {
        filter.price = {};
        if (minPrice !== undefined) {
            filter.price.$gte = minPrice;
        }
        if (maxPrice !== undefined) {
            filter.price.$lte = maxPrice;
        }
    }
    if (condition) {
        filter.condition = condition;
    }
    if (location) {
        filter.location = { $regex: location, $options: "i" };
    }
    return paginateListings(filter, query);
};
const getFeaturedListings = async () => {
    const result = await listingCollection
        .find({
        isFeatured: true,
        status: "approved",
    })
        .toArray();
    return result;
};
const toggleFeaturedListing = async (id) => {
    if (!ObjectId.isValid(id)) {
        throw new Error("Invalid Listing ID");
    }
    const listing = await listingCollection.findOne({
        _id: new ObjectId(id),
    });
    if (!listing) {
        throw new Error("Listing not found");
    }
    if (listing.status !== "approved") {
        throw new Error("Only approved listings can be featured");
    }
    const newFeaturedStatus = !listing.isFeatured;
    await listingCollection.updateOne({ _id: new ObjectId(id) }, {
        $set: {
            isFeatured: newFeaturedStatus,
            updatedAt: new Date(),
        },
    });
    return {
        isFeatured: newFeaturedStatus,
    };
};
const getPendingListings = async () => {
    const result = await listingCollection.find({ status: "pending" }).toArray();
    return result;
};
const updateListingStatus = async (id, status) => {
    if (!ObjectId.isValid(id)) {
        throw new Error("Invalid Listing ID");
    }
    const result = await listingCollection.updateOne({ _id: new ObjectId(id) }, {
        $set: {
            status,
            updatedAt: new Date(),
        },
    });
    if (result.matchedCount === 0) {
        throw new Error("Listing not found");
    }
    return { message: `Listing status updated to ${status}` };
};
export default {
    loadAllListings,
    creatingListingService,
    getSingleListing,
    incrementListingViews,
    updateSingleList,
    deleteListingService,
    getListingsByCategory,
    getMyListings,
    searchListings,
    filterListings,
    getFeaturedListings,
    toggleFeaturedListing,
    getPendingListings,
    updateListingStatus,
};

import { ObjectId, type Filter, type Sort } from "mongodb";
import { listingCollection, type CreateListingPayload, type Listing } from "./listing.model.ts";
import type { ParsedListingsQuery } from "./listing.validation.ts";

/**
 * Shared pagination/sorting for every listing list endpoint.
 * Returns one page of documents plus a `meta` block for the client.
 */
const paginateListings = async (
  filter: Filter<Listing>,
  query: ParsedListingsQuery,
) => {
  const sort: Sort = { [query.sort]: query.order === "asc" ? 1 : -1 };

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

const loadAllListings = async (query: ParsedListingsQuery) =>
  paginateListings({}, query);

const creatingListingService = async (
    payload: CreateListingPayload,
    sellerId:string
) => {
    const listing = {
      ...payload,
      categoryId: new ObjectId(payload.categoryId),
      sellerId: new ObjectId(sellerId),
      status: "pending" as const,
      isFeatured: false,
      views: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await listingCollection.insertOne(listing);
    return{
        _id: result.insertedId,
        ...listing
    }
};

const getSingleListing = async(id:string)=>{

    if(!ObjectId.isValid(id)){
        throw new Error("Invalid Listing ID");
    }

    const result = await listingCollection.findOne({
        _id:new ObjectId(id),
    })

    if(!result){
        throw new Error("Listing not found");
    }
    return result;
}

/**
 * Atomically increments a listing's view counter.
 * Returns the updated count so the caller can display it.
 */
const incrementListingViews = async (id: string) => {
    if (!ObjectId.isValid(id)) {
        throw new Error("Invalid Listing ID");
    }

    const listing = await listingCollection.findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $inc: { views: 1 } },
        { returnDocument: "after", projection: { views: 1 } },
    );

    if (!listing) {
        throw new Error("Listing not found");
    }

    return { views: listing.views ?? 0 };
};

const updateSingleList = async (
  id: string,
  payload: Partial<CreateListingPayload>,
  sellerId: string,
) => {
   if (!ObjectId.isValid(id) || !ObjectId.isValid(sellerId)) {
     throw new Error("Invalid Listing ID or Seller ID");
   }

  const updateData: Partial<Listing> = {
    ...payload,
    updatedAt: new Date(),
  };

  if (payload.categoryId) {
    updateData.categoryId = new ObjectId(payload.categoryId);
  }

  const result = await listingCollection.updateOne(
    {
      _id: new ObjectId(id),
      sellerId: new ObjectId(sellerId),
    },
    { $set: updateData },
  );

  if (result.matchedCount === 0) {
    throw new Error("Listing not found");
  }
  return result;
};

const deleteListingService = async (id: string, sellerId: string) => {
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

const getListingsByCategory = async (categoryId: string) => {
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

const getMyListings = async (sellerId: string) => {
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

const searchListings = async (keyword: string, query: ParsedListingsQuery) =>
  paginateListings(
    {
      $or: [
        { title: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } },
      ],
    },
    query,
  );

const filterListings = async (
  minPrice: number | undefined,
  maxPrice: number | undefined,
  condition: "new" | "used" | undefined,
  location: string | undefined,
  query: ParsedListingsQuery,
) => {
  const filter: Filter<Listing> = {};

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

const toggleFeaturedListing = async (id: string) => {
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

  await listingCollection.updateOne(
    { _id: new ObjectId(id) },
    {
      $set: {
        isFeatured: newFeaturedStatus,
        updatedAt: new Date(),
      },
    },
  );

  return {
    isFeatured: newFeaturedStatus,
  };
};

const getPendingListings = async () => {
  const result = await listingCollection.find({ status: "pending" }).toArray();

  return result;
};

const updateListingStatus = async (
  id: string,
  status: "approved" | "rejected" | "sold",
) => {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid Listing ID");
  }

  const result = await listingCollection.updateOne(
    { _id: new ObjectId(id) },
    {
      $set: {
        status,
        updatedAt: new Date(),
      },
    },
  );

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
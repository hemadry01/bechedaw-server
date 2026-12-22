import { ObjectId } from "mongodb";
import { listingCollection } from "../listing/listing.model.ts";
import { wishlistCollection, type WishlistItem } from "./wishlist.model.ts";

type ListingSummary = {
  _id: ObjectId;
  title: string;
  price: number;
  images: string[];
  condition: "new" | "used";
  location: string;
  status: string;
  sellerId: ObjectId;
};

/** Attaches each wishlist item's listing snapshot from the listings collection. */
async function withListingDetails(items: WishlistItem[]) {
  const listingIds = [...new Set(items.map((item) => String(item.listingId)))];
  const listings = new Map<string, ListingSummary>();

  if (listingIds.length > 0) {
    const docs = await listingCollection
      .find({ _id: { $in: listingIds.map((id) => new ObjectId(id)) } })
      .project<ListingSummary>({
        title: 1,
        price: 1,
        images: 1,
        condition: 1,
        location: 1,
        status: 1,
        sellerId: 1,
      })
      .toArray();

    for (const listing of docs) {
      listings.set(String(listing._id), listing);
    }
  }

  return items.map((item) => ({
    ...item,
    listing: listings.get(String(item.listingId)) ?? null,
  }));
}

const getAllWishlist = async () => {
  const result = await wishlistCollection.find().toArray();
  return withListingDetails(result);
};

const getMyWishlist = async (userId: string) => {
  if (!ObjectId.isValid(userId)) {
    throw new Error("Invalid User ID");
  }

  const result = await wishlistCollection
    .find({ userId: new ObjectId(userId) })
    .sort({ createdAt: -1 })
    .toArray();

  return withListingDetails(result);
};

const addToWishlist = async (listingId: string, userId: string) => {
  if (!ObjectId.isValid(listingId) || !ObjectId.isValid(userId)) {
    throw new Error("Invalid User ID or Listing ID");
  }

  const listing = await listingCollection.findOne({
    _id: new ObjectId(listingId),
  });

  if (!listing) {
    throw new Error("Listing not found");
  }

  const existing = await wishlistCollection.findOne({
    userId: new ObjectId(userId),
    listingId: new ObjectId(listingId),
  });

  if (existing) {
    throw new Error("Listing already in wishlist");
  }

  const newItem: WishlistItem = {
    userId: new ObjectId(userId),
    listingId: new ObjectId(listingId),
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const result = await wishlistCollection.insertOne(newItem);

  return {
    _id: result.insertedId,
    ...newItem,
    listing: {
      title: listing.title,
      price: listing.price,
      images: listing.images,
      condition: listing.condition,
      location: listing.location,
      status: listing.status,
    },
  };
};

const toggleWishlist = async (listingId: string, userId: string) => {
  if (!ObjectId.isValid(listingId) || !ObjectId.isValid(userId)) {
    throw new Error("Invalid User ID or Listing ID");
  }

  const existing = await wishlistCollection.findOne({
    userId: new ObjectId(userId),
    listingId: new ObjectId(listingId),
  });

  if (existing) {
    await wishlistCollection.deleteOne({ _id: existing._id });

    return {
      wishlisted: false,
      message: "Removed from wishlist",
    };
  }

  const listing = await listingCollection.findOne({
    _id: new ObjectId(listingId),
  });

  if (!listing) {
    throw new Error("Listing not found");
  }

  await wishlistCollection.insertOne({
    userId: new ObjectId(userId),
    listingId: new ObjectId(listingId),
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  return {
    wishlisted: true,
    message: "Added to wishlist",
  };
};

const checkWishlist = async (listingId: string, userId: string) => {
  if (!ObjectId.isValid(listingId) || !ObjectId.isValid(userId)) {
    throw new Error("Invalid User ID or Listing ID");
  }

  const item = await wishlistCollection.findOne({
    userId: new ObjectId(userId),
    listingId: new ObjectId(listingId),
  });

  return {
    wishlisted: Boolean(item),
    wishlistId: item?._id ?? null,
  };
};

const removeFromWishlist = async (id: string) => {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid Wishlist ID");
  }

  const result = await wishlistCollection.deleteOne({
    _id: new ObjectId(id),
  });

  if (result.deletedCount === 0) {
    throw new Error("Wishlist item not found");
  }

  return { message: "Removed from wishlist successfully" };
};

const removeByListing = async (listingId: string, userId: string) => {
  if (!ObjectId.isValid(listingId) || !ObjectId.isValid(userId)) {
    throw new Error("Invalid User ID or Listing ID");
  }

  const result = await wishlistCollection.deleteOne({
    userId: new ObjectId(userId),
    listingId: new ObjectId(listingId),
  });

  if (result.deletedCount === 0) {
    throw new Error("Wishlist item not found");
  }

  return { message: "Removed from wishlist successfully" };
};

const clearMyWishlist = async (userId: string) => {
  if (!ObjectId.isValid(userId)) {
    throw new Error("Invalid User ID");
  }

  const result = await wishlistCollection.deleteMany({
    userId: new ObjectId(userId),
  });

  return {
    deletedCount: result.deletedCount,
    message: "Wishlist cleared successfully",
  };
};

export default {
  getAllWishlist,
  getMyWishlist,
  addToWishlist,
  toggleWishlist,
  checkWishlist,
  removeFromWishlist,
  removeByListing,
  clearMyWishlist,
};

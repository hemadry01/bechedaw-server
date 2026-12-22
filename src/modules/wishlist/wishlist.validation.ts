export type CreateWishlistPayload = {
  listingId: string;
};

const createWishlistValidation = (payload: CreateWishlistPayload) => {
  if (!payload.listingId) {
    throw new Error("Listing ID is required");
  }

  return true;
};

export default createWishlistValidation;

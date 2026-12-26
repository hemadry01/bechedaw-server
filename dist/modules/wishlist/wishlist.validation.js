const createWishlistValidation = (payload) => {
    if (!payload.listingId) {
        throw new Error("Listing ID is required");
    }
    return true;
};
export default createWishlistValidation;

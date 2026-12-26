const createOrderValidation = (payload) => {
    if (!payload.listingId) {
        throw new Error("Listing ID is required");
    }
    if (typeof payload.quantity !== "number" || payload.quantity < 1) {
        throw new Error("Quantity must be at least 1");
    }
    return true;
};
export default createOrderValidation;

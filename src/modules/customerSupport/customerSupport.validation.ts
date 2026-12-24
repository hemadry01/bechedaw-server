

export interface CreateCustomerSupportPayload {
  message: string;
}

const createCustomerSupportValidation = (
  payload: CreateCustomerSupportPayload,
) => {
  if (!payload.message || typeof payload.message !== "string") {
    throw new Error("Message is required");
  }

  if (payload.message.trim().length === 0) {
    throw new Error("Message cannot be empty");
  }

  if (payload.message.length > 2000) {
    throw new Error("Message cannot exceed 2000 characters");
  }

  return true;
};

export default createCustomerSupportValidation;
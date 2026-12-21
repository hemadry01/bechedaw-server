import { ObjectId } from "mongodb";
import { sallerApplicationCollection, type SellerApplication } from "./sellerApplication.model.ts";

const getAllSellerApplications = async () => {
    const result = sallerApplicationCollection.find();
    return result.toArray();
};

const createSellerApplicatio = async(
    payload:SellerApplication,
    userId:string
)=>{

    if(!ObjectId.isValid(userId)){
         throw new Error("Invalid User ID");
    }

    const newApplication: SellerApplication = {
      ...payload,
      userId: new ObjectId(userId),
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

      const result = await sallerApplicationCollection.insertOne(newApplication);
      
      return {
        _id: result.insertedId,
        ...newApplication,
      };
}

const getMySellerApplication = async (userId: string) => {
  if (!ObjectId.isValid(userId)) {
    throw new Error("Invalid User ID");
  }

  return await sallerApplicationCollection
    .find({ userId: new ObjectId(userId) })
    .toArray();
};

const getSellerApplicationById = async (id: string) => {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid Application ID");
  }

  const result = await sallerApplicationCollection.findOne({
    _id: new ObjectId(id),
  });

  if (!result) {
    throw new Error("Seller application not found");
  }

  return result;
};

const updateSellerApplicationStatus = async (
  id: string,
  status: "approved" | "rejected",
) => {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid Application ID");
  }

  const result = await sallerApplicationCollection.updateOne(
    { _id: new ObjectId(id) },
    {
      $set: {
        status,
        updatedAt: new Date(),
      },
    },
  );

  if (result.matchedCount === 0) {
    throw new Error("Seller application not found");
  }

  return {
    message: `Seller application ${status} successfully`,
  };
};

const deleteSellerApplication = async (id: string) => {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid Application ID");
  }

  const result = await sallerApplicationCollection.deleteOne({
    _id: new ObjectId(id),
  });

  if (result.deletedCount === 0) {
    throw new Error("Seller application not found");
  }

  return {
    message: "Seller application deleted successfully",
  };
};

export default {
  getAllSellerApplications,
  createSellerApplicatio,
  getMySellerApplication,
  getSellerApplicationById,
  updateSellerApplicationStatus,
  deleteSellerApplication
};
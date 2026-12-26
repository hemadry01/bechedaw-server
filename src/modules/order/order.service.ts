import { ObjectId, type Filter } from "mongodb";
import { orderCollection, type Order } from "./order.model.ts";
import type { CreateOrderPayload } from "./order.validation.ts";
import { listingCollection } from "../listing/listing.model.ts";


const getAllOrder = async():Promise<Order[]>=>{

    const result = await orderCollection.find();
    return result.toArray();
}

const createOrder = async(
    payload:CreateOrderPayload,
    buyerId:string
)=>{

    if(!ObjectId.isValid(buyerId) || !ObjectId.isValid(payload.listingId)){
       throw new Error("Invalid User ID or Listing ID"); 
    }

    const listing = await listingCollection.findOne({
        _id:new ObjectId(payload.listingId),
    })

    if (!listing) {
      throw new Error("Listing not found");
    }

    if (listing.status !== "approved") {
      throw new Error("This listing is not available for purchase");
    }

    if (listing.sellerId.toString() === buyerId) {
      throw new Error("You cannot order your own listing");
    }

   const newOrder: Order = {
     listingId: new ObjectId(payload.listingId),
     buyerId: new ObjectId(buyerId),
     sellerId: listing.sellerId,
     quantity: payload.quantity,
     totalPrice: listing.price * payload.quantity,
     status: "pending",
     createdAt: new Date(),
     updatedAt: new Date(),
   }; 

   const result = await orderCollection.insertOne(newOrder);
   return {
     _id: result.insertedId,
     ...newOrder,
   };
}

const getMyOrders = async (buyerId: string) => {
  if (!ObjectId.isValid(buyerId)) {
    throw new Error("Invalid Buyer ID");
  }

  return await orderCollection
    .find({ buyerId: new ObjectId(buyerId) })
    .toArray();
};
const getSellerOrders = async (sellerId: string) => {
  if (!ObjectId.isValid(sellerId)) {
    throw new Error("Invalid Seller ID");
  }

  return await orderCollection
    .find({ sellerId: new ObjectId(sellerId) })
    .toArray();
};
const getSingleOrder = async (id: string, sellerId?: string) => {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid Order ID");
  }

  const filter: Filter<Order> = { _id: new ObjectId(id) };

  if (sellerId) {
    if (!ObjectId.isValid(sellerId)) {
      throw new Error("Invalid Seller ID");
    }

    filter.sellerId = new ObjectId(sellerId);
  }

  const result = await orderCollection.findOne(filter);

  if (!result) {
    throw new Error("Order not found");
  }

  return result;
};
const updateOrderStatus = async (
  id: string,
  status: Order["status"],
  sellerId?: string,
) => {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid Order ID");
  }

  const filter: Filter<Order> = { _id: new ObjectId(id) };

  if (sellerId) {
    if (!ObjectId.isValid(sellerId)) {
      throw new Error("Invalid Seller ID");
    }

    filter.sellerId = new ObjectId(sellerId);
  }

  const result = await orderCollection.updateOne(
    filter,
    {
      $set: {
        status,
        updatedAt: new Date(),
      },
    },
  );

  if (result.matchedCount === 0) {
    throw new Error("Order not found");
  }

  return {
    message: "Order status updated successfully",
  };
};

const cancelOrder = async (id: string, buyerId?: string) => {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid Order ID");
  }

  const filter: Filter<Order> = {
    _id: new ObjectId(id),
    status: "pending",
  };

  if (buyerId) {
    if (!ObjectId.isValid(buyerId)) {
      throw new Error("Invalid Buyer ID");
    }

    filter.buyerId = new ObjectId(buyerId);
  }

  const result = await orderCollection.updateOne(
    filter,
    {
      $set: {
        status: "cancelled",
        updatedAt: new Date(),
      },
    },
  );

  if (result.matchedCount === 0) {
    throw new Error("Order not found");
  }

  return {
    message: "Order cancelled successfully",
  };
};

export default {
  getAllOrder,
  createOrder,
  getMyOrders,
  getSellerOrders,
  getSingleOrder,
  updateOrderStatus,
  cancelOrder,
};
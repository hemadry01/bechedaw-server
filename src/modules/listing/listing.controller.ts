import type { Request, Response } from "express";
import listingService from "./listing.service.ts";
import createListingValidation from "./listing.validation.ts";


const getAllListing = async(req:Request,res:Response)=>{
    try {

        const result = await listingService.loadAllListings();
        res.status(200).json({
          success: true,
          message: "Listings retrieved successfully",
          data: result,
        });
        
    } catch (error) {
        
        res.status(500).json({
          success: false,
          message: "Failed to retrieve listings",
          error,
        });
    }

}

const createListingController = async(req:Request,res:Response)=>{
    try {
        createListingValidation(req.body);

        const result = await listingService.creatingListingService(
          req.body,
          //req.user.id,
          req.body.sellerId,
        );

        res.status(201).json({
          success: true,
          message: "Listing created successfully",
          data: result,
        });
        
    } catch (error) {
        res.status(400).json({
          success: false,
          message: "Failed to create isting",
        });
    }
}

export default {
  getAllListing,
  createListingController,
};
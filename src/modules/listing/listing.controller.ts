import type { Request, Response } from "express";
import listingService from "./listing.service.ts";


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

export default{
    getAllListing,
}
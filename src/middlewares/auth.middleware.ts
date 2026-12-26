import type { Response, NextFunction } from "express";
import type { RequestWithUser } from "../types/express.ts";
import  auth  from "../config/auth.ts";
import { fromNodeHeaders } from "better-auth/node";

const authMiddleware = async (
  req: RequestWithUser,
  res: Response,
  next: NextFunction,
) => {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers)
    });

    if (!session) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please login first.",
      });
    }

    req.user = {
      id: session.user.id,
      email: session.user.email,
      role: (session.user as typeof session.user&{role?:string}).role,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid session",
    });
  }
};

export default authMiddleware;
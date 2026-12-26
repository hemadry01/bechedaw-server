import type { Request, Response, NextFunction } from "express";
import  auth  from "../config/auth.ts";
import { fromNodeHeaders } from "better-auth/node";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role?: string;
      };
    }
  }
}

const authMiddleware = async (
  req: Request,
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
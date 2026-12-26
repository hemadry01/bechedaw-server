import auth from "../config/auth.js";
import { fromNodeHeaders } from "better-auth/node";
const authMiddleware = async (req, res, next) => {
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
            role: session.user.role,
        };
        next();
    }
    catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid session",
        });
    }
};
export default authMiddleware;

import customerSupportService from "./customerSupport.service.js";
import createCustomerSupportValidation from "./customerSupport.validation.js";
const sendMessageController = async (req, res) => {
    try {
        const { message, userId, sessionId } = req.body;
        createCustomerSupportValidation({ message });
        if (!userId && !sessionId) {
            return res.status(400).json({
                success: false,
                message: "User ID or Session ID is required",
            });
        }
        const result = await customerSupportService.sendMessageToAI(message, userId, sessionId);
        return res.status(200).json({
            success: true,
            message: "AI response generated successfully",
            data: result,
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: "Customer support request failed",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
export default {
    sendMessageController,
};

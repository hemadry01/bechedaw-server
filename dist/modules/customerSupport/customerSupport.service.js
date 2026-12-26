import { ObjectId } from "mongodb";
import { customersupportCollection, } from "./customerSupport.model.js";
import gemini from "../../config/gmini.js";
const sendMessageToAI = async (message, userId, sessionId) => {
    if (!userId && !sessionId) {
        throw new Error("User ID or Session ID is required");
    }
    if (userId && !ObjectId.isValid(userId)) {
        throw new Error("Invalid User ID");
    }
    const userObjectId = userId ? new ObjectId(userId) : undefined;
    const query = userObjectId
        ? { userId: userObjectId, status: "active" }
        : { sessionId, status: "active" };
    const conversation = await customersupportCollection.findOne(query);
    const previousMessages = conversation?.messages ?? [];
    const model = process.env.GEMINI_AI_MODEL;
    if (!model) {
        throw new Error("GEMINI_AI_MODEL is not configured");
    }
    const response = await gemini.models.generateContent({
        model,
        contents: [
            ...previousMessages.map((item) => ({
                role: item.role === "assistant" ? "model" : "user",
                parts: [{ text: item.content }],
            })),
            {
                role: "user",
                parts: [{ text: message }],
            },
        ],
        config: {
            systemInstruction: "You are Bechedaw.com Customer Support Agent. Help customers with orders, payments, delivery, accounts and marketplace questions. Never invent order or payment information.",
        },
    });
    const aiMessage = response.text;
    if (!aiMessage) {
        throw new Error("AI response is empty");
    }
    const now = new Date();
    const newUserMessage = {
        role: "user",
        content: message,
        createdAt: now,
    };
    const assistantMessage = {
        role: "assistant",
        content: aiMessage,
        createdAt: now,
    };
    if (conversation) {
        await customersupportCollection.updateOne({ _id: conversation._id }, {
            $push: {
                messages: {
                    $each: [newUserMessage, assistantMessage],
                },
            },
            $set: { updatedAt: now },
        });
    }
    else {
        const newConversation = {
            ...(userObjectId ? { userId: userObjectId } : { sessionId }),
            messages: [newUserMessage, assistantMessage],
            status: "active",
            createdAt: now,
            updatedAt: now,
        };
        await customersupportCollection.insertOne(newConversation);
    }
    return { reply: aiMessage };
};
export default {
    sendMessageToAI,
};

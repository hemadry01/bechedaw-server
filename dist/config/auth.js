import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { client, db } from "./db.js";
const auth = betterAuth({
    baseURL: process.env.BASE_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    database: mongodbAdapter(db, {
        client,
    }),
});
export default auth;

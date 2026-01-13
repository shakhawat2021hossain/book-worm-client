"use server";

import { getCookie } from "@/lib/handleToken";
import { serverFetch } from "@/lib/serverFetch";
import { IUser } from "@/types/user";


export const getUser = async (): Promise<IUser | null> => {
    try {
        // Read access token
        const token = await getCookie("token");

        if (!token) {
            console.log("No access token found.");
            return null;
        }
        console.log("getting user")
        const response = await serverFetch.get("/user/profile", {
            // headers: {
            //     Authorization: `${token}`,
            // },
            // cache: "force-cache",
            next: { tags: ["user"] },
        });

        if (!response.ok) {
            console.log("User info fetch failed", await response.text());
            return null;
        }

        const result = await response.json();
        console.log("user res", result);

        return result?.data || result?.user || result || null;
    } catch (error) {
        console.log("Error fetching user info:", error);
        return null;
    }
};
"use server";

import { getCookie } from "@/lib/handleToken";
import { serverFetch } from "@/lib/serverFetch";
import { IUser } from "@/types/user";


export const getUser = async (): Promise<IUser | null> => {
    try {
        // Read access token
        const token = await getCookie("accessToken");

        if (!token) {
            console.log("No access token found.");
            return null;
        }
        const res = await serverFetch.get("/user/profile", {
            headers: {
                Authorization: `${token}`,
            },
            // cache: "force-cache",
            next: { tags: ["user"] },
        });
        // console.log("getting user", res)

        if (!res.ok) {
            console.log("User info fetch failed", await res.text());
            return null;
        }

        const result = await res.json();
        // console.log("user result", result);

        return result?.data || result?.user || result || null;
    } catch (error) {
        console.log("Error fetching user info:", error);
        return null;
    }
};
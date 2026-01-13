"use server";

import { getCookie } from "@/lib/handleToken";
import { serverFetch } from "@/lib/serverFetch";
import { ReadingStatus } from "@/types/shelf";

export const addToShelf = async (payload: { bookId: string; status: ReadingStatus }): Promise<any | null> => {
    try {
        const token = await getCookie("accessToken");

        const res = await serverFetch.post(`/user/add-to-shelf`, {
            headers: {
                Authorization: `${token}`,
            },
            body: JSON.stringify(payload),
        });

        console.log(res, "add to shelf res")

        if (!res.ok) {
            console.log("add to shelf failed", await res.text());
            return null;
        }

        const result = await res.json();
        console.log(result, "add to shelf result")
        return result?.data || result || null;
    } catch (error) {
        console.log("Error add to shelf:", error);
        return null;
    }
};
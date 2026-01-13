"use server";

import { getCookie } from "@/lib/handleToken";
import { serverFetch } from "@/lib/serverFetch";

export const updateProgress = async (payload: { bookId: string; pagesRead: number }): Promise<any | null> => {
    try {
        const token = await getCookie("accessToken");

        const res = await serverFetch.patch(`/user/update-progress`, {
            headers: {
                Authorization: `${token}`,
            },
            body: JSON.stringify(payload),
        });

        console.log(res, "res progress")

        if (!res.ok) {
            console.log("update progress failed", await res.text());
            return null;
        }

        const result = await res.json();
        console.log(result, "result progress")
        return result?.data || result || null;
    } catch (error) {
        console.log("Error updating progress:", error);
        return null;
    }
};
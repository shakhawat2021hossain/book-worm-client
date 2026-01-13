"use server";

import { getCookie } from "@/lib/handleToken";
import { serverFetch } from "@/lib/serverFetch";
import { IReview } from "@/types/review";

export const createReview = async (payload: { bookId: string; user: string; rating: number; comment: string; }): Promise<IReview | null> => {
    try {
        const token = await getCookie("accessToken");

        const res = await serverFetch.post(`/review/create`, {
            headers: {
                Authorization: `${token}`,
            },
            body: JSON.stringify(payload),
        });

        console.log(res, "review res")

        if (!res.ok) {
            console.log("review failed", await res.text());
            return null;
        }

        const result = await res.json();
        console.log(result, "review result")
        return result?.data || result || null;
    } catch (error) {
        console.log("Error review:", error);
        return null;
    }
};
"use server";

import { getCookie } from "@/lib/handleToken";
import { serverFetch } from "@/lib/serverFetch";
import { ReviewStatus } from "@/types/review";

export const updateReviewStatus = async (payload: { id: string; status: ReviewStatus }): Promise<any | null> => {
    try {
        const token = await getCookie("accessToken");

        const res = await serverFetch.patch(`/review/${payload.id}/status`, {
            headers: {
                Authorization: `${token}`,
            },
            body: JSON.stringify({status: payload.status}),
        });

        console.log(res, "res status")

        if (!res.ok) {
            console.log("update review status failed", await res.text());
            return null;
        }

        const result = await res.json();
        console.log(result, "result review status update")
        return result?.data || result || null;
    } catch (error) {
        console.log("Error updating review status:", error);
        return null;
    }
};
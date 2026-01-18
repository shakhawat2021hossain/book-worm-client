import { getCookie } from "@/lib/handleToken";
import { serverFetch } from "@/lib/serverFetch";
import { IReview } from "@/types/review";

export const getApprovedReviews = async(bookId: string): Promise<IReview[] | null> => {
    console.log("call")
    const token = await getCookie("accessToken");

    try {
        const res = await serverFetch.get(`/review/${bookId}`, {

            headers: {
                Authorization: `${token}`,
            },
        });
        console.log("res approved rev", res)

        if (!res.ok) {
            console.log("Review fetch failed");
            return null;
        }

        const result = await res.json()


        console.log("result pproved rev", result)

        return result?.data;
    } catch (error) {
        console.log("Error fetching Review:", error);
        return null;
    }
};


export const getPendingReviews = async(): Promise<IReview[] | null> => {
    const token = await getCookie("accessToken");

    try {
        const res = await serverFetch.get(`/review/pending`, {
            headers: {
                Authorization: `${token}`,
            },
        });
        // console.log("res", res)

        if (!res.ok) {
            console.log("Review fetch failed");
            return null;
        }

        const result = await res.json()

        // console.log("result", result)

        return result?.data;
    } catch (error) {
        console.log("Error fetching Review:", error);
        return null;
    }
};

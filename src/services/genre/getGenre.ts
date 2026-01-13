"use server";

import { getCookie } from "@/lib/handleToken";
import { serverFetch } from "@/lib/serverFetch";
import { IGenre } from "@/types/book";

export const getAllGenre = async (): Promise<IGenre[] | null> => {
    const token = await getCookie("accessToken");

    try {
        const res = await serverFetch.get("/genre/all", {

            headers: {
                Authorization: `${token}`,
            },
        });
        // console.log("res", res)

        if (!res.ok) {
            console.log("Genre fetch failed");
            return null;
        }

        const result = await res.json()


        // console.log("result", result)

        return result?.data;
    } catch (error) {
        console.log("Error fetching Genre:", error);
        return null;
    }
};




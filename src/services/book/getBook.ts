"use server";

import { getCookie } from "@/lib/handleToken";
import { serverFetch } from "@/lib/serverFetch";
import { IBook } from "@/types/book";

export const browseBooks = async (): Promise<IBook[] | null> => {
    const token = await getCookie("accessToken");

    try {
        const res = await serverFetch.get("/book/all", {

            headers: {
                Authorization: `${token}`,
            },
        });
        // console.log("res", res)

        if (!res.ok) {
            console.log("books fetch failed");
            return null;
        }

        const result = await res.json()


        // console.log("result", result)

        return result?.data;
    } catch (error) {
        console.log("Error fetching books:", error);
        return null;
    }
};




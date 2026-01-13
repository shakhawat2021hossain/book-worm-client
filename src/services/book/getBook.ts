"use server";

import { serverFetch } from "@/lib/serverFetch";
import { IBook } from "@/types/book";



export const browseBooks = async (): Promise<IBook[] | null> => {
    try {
        const res = await serverFetch.get(`/book/all}`);

        if (!res.ok) {
            console.log("courses fetch failed");
            return null;
        }

        return await res.json();
    } catch (error) {
        console.log("Error fetching courses:", error);
        return null;
    }
};




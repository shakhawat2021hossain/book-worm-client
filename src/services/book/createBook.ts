"use server";

import { serverFetch } from "@/lib/serverFetch";
import { validate } from "@/lib/validator";
import { bookSchema } from "@/types/book";
export async function createBook(prevState: any, formData: FormData) {
    const rawFormData = {
        title: formData.get("title"),
        author: formData.get("author"),
        description: formData.get("description"),
        coverImage: formData.get("coverImage"),
        totalPages: formData.get("totalPages"),
        publishedYear: formData.get("publishedYear"),
        isbn: formData.get("isbn"),
        Language: formData.get("Language"),
        genre: formData.get("genre"),
    };



    // Validate with Zod
    const validation = validate(rawFormData, bookSchema)
    console.log("validation")

    if (!validation.success) {
        return validate(rawFormData, bookSchema)
    }

    const validated = validate(rawFormData, bookSchema).data
    console.log("data", validated)



    const res = await serverFetch.post("/book/create", {
        body: JSON.stringify(validated)
    });
    console.log("res", res)

    // Backend response
    const result = await res.json();;
    if (!res.ok) {
        return {
            success: false,
            message: result?.message || "book creation failed"
        };
    }

    console.log("result:", result);

    return 
    

}
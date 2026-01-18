"use server";

import { getCookie } from "@/lib/handleToken";
import { serverFetch } from "@/lib/serverFetch";
import { validate } from "@/lib/validator";
import { bookSchema } from "@/types/book";
export const createBookAction = async (_: any, formData: FormData): Promise<any> => {

    const rawFormData = {
        title: formData.get("title"),
        author: formData.get("author"),
        description: formData.get("description"),
        coverImage: formData.get("coverImage"),
        totalPages: Number(formData.get("totalPages")),
        publishedYear: formData.get("publishedYear"),
        isbn: formData.get("isbn"),
        language: formData.get("language"),
        genre: formData.get("genre"),
    };
    console.log(rawFormData)



    // Validate with Zod
    const validation = validate(rawFormData, bookSchema)
    console.log("validation", validation)

    if (!validation.success) {
        return validate(rawFormData, bookSchema)
    }

    const validated = validate(rawFormData, bookSchema).data
    console.log("data", validated)
    const token = await getCookie("accessToken");
    console.log(token)

    const res = await serverFetch.post("/book/create", {
        headers: {
            Authorization: `${token}`,
        },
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

    return result


}
// "use server";

// import { getCookie } from "@/lib/handleToken";
// import { serverFetch } from "@/lib/serverFetch";
// import { validate } from "@/lib/validator";
// import { bookSchema, IBook } from "@/types/book";
// export async function createBook(payload: Partial<IBook>): Promise<any> {
//     // const rawFormData = {
//     //     title: formData.get("title"),
//     //     author: formData.get("author"),
//     //     description: formData.get("description"),
//     //     coverImage: formData.get("coverImage"),
//     //     totalPages: formData.get("totalPages"),
//     //     publishedYear: formData.get("publishedYear"),
//     //     isbn: formData.get("isbn"),
//     //     Language: formData.get("Language"),
//     //     genre: formData.get("genre"),
//     // };



//     // // Validate with Zod
//     // const validation = validate(rawFormData, bookSchema)
//     // console.log("validation")

//     // if (!validation.success) {
//     //     return validate(rawFormData, bookSchema)
//     // }

//     // const validated = validate(rawFormData, bookSchema).data
//     // console.log("data", validated)
//     const token = await getCookie("accessToken");


//     const res = await serverFetch.post("/book/create", {
//         headers: {
//             Authorization: `${token}`,
//         },
//         body: JSON.stringify(payload)
//     });
//     console.log("res", res)

//     // Backend response
//     const result = await res.json();;
//     if (!res.ok) {
//         return {
//             success: false,
//             message: result?.message || "book creation failed"
//         };
//     }

//     console.log("result:", result);

//     return result.data


// }
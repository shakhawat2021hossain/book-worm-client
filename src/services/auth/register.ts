"use server";

import { serverFetch } from "@/lib/serverFetch";
import { validate } from "@/lib/validator";
import { registerSchema } from "@/types/auth";
import { Role } from "@/types/user";

export async function registerAction(prevState: any, formData: FormData) {
    console.log(formData)
    const rawFormData = {
        name: formData.get("name"),
        email: formData.get("email"),
        password: formData.get("password"),
        role: Role.USER,
        // photo: formData.get("image") || ""
    };

   

    // Validate with Zod
    const validation = validate(rawFormData, registerSchema)
    console.log("validation")

    if (!validation.success) {
        return validate(rawFormData, registerSchema)
    }

    const validated = validate(rawFormData, registerSchema).data
    console.log("data", validated)



    const res = await serverFetch.post("/auth/register", {
        body: JSON.stringify(validated)
    });
    console.log("res", res)

    // Backend response
    const result = await res.json();;
    if (!res.ok) {
        return {
            success: false,
            message: result?.message || "Register failed"
        };
    }


    console.log("result:", result);

    return result

}
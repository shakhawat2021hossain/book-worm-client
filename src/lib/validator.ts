import { ZodObject } from "zod"

export const validate = <T>(payload: T, schema: ZodObject) => {
    const validatedPayload = schema.safeParse(payload)
    
console.log("validatedPayload", validatedPayload)
    if (!validatedPayload.success) {
        return {
            success: false,
            errors: validatedPayload.error.flatten().fieldErrors,
        }
    }

    return {
        success: true,
        data: validatedPayload.data,
    };
}
import z from "zod";

export interface IGenre {
    _id: string;
    name: string;
    slug: string;
}
export interface IBook {
    _id: string;
    title: string;
    author: string;
    description: string;
    genre: IGenre;
    coverImage: string;
    totalPages: number;

    averageRating: number;
    totalReviews: number;
    totalShelved: number;
    language: string;
    publishedYear: string;
    isbn: string;
}



export const genreSchema = z.object({
    name: z.string().min(1),
    slug: z.string().min(1),
});

/**
 * Main Book Schema
 */
export const bookSchema = z.object({
    title: z
        .string()
        .min(4, "Title must be at least 4 characters")
        .max(150, "Title must be under 150 characters"),

    author: z
        .string()
        .min(3, "Author name must be at least 3 characters")
        .max(100, "Author name must be under 100 characters"),

    description: z
        .string()
        .min(20, "Description must be at least 20 characters")
        .max(2000, "Description must be under 2000 characters"),

    genre: genreSchema,

    coverImage: z
        .string()
        .url("Cover image must be a valid URL"),

    totalPages: z
        .number()
        .int("Total pages must be an integer")
        .positive("Total pages must be greater than 0")
        .max(10000, "Total pages seems too large"),

    language: z
        .string()
        .min(2, "Language is required")
        .max(50),

    publishedYear: z
        .number()
        .int("Published year must be a valid year")
        .min(1000, "Invalid year")
        .max(new Date().getFullYear(), "Published year cannot be in the future"),

    isbn: z
        .string()
});

export type BookFormData = z.infer<typeof bookSchema>;


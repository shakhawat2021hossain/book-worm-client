// import z from "zod";


// export enum Genre {
//     Fiction = "Fiction",
//     NonFiction = "Non-Fiction",
//     Mystery = "Mystery",
//     Thriller = "Thriller",
//     Fantasy = "Fantasy",
//     ScienceFiction = "Science Fiction",
//     Romance = "Romance",
//     Biography = "Biography",
//     History = "History",
//     Poetry = "Poetry",
//     SelfHelp = "Self-Help",
//     Horror = "Horror",
//     Adventure = "Adventure",
// }


// export interface IBook {
//     _id: string;
//     title: string;
//     author: string;
//     description: string;
//     genre: Genre;
//     coverImage: string;
//     totalPages: number;

//     averageRating: number;
//     totalReviews: number;
//     totalShelved: number;
//     language: string;
//     publishedYear: string;
//     isbn: string;
// }



// export const genreSchema = z.object({
//     name: z.string().min(1),
//     slug: z.string().min(1),
// });


// export const bookSchema = z.object({
//   title: z.string().min(4).max(150),
//   author: z.string().min(3).max(100),
//   description: z.string().min(2).max(2000),
//   genre: z.string().min(1),

//   coverImage: z.string().url().optional(),
//   totalPages: z.number(),
//   language: z.string().min(2),
//   publishedYear: z.string(),

//   isbn: z.string().optional(),
// });

// export type BookFormData = z.infer<typeof bookSchema>;


import { z } from 'zod';

export interface IBook {
    _id: string;
    title: string;
    author: string;
    description: string;
    genre: Genre;
    coverImage: string;
    totalPages: number;

    averageRating: number;
    totalReviews: number;
    totalShelved: number;
    language: string;
    publishedYear: string;
    isbn: string;
}


export enum Genre {
    Fiction = "Fiction",
    NonFiction = "Non-Fiction",
    Mystery = "Mystery",
    Thriller = "Thriller",
    Fantasy = "Fantasy",
    ScienceFiction = "Science Fiction",
    Romance = "Romance",
    Biography = "Biography",
    History = "History",
    Poetry = "Poetry",
    SelfHelp = "Self-Help",
    Horror = "Horror",
    Adventure = "Adventure",
}

export const bookSchema = z.object({
    title: z.string(),
    author: z.string(),
    description: z.string().min(10).max(2000),
    genre: z.enum([...Object.values(Genre)]),

    coverImage: z.string().url().optional().or(z.literal('')),

    totalPages: z.number(),
    publishedYear: z.string(),

    language: z.string(),
    isbn: z.string().optional(),
});

export type BookFormData = z.infer<typeof bookSchema>;

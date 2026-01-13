
export interface IBook {
    _id: string;
    title: string;
    author: string;
    description: string;
    genre: string;
    coverImage: string;
    totalPages: number;

    averageRating: number;
    totalReviews: number;
    totalShelved: number;
    language: string;
    publishedYear: string;
    isbn: string;
}
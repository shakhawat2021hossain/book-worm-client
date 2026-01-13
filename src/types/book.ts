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
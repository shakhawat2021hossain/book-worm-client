import { IBook } from "./book";
import { IUser } from "./user";

export enum ReviewStatus {
    pending = "pending",
    approved = "approved",
    rejected = "rejected"

}
export interface IReview {
    _id: string;
    book: IBook;       // bookId
    user: IUser;       // userId
    rating: number;     // 1-5
    comment: string;
    status?: ReviewStatus;
    createdAt: Date;
}

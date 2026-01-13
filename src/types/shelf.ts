import { IBook } from "./book";

export enum ReadingStatus {
    WANT_TO_READ = "WANT_TO_READ",
    CURRENTLY_READING = "CURRENTLY_READING",
    READ = "READ"

}

export interface IUserBookShelfProgress {
    pagesRead: number;      // number of pages user has read
    percentage: number;     // completion % (pagesRead / totalPages * 100)
    lastUpdated: Date;      // last time progress was updated
}

export interface IUserBookShelf {
    _id: string;
    book: IBook;                    // Book ID (ObjectId)
    status: ReadingStatus;           // Which shelf
    progress?: IUserBookShelfProgress; // Only if currently reading
    finishedAt?: Date;               // Date when user finished the book (status = READ)
}

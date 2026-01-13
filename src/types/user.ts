import { IUserBookShelf } from "./shelf";

export enum Role {
    USER = "USER",
    ADMIN = "ADMIN"
}
export interface IUser {
    _id: string;
    name: string;
    email: string;
    password: string;
    photo?: string;
    role?: Role;

    shelves?: IUserBookShelf[]; 
    readingGoal?: number; 


    isActive?: boolean;
    isBlocked?: boolean;
    isDeleted?: boolean;

}

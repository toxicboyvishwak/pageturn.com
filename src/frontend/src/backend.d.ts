import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type Timestamp = bigint;
export interface Rating {
    id: RatingId;
    userId: UserId;
    createdAt: Timestamp;
    bookId: BookId;
    stars: bigint;
}
export type CommentId = bigint;
export interface Comment {
    id: CommentId;
    likeCount: bigint;
    content: string;
    authorId: UserId;
    createdAt: Timestamp;
    chapterId: ChapterId;
    parentId?: CommentId;
}
export interface BookInput {
    title: string;
    ageRating?: AgeRating;
    description: string;
    language: string;
    coverImage?: ExternalBlob;
    category: Category;
}
export interface ChapterInput {
    title: string;
    content: string;
    order: bigint;
}
export interface ReadingProgress {
    userId: UserId;
    bookId: BookId;
    lastChapterId: ChapterId;
    updatedAt: Timestamp;
}
export interface Chapter {
    id: ChapterId;
    title: string;
    content: string;
    order: bigint;
    createdAt: Timestamp;
    publishedAt?: Timestamp;
    bookId: BookId;
    isEdited: boolean;
}
export type ChapterId = bigint;
export interface Book {
    id: BookId;
    status: BookStatus;
    title: string;
    authorId: UserId;
    ageRating?: AgeRating;
    createdAt: Timestamp;
    description: string;
    readerCount: bigint;
    language: string;
    coverImage?: ExternalBlob;
    updatedAt: Timestamp;
    category: Category;
}
export type UserId = Principal;
export interface CommentInput {
    content: string;
    chapterId: ChapterId;
    parentId?: CommentId;
}
export interface BookRatingSummary {
    ratingCount: bigint;
    bookId: BookId;
    averageRating: number;
}
export type RatingId = bigint;
export type BookId = bigint;
export interface UserProfile {
    id: UserId;
    bio: string;
    name: string;
    createdAt: Timestamp;
    avatar?: ExternalBlob;
}
export type Category = {
    __kind__: "SciFi";
    SciFi: null;
} | {
    __kind__: "Adventure";
    Adventure: null;
} | {
    __kind__: "Mystery";
    Mystery: null;
} | {
    __kind__: "Drama";
    Drama: null;
} | {
    __kind__: "Motivation";
    Motivation: null;
} | {
    __kind__: "Romance";
    Romance: null;
} | {
    __kind__: "Other";
    Other: string;
} | {
    __kind__: "Fantasy";
    Fantasy: null;
} | {
    __kind__: "Thriller";
    Thriller: null;
} | {
    __kind__: "Horror";
    Horror: null;
};
export enum AgeRating {
    AllAges = "AllAges",
    Teen = "Teen",
    Mature = "Mature"
}
export enum BookStatus {
    Draft = "Draft",
    Archived = "Archived",
    Published = "Published"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addComment(input: CommentInput): Promise<Comment>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createBook(input: BookInput): Promise<Book>;
    createChapter(bookId: BookId, input: ChapterInput): Promise<Chapter>;
    deleteBook(bookId: BookId): Promise<boolean>;
    deleteChapter(chapterId: ChapterId): Promise<boolean>;
    deleteComment(commentId: CommentId): Promise<boolean>;
    getBook(bookId: BookId): Promise<Book | null>;
    getBookRatingSummary(bookId: BookId): Promise<BookRatingSummary>;
    getBooksByAuthor(authorId: UserId): Promise<Array<Book>>;
    getBooksByCategory(category: Category): Promise<Array<Book>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getChapter(chapterId: ChapterId): Promise<Chapter | null>;
    getChapterComments(chapterId: ChapterId): Promise<Array<Comment>>;
    getChaptersByBook(bookId: BookId): Promise<Array<Chapter>>;
    getContinueReading(): Promise<Array<ReadingProgress>>;
    getFeaturedAuthors(limit: bigint): Promise<Array<UserProfile>>;
    getMyBooks(): Promise<Array<Book>>;
    getMyRating(bookId: BookId): Promise<Rating | null>;
    getNewBooks(limit: bigint): Promise<Array<Book>>;
    getPopularBooks(limit: bigint): Promise<Array<Book>>;
    getReadingProgress(bookId: BookId): Promise<ReadingProgress | null>;
    getSavedBooks(): Promise<Array<BookId>>;
    getTopRatedBooks(limit: bigint): Promise<Array<Book>>;
    getTrendingBooks(limit: bigint): Promise<Array<Book>>;
    getUserProfile(userId: UserId): Promise<UserProfile | null>;
    isBookSaved(bookId: BookId): Promise<boolean>;
    isCallerAdmin(): Promise<boolean>;
    likeComment(commentId: CommentId): Promise<boolean>;
    rateBook(bookId: BookId, stars: bigint): Promise<Rating>;
    removeSavedBook(bookId: BookId): Promise<void>;
    saveBookToLibrary(bookId: BookId): Promise<void>;
    saveCallerUserProfile(name: string, bio: string, avatar: ExternalBlob | null): Promise<void>;
    searchBooks(keyword: string): Promise<Array<Book>>;
    updateBook(bookId: BookId, input: BookInput): Promise<Book | null>;
    updateBookStatus(bookId: BookId, status: BookStatus): Promise<Book | null>;
    updateChapter(chapterId: ChapterId, input: ChapterInput): Promise<Chapter | null>;
    updateReadingProgress(bookId: BookId, chapterId: ChapterId): Promise<void>;
}

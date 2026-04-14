import type {
  AgeRating,
  Book,
  BookId,
  BookInput,
  BookRatingSummary,
  BookStatus,
  Category,
  Chapter,
  ChapterId,
  ChapterInput,
  Comment,
  CommentId,
  CommentInput,
  ExternalBlob,
  Rating,
  RatingId,
  ReadingProgress,
  Timestamp,
  UserId,
  UserProfile,
  UserRole,
} from "../backend.d.ts";

export type {
  Book,
  BookId,
  BookInput,
  BookRatingSummary,
  BookStatus,
  Category,
  Chapter,
  ChapterId,
  ChapterInput,
  Comment,
  CommentId,
  CommentInput,
  AgeRating,
  Rating,
  RatingId,
  ReadingProgress,
  Timestamp,
  UserId,
  UserProfile,
  UserRole,
  ExternalBlob,
};

export type CategoryKind =
  | "SciFi"
  | "Adventure"
  | "Mystery"
  | "Drama"
  | "Motivation"
  | "Romance"
  | "Fantasy"
  | "Thriller"
  | "Horror"
  | "Other";

export const CATEGORIES: CategoryKind[] = [
  "Fantasy",
  "SciFi",
  "Thriller",
  "Mystery",
  "Romance",
  "Horror",
  "Adventure",
  "Drama",
  "Motivation",
];

export function categoryToKind(cat: Category): CategoryKind {
  return cat.__kind__ as CategoryKind;
}

export function kindToCategory(kind: CategoryKind, otherValue = ""): Category {
  if (kind === "Other") return { __kind__: "Other", Other: otherValue };
  const map: Record<string, Category> = {
    SciFi: { __kind__: "SciFi", SciFi: null },
    Adventure: { __kind__: "Adventure", Adventure: null },
    Mystery: { __kind__: "Mystery", Mystery: null },
    Drama: { __kind__: "Drama", Drama: null },
    Motivation: { __kind__: "Motivation", Motivation: null },
    Romance: { __kind__: "Romance", Romance: null },
    Fantasy: { __kind__: "Fantasy", Fantasy: null },
    Thriller: { __kind__: "Thriller", Thriller: null },
    Horror: { __kind__: "Horror", Horror: null },
  };
  return map[kind] ?? { __kind__: "Other", Other: kind };
}

export function formatTimestamp(ts: Timestamp): string {
  const ms = Number(ts / 1_000_000n);
  return new Date(ms).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
